const { Client } = require('@elastic/elasticsearch');
const cron = require('node-cron');
const axios = require('axios');
const ProjectsModel = require("../models/projects");
const ProjectFetchHistoryModel = require('../models/fetchHistory')
const mapping = require('../utils/videobuzz_content.json')
const { isVideoInEnglish } = require('../utils/translation_utlis');


const esClient = new Client({
    node: process.env.ELASTICSEARCH_URL,
    log: 'trace'
});


function buildYouTubeQuery(project) {
    let searchTerms = [...project.orKeywords];

    project.topics.forEach(topic => {
        searchTerms.push(topic.name);
        if (topic.subtopics) {
            searchTerms.push(...topic.subtopics.split(",").map(s => s.trim()).filter(Boolean));
        }
    });

    let orTerms = searchTerms
        .filter(Boolean)
        .map(term => {
            const trimmedTerm = term.trim();
            return trimmedTerm.includes(' ') ? `"${trimmedTerm}"` : trimmedTerm;
        })
        .join('|');

    let excludeString = project.notKeywords
        .filter(Boolean)
        .map(k => {
            const trimmedKeyword = k.trim();
            return trimmedKeyword.includes(' ') ? `-"${trimmedKeyword}"` : `-${trimmedKeyword}`;
        })
        .join(" ");

    return excludeString ? `${orTerms} ${excludeString}` : orTerms;
}


async function fetchYouTubeResults(project, daysAgo) {

    const cleanText = (text) => {
        return text
            .replace(/https?:\/\/\S+/g, '') // Remove URLs
            .replace(/#([\w-]+)/g, '$1') // Remove # but keep the word
            .replace(/[^\p{L}\p{N}\s]/gu, '') // Remove special characters except spaces
            .toLowerCase();
    };

    const containsText = async (source, searchTerm) => {
        const sourceClean = cleanText(source);
        const searchTermLower = searchTerm.toLowerCase().trim();

        if (sourceClean.includes(searchTermLower)) {
            return true;
        }

        const searchWords = searchTermLower.split(/\s+/).filter(word => word.length > 2);

        if (searchWords.length > 1) {
            const matchingWords = searchWords.filter(word => sourceClean.includes(word));
            const matchPercentage = matchingWords.length / searchWords.length;

            if (matchPercentage >= 0.6) {
                return true;
            }
        }

        for (const word of searchWords) {
            if (word.length > 3) {
                const wordRoot = word.substring(0, Math.max(3, word.length - 2));
                if (sourceClean.includes(wordRoot)) {
                    return true;
                }
            }
        }

        return false;
    };

    try {
        const query = buildYouTubeQuery(project);

        console.log(`Project Query is: ${query}`);

        let searchUrl = `https://www.googleapis.com/youtube/v3/search?key=${process.env.YOUTUBE_DATA_API_KEY}&part=snippet&q=${encodeURIComponent(query)}&maxResults=${project.maxResults}&relevanceLanguage=en&safeSearch=moderate`;
        const publishedAfterDate = new Date(daysAgo.start_time);
        const publishedAfter = publishedAfterDate.toISOString();

        if (daysAgo) {
            searchUrl += `&publishedAfter=${publishedAfter}`
        }

        let attempts = 3;
        while (attempts > 0) {
            try {
                const searchResponse = await axios.get(searchUrl);

                if (searchResponse.status !== 200) {
                    throw new Error(`YouTube Search API returned ${searchResponse.status}: ${searchResponse.statusText}`);
                }

                const allVideos = searchResponse?.data.items.filter(video => video.id.videoId);

                if (allVideos.length === 0) {
                    const noVideosError = new Error(`No videos found for project ${project.name} of datesAgo: ${publishedAfter}`);
                    noVideosError.isNoVideosError = true;
                    throw noVideosError;
                }

                const videoIds = allVideos?.map(video => video.id.videoId).join(",");

                const statsUrl = `https://www.googleapis.com/youtube/v3/videos?key=${process.env.YOUTUBE_DATA_API_KEY}&part=snippet,statistics,contentDetails,topicDetails,recordingDetails&id=${videoIds}`;

                const statsResponse = await axios.get(statsUrl);

                if (statsResponse.status !== 200) {
                    throw new Error(`YouTube Stats API returned ${statsResponse.status}: ${statsResponse.statusText}`);
                }

                const videos = [];

                for (const video of allVideos) {

                    const fullVideoDetails = statsResponse.data.items.find(item => item.id === video.id.videoId);

                    const matchesKeyword = project.orKeywords.some(keyword =>
                        containsText(video.snippet.title, keyword) || containsText(fullVideoDetails?.snippet?.description, keyword)
                    );

                    const matchesTopic = project.topics.some(topic => {
                        if (
                            containsText(video.snippet.title, topic.name) ||
                            containsText(fullVideoDetails?.snippet?.description, topic.name)
                        ) {
                            return true;
                        }
                        if (topic.subtopics) {
                            return topic.subtopics
                                .split(',')
                                .map(s => s.trim())
                                .some(subtopic =>
                                    containsText(video.snippet.title, subtopic) ||
                                    containsText(fullVideoDetails?.snippet?.description, subtopic)
                                );
                        }
                        return false;
                    });

                    if (matchesKeyword && matchesTopic && await isVideoInEnglish(video.snippet.title)) {
                        videos.push(video);
                    }
                }

                const channelIds = [...new Set(videos.map(video => video.snippet.channelId))].join(",");
                const channelsUrl = `https://www.googleapis.com/youtube/v3/channels?key=${process.env.YOUTUBE_DATA_API_KEY}&part=snippet,statistics,brandingSettings&id=${channelIds}`;
                const channelsResponse = await axios.get(channelsUrl);
                if (channelsResponse.status !== 200) {
                    throw new Error(`YouTube Channels API returned ${channelsResponse.status}: ${channelsResponse.statusText}`);
                }

                const channelProfiles = {};
                channelsResponse.data.items.forEach(channel => {
                    channelProfiles[channel.id] = {
                        title: channel.snippet.title,
                        description: channel.snippet.description,
                        subscriberCount: channel.statistics.subscriberCount,
                        videoCount: channel.statistics.videoCount,
                        viewCount: channel.statistics.viewCount,
                        customUrl: channel.snippet.customUrl,
                        thumbnails: channel.snippet.thumbnails,
                        bannerUrl: channel.brandingSettings?.image?.bannerExternalUrl
                    };
                });

                const keywordMatches = {};
                const topicOccurrences = {};

                for (const keyword of project.orKeywords) {
                    keywordMatches[keyword.toLowerCase().trim()] = 0;
                }
                for (const topic of project.topics) {
                    topicOccurrences[topic.name.toLowerCase().trim()] = 0;
                    if (topic.subtopics) {
                        const subtopics = topic.subtopics.split(",").map(s => s.trim());
                        for (const subtopic of subtopics) {
                            topicOccurrences[subtopic.toLowerCase().trim()] = 0;
                        }
                    }
                }

                const videoStats = statsResponse.data.items.reduce((acc, item) => {
                    acc[item.id] = item.statistics;
                    return acc;
                }, {});


                const videoContentDetails = statsResponse.data.items.reduce((acc, item) => {
                    acc[item.id] = item.contentDetails;
                    return acc;
                }, {});

                const videoTopicDetails = statsResponse.data.items.reduce((acc, item) => {
                    acc[item.id] = item.topicDetails;
                    return acc;
                }, {});

                const videoRecordingDetails = statsResponse.data.items.reduce((acc, item) => {
                    acc[item.id] = item.recordingDetails;
                    return acc;
                }, {});

                const processedVideos = [];

                for (const video of videos) {
                    const matchedTopics = [];
                    const matchedKeywords = [];

                    const fullVideoDetails = statsResponse.data.items.find(item => item.id === video.id.videoId);

                    for (const keyword of project.orKeywords) {
                        const matchesTitle = await containsText(video.snippet.title, keyword);
                        const matchesDesc = await containsText(fullVideoDetails?.snippet?.description, keyword);
                        if (matchesTitle || matchesDesc) {
                            const keywordKey = keyword.toLowerCase().trim();
                            matchedKeywords.push(keywordKey);
                            keywordMatches[keywordKey]++;
                            console.log(`  ✓ Matched keyword: ${keyword}`);
                        }
                    }

                    for (const topic of project.topics) {
                        const matchesTitle = await containsText(video.snippet.title, topic.name);
                        const matchesDesc = await containsText(fullVideoDetails?.snippet?.description, topic.name);
                        if (matchesTitle || matchesDesc) {
                            const topicKey = topic.name.toLowerCase().trim();
                            matchedTopics.push(topicKey);
                            topicOccurrences[topicKey]++;
                            console.log(`  ✓ Matched topic: ${topic.name}`);
                        }

                        if (topic.subtopics) {
                            const subtopics = topic.subtopics.split(",").map(s => s.trim());
                            for (const subtopic of subtopics) {
                                const matchesTitle = await containsText(video.snippet.title, subtopic);
                                const matchesDesc = await containsText(fullVideoDetails?.snippet?.description, subtopic);
                                if (matchesTitle || matchesDesc) {
                                    const subtopicKey = subtopic.toLowerCase().trim();
                                    matchedTopics.push(subtopicKey);
                                    topicOccurrences[subtopicKey]++;
                                    console.log(`  ✓ Matched subtopic: ${subtopic}`);
                                }
                            }
                        }
                    }

                    if (videoStats[video.id.videoId]) {
                        processedVideos.push({
                            videoId: video.id.videoId,
                            channelId: video.snippet.channelId,
                            channelTitle: video?.snippet?.channelTitle,
                            channelProfile: channelProfiles[video.snippet.channelId] || {},
                            tags: video.snippet.tags,
                            categoryId: video.snippet.categoryId,
                            title: video.snippet.title,
                            description: fullVideoDetails?.snippet?.description || video.snippet.description,
                            channel: video.snippet.channelTitle,
                            publishedAt: video.snippet.publishedAt,
                            thumbnails: video.snippet.thumbnails,
                            statistics: videoStats[video.id.videoId],
                            duration: videoContentDetails[video.id.videoId]?.duration,
                            definition: videoContentDetails[video.id.videoId]?.definition,
                            dimension: videoContentDetails[video.id.videoId]?.dimension,
                            caption: videoContentDetails[video.id.videoId]?.caption,
                            matchedTopics,
                            matchedKeywords,
                            licensedContent: videoContentDetails[video.id.videoId]?.licensedContent,
                            topicCategories: videoTopicDetails[video.id.videoId]?.topicCategories,
                            location: videoRecordingDetails[video.id.videoId]?.location
                        });
                    } else {
                        console.log(`  ✗ Video skipped - no statistics data available`);
                    }
                }

                return {
                    videos: processedVideos,
                    keywordMatches,
                    topicOccurrences
                };
            } catch (err) {
                console.error(`YouTube API request failed (Attempt ${4 - attempts}):`, err.message);
                if (attempts === 1) {
                    if (err.isNoVideosError) {
                        throw err;
                    }
                    throw new Error(`Failed to fetch YouTube results: ${err.message}`);
                }


                if (err.response && err.response.status === 403) {
                    console.warn("YouTube API returned a 403 error.  Likely rate limited.  Waiting before retrying...");
                    await new Promise(resolve => setTimeout(resolve, 5000));
                } else if (err.response && err.response.status === 429) {
                    console.warn("YouTube API returned a 429 error.  Likely rate limited.  Waiting before retrying...");
                    await new Promise(resolve => setTimeout(resolve, 10000));

                } else if (err.response && err.response.status === 500) {
                    console.warn("YouTube API returned a 500 error. Retrying...");
                } else {
                    console.error("Unexpected error:", err);
                }

            }
            attempts--;
        }
        return [];
    } catch (error) {
        if (error.isNoVideosError) {
            throw error;
        }
        const errorMessage = error.response?.data?.error?.message || error.message;
        throw new Error(`Failed to fetch YouTube results: ${errorMessage}`);
    }
}


async function storeInElasticsearch(project, videos, daysAgo) {
    const publishedAfterDate = new Date(daysAgo.start_time);
    const publishedAfter = publishedAfterDate.toISOString();

    try {
        const operations = videos.flatMap(video => [
            { update: { _index: 'videobuzz_content', _id: `${video.videoId}_${project._id.toString()}` } },
            {
                doc: {
                    projectId: project._id.toString(),
                    projectName: project.name,
                    query: buildYouTubeQuery(project),
                    videoId: video.videoId,
                    channelId: video.channelId,
                    channelTitle: video.channelTitle,
                    channelProfile: video.channelProfile,
                    tags: video.tags || [],
                    categoryId: video.categoryId,
                    title: video.title,
                    description: video.description,
                    channel: video.channel,
                    publishedAt: new Date(video.publishedAt).toISOString(),
                    thumbnails: {
                        default: typeof video.thumbnails.default === "string"
                            ? JSON.parse(video.thumbnails.default)
                            : video.thumbnails.default,
                        medium: typeof video.thumbnails.medium === "string"
                            ? JSON.parse(video.thumbnails.medium)
                            : video.thumbnails.medium,
                        high: typeof video.thumbnails.high === "string"
                            ? JSON.parse(video.thumbnails.high)
                            : video.thumbnails.high
                    },
                    statistics: {
                        viewCount: video.statistics?.viewCount || 0,
                        likeCount: video.statistics?.likeCount || 0,
                        commentCount: video.statistics?.commentCount || 0,
                        favoriteCount: video.statistics?.favoriteCount || 0
                    },
                    duration: video.duration || "0S",
                    dimension: video.dimension || "2d",
                    definition: video.definition || "sd",
                    caption: video.caption || false,
                    licensedContent: video.licensedContent || false,
                    topicCategories: video.topicCategories || [],
                    matchedTopics: video.matchedTopics || [],
                    matchedKeywords: video.matchedKeywords || [],
                    location: video.location || { latitude: 0, longitude: 0 },
                    timestamp: new Date().toISOString()
                },
                doc_as_upsert: true
            }
        ]);


        const response = await esClient.bulk({ body: operations });
        const coutResp = await esClient.count({ index: 'videobuzz_content' });

        if (response.errors) {
            console.log("Bulk Insert Errors:");
            response.items.forEach((item, index) => {
                if (item.index && item.index.error) {
                    console.log(`Error in document ${index}:`, item.index.error);
                }
            });
        }

    } catch (error) {
        throw new Error(`Failed to store videos in Elasticsearch: ${error.message}`);
    }
}


async function processAllProjects(projectId, daysAgo) {
    try {
        let projects;
        let fetchedVideos = [];

        if (projectId) {
            const project = await ProjectsModel.findById(projectId);
            if (!project) {
                console.log(`Project with ID ${projectId} not found.`);
                throw new Error(`Project with ID ${projectId} not found.`);
            }
            projects = [project];
        } else {
            projects = await ProjectsModel.find({});
            console.log(`Found ${projects?.length} projects to process.`);
        }


        await Promise.all(
            projects.map(async (project) => {
                try {
                    const { videos, keywordMatches, topicOccurrences } = await fetchYouTubeResults(project, daysAgo);
                    // if (videos.length === 0) {
                    //     throw new Error(`No videos found for project ${project.name}`);
                    // }

                    await storeInElasticsearch(project, videos, daysAgo);

                    fetchedVideos = videos;

                    const validTopicOccurrences = Object.keys(topicOccurrences)
                        .filter(topic => topic && topic.trim())
                        .map(topic => ({
                            topic,
                            count: topicOccurrences[topic]
                        }));

                    const fetchHistoryEntry = new ProjectFetchHistoryModel({
                        query: buildYouTubeQuery(project),
                        keywordMatches: Object.keys(keywordMatches).map(keyword => ({
                            keyword,
                            count: keywordMatches[keyword]
                        })),
                        topicOccurrences: validTopicOccurrences,
                        maxResults: project.maxResults,
                        projectid: project._id
                    });

                    await fetchHistoryEntry.save();
                } catch (error) {
                    console.error(`Error processing project ${project.name}:`, error.message);
                    throw error;
                }
            })
        );

        console.log("All projects processed successfully.");
        if (projectId) {
            return {
                success: true,
                message: "Project processed successfully.",
                videos: fetchedVideos.length > 0 ? fetchedVideos : null
            };
        }
    } catch (error) {
        console.error("Error processing projects:", error.message);
        return {
            success: false,
            message: `${error.message}`
        };
    }
}


async function projectCronJobs() {
    cron.schedule(
        '0 3 * * *',
        async () => {
            console.log(`Starting processAllProjects() at ${new Date().toISOString()}`);
            try {
                await processAllProjects();
                console.log(`Finished processAllProjects() at ${new Date().toISOString()}`);
            } catch (error) {
                console.error("Cron job error:", error.message);
            }
        },
        {
            scheduled: true,
            timezone: "UTC"
        }
    );
}

async function clearElasticsearchIndex() {
    try {
        const response = await esClient.indices.delete({
            index: 'videobuzz_content'
        });
        console.log('Successfully deleted videobuzz_content index:', response);
    } catch (error) {
        console.error('Error deleting videobuzz_content index:', error.message);
    }
}


async function createElasticsearchIndex() {
    try {
        const response = await esClient.indices.create({
            index: 'videobuzz_content',
            body: mapping
        });
        console.log('Successfully create videobuzz_content index:', response);
    } catch (error) {
        console.error('Error create videobuzz_content index:', error.message);
    }
}

async function deleteProjectVideosFromElasticsearch(projectId) {
    try {
        const response = await esClient.deleteByQuery({
            index: 'videobuzz_content',
            body: {
                query: {
                    term: {
                        projectId: projectId
                    }
                }
            }
        });

        console.log(`Successfully deleted ${response.deleted} videos for project ${projectId} from Elasticsearch`);
        return response;
    } catch (error) {
        console.error(`Error deleting videos for project ${projectId} from Elasticsearch:`, error.message);
        throw new Error(`Failed to delete videos from Elasticsearch: ${error.message}`);
    }
}

module.exports = {
    projectCronJobs,
    processAllProjects,
    deleteProjectVideosFromElasticsearch
}


