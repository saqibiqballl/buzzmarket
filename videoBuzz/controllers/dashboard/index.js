const ProjectsModel = require("../../models/projects");
const { Client } = require('@elastic/elasticsearch');
const natural = require("natural");
const stopword = require("stopword");
const Sentiment = require('sentiment');
const sentiment = new Sentiment();

const esClient = new Client({
    node: process.env.ELASTICSEARCH_URL,
    log: 'trace'
});

const dashboardAnalytics = async (req, res) => {
    try {
        const projects = await ProjectsModel.find({});

        let totalKeywords = 0;
        projects.forEach(project => {
            totalKeywords += (project.orKeywords?.length || 0);
            totalKeywords += (project.notKeywords?.length || 0);

            // if (project.searchQueries) {
            //     project.searchQueries.forEach(query => {
            //         totalKeywords += (query.exactMatch?.length || 0);
            //         totalKeywords += (query.mustInclude?.length || 0);
            //         totalKeywords += (query.mustExclude?.length || 0);
            //         totalKeywords += (query.orTerms?.length || 0);
            //     });
            // }
        });


        const queryBody = {
            index: 'videobuzz_content',
            size: 10000,
            body: {
                query: {
                    match_all: {}
                }
            }
        };

        const response = await esClient.search(queryBody);
        const videos = response.hits.hits.map(hit => hit._source);

        const numbers = {
            totalVideos: videos.length,
            totalChannels: new Set(videos.map(video => video.channelId)).size,
            totalKeywords: totalKeywords,
            totalProjects: projects.length
        };

        const trendingTopics = getTrendingTopicsByVideoCount(videos);
        const sentimentBreakdown = getTopicSentiment(trendingTopics, projects, videos);
        const trendingHashtags = getTrendingHashtags(videos);
        const topVideos = getTopVideos(videos);
        const engagementMetrics = calculateEngagementMetrics(videos);
        const topChannelsByVideoCount = getTopChannelsByVideoCount(videos);
        // current month
        const dailyEngagementMetricsByTopic = calculateDailyEngagementMetricsByTopic(videos);



        const graphAnalytics = {
            trendingTopics,
            trendingHashtags,
            topVideos,
            sentimentBreakdown,
            engagementMetrics,
            topChannelsByVideoCount,
            dailyEngagementMetricsByTopic
        };

        res.status(200).json({
            numbers,
            graphAnalytics
        });

    } catch (error) {
        console.error("Error:", error);
        res.status(500).json({ message: 'Failed', error: error.message });
    }
};

const getTrendingTopicsBasedOnViews = (videos) => {
    const topicViews = {};

    videos.forEach(video => {
        const topics = video?.topicCategories || [];
        const views = parseInt(video?.statistics?.viewCount) || 0;

        topics.forEach(topic => {

            if (!topicViews[topic]) {
                topicViews[topic] = 0;
            }
            topicViews[topic] += views;
        });
    });

    const topicViewsArray = Object.keys(topicViews).map(topic => ({
        topic: topic.split('/wiki/')[1].replace(/_/g, ' ').replace(/\(.*\)/, '').trim(),
        count: topicViews[topic]
    }));

    topicViewsArray.sort((a, b) => b.views - a.views);

    const top5Topics = topicViewsArray.slice(0, 5);

    return top5Topics;
};

const getTrendingTopicsByVideoCount = (videos) => {
    const topicVideoCount = {};

    videos.forEach(video => {
        const topics = video.topicCategories || [];

        topics.forEach(topic => {

            if (!topicVideoCount[topic]) {
                topicVideoCount[topic] = 0;
            }
            topicVideoCount[topic] += 1;
        });
    });

    const topicVideoCountArray = Object.keys(topicVideoCount).map(topic => ({
        topic: topic.split('/wiki/')[1].replace(/_/g, ' ').replace(/\(.*\)/, '').trim(),
        count: topicVideoCount[topic]
    }));

    topicVideoCountArray.sort((a, b) => b.videoCount - a.videoCount);

    const top5Topics = topicVideoCountArray.slice(0, 5);

    return top5Topics;
};

const getTrendingHashtags = (videos) => {
    const hashtags = {};

    videos.forEach(video => {
        const matches = video.description.match(/#\w+/g);
        if (matches) {
            matches.forEach(tag => {
                const cleanedTag = tag.toLowerCase();
                hashtags[cleanedTag] = (hashtags[cleanedTag] || 0) + 1;
            });
        }
    });

    return Object.entries(hashtags)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([hashtag, count]) => ({ hashtag, count }));
};

const getTopVideos = (videos) => {
    return videos
        .sort((a, b) => parseInt(b.statistics.viewCount, 10) - parseInt(a.statistics.viewCount, 10))
        .slice(0, 5)
        .map(video => ({
            title: video.title,
            videoId: video.videoId,
            views: video.statistics.viewCount
        }));
};

// const getTopicSentiment = (trendingTopics, projects, videos) => {
//     console.log("trendingTopics", trendingTopics)
//     const tokenizer = new natural.WordTokenizer();

//     const projectTopics = new Set();
//     projects.forEach(project => {
//         project.topics.forEach(topicObj => {
//             if (topicObj.name) projectTopics.add(topicObj.name.toLowerCase());
//             if (topicObj.subtopics) {
//                 topicObj.subtopics.split(',').forEach(subtopic => projectTopics.add(subtopic.trim().toLowerCase()));
//             }
//         });
//     });

//     const topicSentiment = {};

//     videos.forEach(video => {
//         let words = tokenizer.tokenize(video.title + " " + video.description);
//         words = words.map(word => word.toLowerCase().replace(/[^a-z0-9]/gi, ""))
//             .filter(word => word.length > 3);
//         words = stopword.removeStopwords(words);

//         const analysis = sentiment.analyze(words.join(' '));

//         words.forEach(word => {
//             if (!topicSentiment[word]) {
//                 topicSentiment[word] = { positive: 0, neutral: 0, negative: 0 };
//             }

//             if (analysis.score > 0) {
//                 topicSentiment[word].positive++;
//             } else if (analysis.score < 0) {
//                 topicSentiment[word].negative++;
//             } else {
//                 topicSentiment[word].neutral++;
//             }
//         });
//     });

//     const relevantSentiment = Object.entries(topicSentiment)
//         // .filter(([word]) => projectTopics.has(word))
//         .map(([word, sentimentData]) => ({
//             word,
//             sentimentScore: sentimentData.positive - sentimentData.negative,
//             sentimentData,
//         }))
//         .sort((a, b) => b.sentimentScore - a.sentimentScore)
//         .slice(0, 5);

//     return relevantSentiment;
// };


const getTopicSentiment = (trendingTopics, projects, videos) => {

    const topicSentiment = {};
    trendingTopics.forEach(({ topic }) => {
        topicSentiment[topic] = { positive: 0, neutral: 0, negative: 0, totalMentions: 0 };
    });

    videos.forEach(video => {

        const videoTopics = new Set();
        (video.topicCategories || []).forEach(category => {
            const simplifiedTopic = category.split('/wiki/')[1]?.replace(/_/g, ' ')
                .replace(/\(.*\)/, '').trim() || category;
            videoTopics.add(simplifiedTopic);
        });

        const content = (video.title + " " + video.description).toLowerCase();
        const analysis = sentiment.analyze(content);

        trendingTopics.forEach(({ topic }) => {
            let isMatch = false;

            if (videoTopics.has(topic)) {
                isMatch = true;
            }

            if (!isMatch && content.includes(topic.toLowerCase())) {
                isMatch = true;
            }

            if (isMatch) {
                topicSentiment[topic].totalMentions++;

                if (analysis.score > 0) {
                    topicSentiment[topic].positive++;
                } else if (analysis.score < 0) {
                    topicSentiment[topic].negative++;
                } else {
                    topicSentiment[topic].neutral++;
                }
            }
        });
    });

    const relevantSentiment = trendingTopics.map(({ topic }) => ({
        topic,
        sentimentScore: topicSentiment[topic].positive - topicSentiment[topic].negative,
        sentimentData: topicSentiment[topic],
        totalMentions: topicSentiment[topic].totalMentions
    }))
        .sort((a, b) => b.sentimentScore - a.sentimentScore);

    return relevantSentiment;
};

const getTopChannelsByVideoCount = (videos) => {
    const channelVideoCount = {};

    videos.forEach(video => {
        const channelId = video.channelId;
        channelVideoCount[channelId] = (channelVideoCount[channelId] || 0) + 1;
    });

    return Object.entries(channelVideoCount)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([channelId, videoCount]) => ({
            channelId,
            channelTitle: videos.find(video => video.channelId === channelId)?.channelTitle || "Unknown",
            videoCount
        }));
};

const calculateEngagementMetrics = (videos) => {
    let totalViews = 0;
    let totalLikes = 0;
    let totalComments = 0;

    videos.forEach(video => {
        totalViews += parseInt(video.statistics.viewCount, 10) || 0;
        totalLikes += parseInt(video.statistics.likeCount, 10) || 0;
        totalComments += parseInt(video.statistics.commentCount, 10) || 0;
    });

    const averageViewsPerVideo = totalViews / videos.length;
    const averageLikesPerVideo = totalLikes / videos.length;
    const averageCommentsPerVideo = totalComments / videos.length;

    return {
        totalViews,
        totalLikes,
        totalComments,
        averageViewsPerVideo,
        averageLikesPerVideo,
        averageCommentsPerVideo,
    };
};

const calculateDailyEngagementMetricsByTopic = (videos) => {
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth() - 1;
    const currentYear = currentDate.getFullYear();

    const currentMonthVideos = videos.filter(video => {
        const videoDate = new Date(video.publishedAt);
        return videoDate.getMonth() === currentMonth && videoDate.getFullYear() === currentYear;
    });

    const dailyMetricsByTopic = {};

    currentMonthVideos.forEach(video => {
        const videoDate = new Date(video.publishedAt).toISOString().split('T')[0];
        const topics = video.topicCategories || [];

        topics.forEach(topic => {
            if (!dailyMetricsByTopic[topic]) {
                dailyMetricsByTopic[topic] = {};
            }

            if (!dailyMetricsByTopic[topic][videoDate]) {
                dailyMetricsByTopic[topic][videoDate] = {
                    views: 0,
                    likes: 0,
                    comments: 0
                };
            }

            dailyMetricsByTopic[topic][videoDate].views += parseInt(video.statistics.viewCount, 10) || 0;
            dailyMetricsByTopic[topic][videoDate].likes += parseInt(video.statistics.likeCount, 10) || 0;
            dailyMetricsByTopic[topic][videoDate].comments += parseInt(video.statistics.commentCount, 10) || 0;
        });
    });

    const chartData = [];

    Object.keys(dailyMetricsByTopic).forEach(topic => {
        const topicData = {
            topic: topic.split('/wiki/')[1].replace(/_/g, ' ').replace(/\(.*\)/, '').trim(),
            data: []
        };

        Object.keys(dailyMetricsByTopic[topic]).forEach(date => {
            topicData.data.push({
                date,
                views: dailyMetricsByTopic[topic][date].views,
                likes: dailyMetricsByTopic[topic][date].likes,
                comments: dailyMetricsByTopic[topic][date].comments
            });
        });

        chartData.push(topicData);
    });

    return chartData.slice(0, 5);
};

module.exports = {
    dashboardAnalytics
};