const ProjectsModel = require("../../models/projects");
const ProjectFetchHistoryModel = require("../../models/fetchHistory");
const { Client } = require('@elastic/elasticsearch');
const { AddFeatureToRole, RemoveFeatureFromRole } = require("../../../socialBuzz/Controller/helpers/permissionsHelper")
const { processAllProjects, deleteProjectVideosFromElasticsearch } = require("../../crons")
const mongoose = require('mongoose');
const { ObjectId } = require('mongodb');
const moduleId = "module_videoBuzz";
const subModuleId = "submodule_videoBuzz_projects";
const natural = require("natural");
const stopword = require("stopword");

const esClient = new Client({
    node: process.env.ELASTICSEARCH_URL,
    log: 'trace'
});

const parseDurationToSeconds = (duration) => {
    if (!duration || typeof duration !== 'string') {
        return 0;
    }

    const match = duration.match(/PT(\d+H)?(\d+M)?(\d+S)?/);
    if (!match) {
        return 0;
    }

    const hours = parseInt(match[1]) || 0;
    const minutes = parseInt(match[2]) || 0;
    const seconds = parseInt(match[3]) || 0;
    return (hours * 3600) + (minutes * 60) + seconds;
};

const durationBins = [
    { min: 0, max: 60, label: "0–1 min" },
    { min: 60, max: 300, label: "1–5 min" },
    { min: 300, max: 600, label: "5–10 min" },
    { min: 600, max: 1800, label: "10–30 min" },
    { min: 1800, max: Infinity, label: "30+ min" }
];

const duplicateProject = async (req, res) => {
    const socketIO = req.app.get('io')
    try {
        const { id } = req.params;
        const { rolesIds } = req.body;

        const MongoClient = mongoose.connection.client;
        const database = MongoClient.db('marketradar');
        const rolesCollection = database.collection("roles");

        const existingProject = await ProjectsModel.findById(id);
        if (!existingProject) {
            return res.status(404).json({ success: false, error: "Project not found" });
        }

        const duplicatedProjectData = {
            name: `${existingProject.name} (Copy)`,
            orKeywords: [...existingProject.orKeywords],
            notKeywords: [...existingProject.notKeywords],
            topics: [...existingProject.topics],
            maxResults: existingProject.maxResults,
            user: existingProject.user,
        };

        const duplicatedProject = new ProjectsModel(duplicatedProjectData);
        await duplicatedProject.save();

        const featureId = duplicatedProject._id.toString();
        await AddFeatureToRole(featureId, duplicatedProject, rolesIds, moduleId, subModuleId, isProject = true)
        // await processAllProjects()

        const objectIds = rolesIds.map((id) => {
            if (!ObjectId.isValid(id)) {
                throw new Error(`Invalid ObjectId: ${id}`);
            }
            return new ObjectId(id);
        });

        const roles = await rolesCollection.find({ _id: { $in: objectIds } }).toArray();

        socketIO.emit('rolePermissionsUpdated', roles);

        res.status(201).json({ success: true, data: duplicatedProject, message: "Project Copied Successfully" });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

const createProject = async (req, res) => {
    const socketIO = req.app.get('io')
    try {
        const { name, orKeywords, notKeywords, topics, maxResults, user, rolesIds } = req.body;

        const MongoClient = mongoose.connection.client;
        const database = MongoClient.db('marketradar');
        const rolesCollection = database.collection("roles");

        const projectData = {
            name,
            orKeywords: Array.isArray(orKeywords) ? orKeywords : [],
            notKeywords: Array.isArray(notKeywords) ? notKeywords : [],
            topics: Array.isArray(topics) ? topics : [],
            maxResults,
            user,
        };

        const project = new ProjectsModel(projectData);
        await project.save();

        const featureId = project._id.toString();
        await AddFeatureToRole(featureId, project, rolesIds, moduleId, subModuleId, isProject = true)
        // await processAllProjects()

        const objectIds = rolesIds.map((id) => {
            if (!ObjectId.isValid(id)) {
                throw new Error(`Invalid ObjectId: ${id}`);
            }
            return new ObjectId(id);
        });

        const roles = await rolesCollection.find({ _id: { $in: objectIds } }).toArray();

        socketIO.emit('rolePermissionsUpdated', roles);

        res.status(201).json({ success: true, data: project, message: "Project Created Successfully" });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
};

const updateProject = async (req, res) => {
    const socketIO = req.app.get('io')
    try {
        const { name, orKeywords, notKeywords, topics, maxResults, user, rolesIds } = req.body;

        const MongoClient = mongoose.connection.client;
        const database = MongoClient.db('marketradar');
        const rolesCollection = database.collection("roles");

        const projectData = {
            name,
            orKeywords: Array.isArray(orKeywords) ? orKeywords : [],
            notKeywords: Array.isArray(notKeywords) ? notKeywords : [],
            topics: Array.isArray(topics) ? topics : [],
            maxResults,
            user,
        };

        const project = await ProjectsModel.findByIdAndUpdate(req.params.id, projectData, {
            new: true,
            runValidators: true,
        });

        if (!project) return res.status(404).json({ success: false, error: "Project not found" });

        const featureId = project._id.toString();
        await AddFeatureToRole(featureId, project, rolesIds, moduleId, subModuleId, isProject = true)
        // await processAllProjects()

        const objectIds = rolesIds.map((id) => {
            if (!ObjectId.isValid(id)) {
                throw new Error(`Invalid ObjectId: ${id}`);
            }
            return new ObjectId(id);
        });

        const roles = await rolesCollection.find({ _id: { $in: objectIds } }).toArray();

        socketIO.emit('rolePermissionsUpdated', roles);

        res.status(200).json({ success: true, data: project, message: "Project Updated Successfully" });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
};

const getAllProjects = async (req, res) => {
    const { searchKey = "" } = req.body;

    try {
        const query = searchKey
            ? { name: new RegExp(searchKey, 'i') }
            : {};

        const projects = await ProjectsModel.find(query);
        res.status(200).json({ success: true, data: projects });
    } catch (error) {
        console.error('Error in getAllProjects:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};

const getProjectsList = async (req, res) => {
    try {
        const projects = await ProjectsModel.find().select("_id name");

        const formattedProjects = projects.map(project => ({
            label: project.name,
            value: project._id
        }));

        res.status(200).json({ success: true, data: formattedProjects });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

const getProjectById = async (req, res) => {
    try {
        const project = await ProjectsModel.findById(req.params.id);
        if (!project) return res.status(404).json({ success: false, error: "Project not found" });

        res.status(200).json({ success: true, data: project });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

const deleteProject = async (req, res) => {
    const socketIO = req.app.get('io')
    try {
        const { id } = req.params;
        const { rolesIds } = req.body;

        const MongoClient = mongoose.connection.client;
        const database = MongoClient.db('marketradar');
        const rolesCollection = database.collection("roles");

        const project = await ProjectsModel.findByIdAndDelete(id);
        if (!project) return res.status(404).json({ success: false, error: "Project not found" });

        // Delete all fetch history for this project
        await ProjectFetchHistoryModel.deleteMany({ projectid: id });

        const featureId = project._id.toString();
        await RemoveFeatureFromRole(featureId, rolesIds, moduleId, subModuleId)
        await deleteProjectVideosFromElasticsearch(project._id)
        // await processAllProjects()

        const objectIds = rolesIds.map((id) => {
            if (!ObjectId.isValid(id)) {
                throw new Error(`Invalid ObjectId: ${id}`);
            }
            return new ObjectId(id);
        });

        const roles = await rolesCollection.find({ _id: { $in: objectIds } }).toArray();
        
        socketIO.emit('rolePermissionsUpdated', roles);

        res.status(200).json({ success: true, message: "Project deleted successfully" });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

const getVideosByProjectId = async (req, res) => {
    const projectId = req.params.id;
    const { page = 1, pageSize = 5, sortBy, searchValue, from, to, byUpload, channelId } = req.query;
    const { selectedTopics, selectedKeywords } = req.body;

    const sortOptions = {
        views: "statistics.viewCount",
        likes: "statistics.likeCount",
        comments: "statistics.commentCount",
        favorites: "statistics.favoriteCount",
    };

    const sortField = sortBy && sortOptions[sortBy] ? sortOptions[sortBy] : "statistics.viewCount";
    const pageFrom = (page - 1) * pageSize;

    const aggregations = {
        most_viewed: {
            terms: { field: "videoId", size: 5, order: { "max_views": "desc" } },
            aggs: {
                max_views: { max: { field: "statistics.viewCount" } },
                top_video: {
                    top_hits: {
                        _source: ["title", "thumbnails.default.url"]
                    }
                }
            }
        },
        most_liked: {
            terms: { field: "videoId", size: 5, order: { "max_likes": "desc" } },
            aggs: {
                max_likes: { max: { field: "statistics.likeCount" } },
                top_video: {
                    top_hits: {
                        _source: ["title", "thumbnails.default.url"]
                    }
                }
            }
        },
        most_commented: {
            terms: { field: "videoId", size: 5, order: { "max_comments": "desc" } },
            aggs: {
                max_comments: { max: { field: "statistics.commentCount" } },
                top_video: {
                    top_hits: {
                        _source: ["title", "thumbnails.default.url"]
                    }
                }
            }
        },
        most_favorited: {
            terms: { field: "videoId", size: 5, order: { "max_favorites": "desc" } },
            aggs: {
                max_favorites: { max: { field: "statistics.favoriteCount" } },
                top_video: {
                    top_hits: {
                        _source: ["title", "thumbnails.default.url"]
                    }
                }
            }
        }
    }

    let updatedFrom = from;
    let updatedTo = to;

    if (byUpload) {
        const now = new Date();
        switch (byUpload) {
            case "last_hour":
                updatedFrom = new Date(now.getTime() - (60 * 60 * 1000)).toISOString();
                updatedTo = now.toISOString();
                break;
            case "today":
                updatedFrom = new Date(now.setHours(0, 0, 0, 0)).toISOString();
                updatedTo = new Date().toISOString();
                break;
            case "this_week":
                const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
                updatedFrom = new Date(startOfWeek.setHours(0, 0, 0, 0)).toISOString();
                updatedTo = new Date().toISOString();
                break;
            case "this_month":
                const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
                updatedFrom = new Date(startOfMonth.setHours(0, 0, 0, 0)).toISOString();
                updatedTo = new Date().toISOString();
                break;
            case "this_year":
                const startOfYear = new Date(now.getFullYear(), 0, 1);
                updatedFrom = new Date(startOfYear.setHours(0, 0, 0, 0)).toISOString();
                updatedTo = new Date().toISOString();
                break;
            default:
                break;
        }
    }

    const filteredTopics = selectedTopics.filter(topic => topic !== "All");
    const filteredKeywords = selectedKeywords.filter(keyword => keyword !== "All");

    const queryBody = {
        index: 'videobuzz_content',
        body: {
            query: {
                bool: {
                    must: [
                        { term: { projectId: projectId } },
                        ...(updatedFrom && updatedTo && !isNaN(new Date(updatedFrom).getTime()) && !isNaN(new Date(updatedTo).getTime()) ? [
                            {
                                range: {
                                    publishedAt: {
                                        gte: updatedFrom,
                                        lte: updatedTo
                                    }
                                }
                            }
                        ] : []),
                        ...(channelId ? [
                            {
                                term: {
                                    channelId: channelId
                                }
                            }
                        ] : []),
                        // Combined topic and keyword filtering - OR logic (union of results)
                        ...((filteredTopics.length > 0 || filteredKeywords.length > 0) ? [
                            {
                                bool: {
                                    should: [
                                        // Topic filter - match any of the selected topics
                                        ...(filteredTopics.length > 0 ? [
                                            {
                                                bool: {
                                                    should: [
                                                        { terms: { "matchedTopics": filteredTopics } },
                                                        { terms: { "matchedTopics.keyword": filteredTopics } }
                                                    ],
                                                    minimum_should_match: 1
                                                }
                                            }
                                        ] : []),
                                        // Keyword filter - match any of the selected keywords
                                        ...(filteredKeywords.length > 0 ? [
                                            {
                                                bool: {
                                                    should: [
                                                        { terms: { "matchedKeywords": filteredKeywords } },
                                                        { terms: { "matchedKeywords.keyword": filteredKeywords } }
                                                    ],
                                                    minimum_should_match: 1
                                                }
                                            }
                                        ] : [])
                                    ],
                                    minimum_should_match: 1
                                }
                            }
                        ] : [])
                    ],
                    should: [
                        ...(searchValue ? [
                            {
                                multi_match: {
                                    query: searchValue,
                                    fields: ['title^2', 'description'],
                                    type: "best_fields",
                                    fuzziness: "AUTO"
                                }
                            }
                        ] : [])
                    ],
                    minimum_should_match: searchValue ? 1 : 0
                }
            },
            aggs: aggregations,
            sort: [
                {
                    _score: { order: "desc" }
                },
                {
                    [sortField]: { order: "desc" }
                }
            ],
            from: pageFrom,
            size: pageSize
        }
    };

    const queryBody2 = {
        index: 'videobuzz_content',
        _source: ['channelId', 'channelTitle', 'location'],
        body: {
            query: {
                bool: {
                    must: [
                        { match_all: {} },
                        { term: { projectId: projectId } }
                    ]
                }
            }
        }
    };


    try {

        const latestHistory = await ProjectFetchHistoryModel.findOne({ projectid: projectId })
            .sort({ createdAt: -1 });

        const response = await esClient.search(queryBody);

        const response2 = await esClient.search(queryBody2);

        const channelsList = response2.hits.hits
            .map(hit => ({
                label: hit._source.channelTitle,
                value: hit._source.channelId
            }))
            .reduce((uniqueChannels, channel) => {
                if (!uniqueChannels.some(existingChannel => existingChannel.value === channel.value)) {
                    uniqueChannels.push(channel);
                }
                return uniqueChannels;
            }, []);

        const videoLocations = response2.hits.hits.map(hit => ({
            videoId: hit._id,
            location: hit._source.location
        }));

        const groupedVideoLocations = videoLocations.reduce((map, { videoId, location }) => {
            const key = `${location.latitude}:${location.longitude}`;
            if (!map.has(key)) {
                map.set(key, { latitude: location.latitude, longitude: location.longitude, videos: [] });
            }
            map.get(key).videos.push(videoId);
            return map;
        }, new Map());

        const groupedLocations = Array.from(groupedVideoLocations.values());

        const total = response.hits.total.value;
        const totalPages = Math.ceil(total / pageSize);

        const mostViewed = response.aggregations.most_viewed.buckets.map(bucket => ({
            videoId: bucket.key,
            count: bucket.max_views.value,
            title: bucket.top_video.hits.hits[0]._source.title,
            thumbnailUrl: bucket.top_video.hits.hits[0]._source.thumbnails.default.url
        }));

        const mostLiked = response.aggregations.most_liked.buckets.map(bucket => ({
            videoId: bucket.key,
            count: bucket.max_likes.value,
            title: bucket.top_video.hits.hits[0]._source.title,
            thumbnailUrl: bucket.top_video.hits.hits[0]._source.thumbnails.default.url
        }));

        const mostCommented = response.aggregations.most_commented.buckets.map(bucket => ({
            videoId: bucket.key,
            count: bucket.max_comments.value,
            title: bucket.top_video.hits.hits[0]._source.title,
            thumbnailUrl: bucket.top_video.hits.hits[0]._source.thumbnails.default.url
        }));

        const mostFavorited = response.aggregations.most_favorited.buckets.map(bucket => ({
            videoId: bucket.key,
            count: bucket.max_favorites.value,
            title: bucket.top_video.hits.hits[0]._source.title,
            thumbnailUrl: bucket.top_video.hits.hits[0]._source.thumbnails.default.url
        }));

        const tokenizer = new natural.WordTokenizer();
        const frequencyCounter = {};
        response.hits.hits.map(hit => hit._source).forEach((video) => {
            const string = video.description + video.title;
            const words = tokenizer.tokenize(string.toLowerCase());
            const filteredWords = stopword.removeStopwords(words);
            filteredWords.forEach((word) => {
                frequencyCounter[word] = (frequencyCounter[word] || 0) + 1;
            });
        });

        const keywordWithCounts = Object.entries(frequencyCounter).map(
            ([word, count]) => ({ word, count })
        );
        keywordWithCounts.sort((a, b) => b.count - a.count);

        res.status(200).json({
            success: true,
            message: "Project videos fetched successfully",
            data: response.hits.hits.map(hit => hit._source),
            keywordWithCounts,
            channelsList,
            videoLocations: groupedLocations,
            mostViewed,
            mostLiked,
            mostCommented,
            mostFavorited,
            latestHistory,
            pagination: {
                total,
                totalPages,
                currentPage: Number(page),
                pageSize: Number(pageSize)
            }
        });

    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

const getVideoStatsByProjectId = async (req, res) => {
    const projectId = req.params.id;
    const { page = 1, pageSize = 5, searchValue, most } = req.query;

    const from = (page - 1) * pageSize;

    const aggregations = {
        total_videos: {
            cardinality: {
                field: "videoId"
            }
        },
        most_viewed: {
            terms: {
                field: "videoId",
                order: { "max_views": "desc" },
                size: from + pageSize
            },
            aggs: {
                max_views: { max: { field: "statistics.viewCount" } },
                top_video: {
                    top_hits: {
                        _source: ["title", "thumbnails.default.url"],
                        size: 1
                    }
                },
                bucket_sort: {
                    bucket_sort: {
                        from: from,
                        size: pageSize
                    }
                }
            }
        },
        most_liked: {
            terms: {
                field: "videoId",
                order: { "max_likes": "desc" },
                size: from + pageSize
            },
            aggs: {
                max_likes: { max: { field: "statistics.likeCount" } },
                top_video: {
                    top_hits: {
                        _source: ["title", "thumbnails.default.url"],
                        size: 1
                    }
                },
                bucket_sort: {
                    bucket_sort: {
                        from: from,
                        size: pageSize
                    }
                }
            }
        },
        most_commented: {
            terms: {
                field: "videoId",
                order: { "max_comments": "desc" },
                size: from + pageSize
            },
            aggs: {
                max_comments: { max: { field: "statistics.commentCount" } },
                top_video: {
                    top_hits: {
                        _source: ["title", "thumbnails.default.url"],
                        size: 1
                    }
                },
                bucket_sort: {
                    bucket_sort: {
                        from: from,
                        size: pageSize
                    }
                }
            }
        },
        most_favorited: {
            terms: {
                field: "videoId",
                order: { "max_favorites": "desc" },
                size: from + pageSize
            },
            aggs: {
                max_favorites: { max: { field: "statistics.favoriteCount" } },
                top_video: {
                    top_hits: {
                        _source: ["title", "thumbnails.default.url"],
                        size: 1
                    }
                },
                bucket_sort: {
                    bucket_sort: {
                        from: from,
                        size: pageSize
                    }
                }
            }
        }
    };

    const queryBody = {
        index: 'videobuzz_content',
        body: {
            query: {
                bool: {
                    must: [
                        { term: { projectId: projectId } },
                        ...(searchValue ? [
                            {
                                match_phrase_prefix: {
                                    title: searchValue
                                }
                            }
                        ] : []),
                    ]
                }
            },
            aggs: aggregations,
            size: 0
        }
    };

    try {
        const response = await esClient.search(queryBody);

        const total = response.aggregations.total_videos.value;
        const totalPages = Math.ceil(total / pageSize);

        const whichStats = (most) => {
            switch (most) {
                case 'views':
                    return response.aggregations.most_viewed.buckets.map(bucket => ({
                        videoId: bucket.key,
                        count: bucket.max_views.value,
                        title: bucket.top_video.hits.hits[0]._source.title,
                        thumbnailUrl: bucket.top_video.hits.hits[0]._source.thumbnails.default.url
                    }));
                case 'likes':
                    return response.aggregations.most_liked.buckets.map(bucket => ({
                        videoId: bucket.key,
                        count: bucket.max_likes.value,
                        title: bucket.top_video.hits.hits[0]._source.title,
                        thumbnailUrl: bucket.top_video.hits.hits[0]._source.thumbnails.default.url
                    }));
                case 'comments':
                    return response.aggregations.most_commented.buckets.map(bucket => ({
                        videoId: bucket.key,
                        count: bucket.max_comments.value,
                        title: bucket.top_video.hits.hits[0]._source.title,
                        thumbnailUrl: bucket.top_video.hits.hits[0]._source.thumbnails.default.url
                    }));
                case 'favorites':
                    return response.aggregations.most_favorited.buckets.map(bucket => ({
                        videoId: bucket.key,
                        count: bucket.max_favorites.value,
                        title: bucket.top_video.hits.hits[0]._source.title,
                        thumbnailUrl: bucket.top_video.hits.hits[0]._source.thumbnails.default.url
                    }));
                default:
                    return 'Unknown stat';
            }
        };

        res.status(200).json({
            success: true,
            message: "Project videos Stats fetched successfully",
            stats: whichStats(most),
            pagination: {
                total,
                totalPages,
                currentPage: Number(page),
                pageSize: Number(pageSize)
            }
        });

    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// analytics
const getVideoAnalyticsByProjectId = async (req, res) => {
    const projectId = req.params.id;
    const socketIO = req.app.get('io')

    try {
        const queryBody = {
            index: 'videobuzz_content',
            body: {
                query: {
                    bool: {
                        must: [
                            { term: { projectId: projectId } }
                        ]
                    }
                },
                size: 10000
            }
        };

        const response = await esClient.search(queryBody);
        const videos = response.hits.hits.map(hit => hit._source);

        if (videos.length === 0) {
            return res.status(404).json({ success: false, message: "No videos found for this project." });
        }

        const keywordCounts = getKeywordCounts(videos);

        // const videoTrends = getVideoTrendsOverTime(videos);

        // const engagementDistribution = getEngagementDistribution(videos);

        const channelContributions = getChannelContributions(videos);

        const topPerformingVideos = getTopPerformingVideos(videos);

        const topicBreakdown = getTopicBreakdown(videos);

        const keywordBreakdown = getKeywordBreakdown(videos);

        const videoLengthAnalysis = getVideoLengthAnalysis(videos);

        res.status(200).json({
            success: true,
            message: "Video analytics fetched successfully",
            analytics: {
                keywordCounts,
                // videoTrends,
                channelContributions,
                // engagementDistribution,
                topPerformingVideos,
                topicBreakdown,
                keywordBreakdown,
                videoLengthAnalysis
            }
        });

    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

const getVideoAnalyticsByProjectIdByDate = async (req, res) => {
    const whichStats = req.params.analytics;
    const projectId = req.params.id;
    const year = req.query.year || new Date().getFullYear();
    const month = req.query.month || new Date().getMonth() + 1;

    try {
        const queryBody = {
            index: 'videobuzz_content',
            body: {
                query: {
                    bool: {
                        must: [
                            { term: { projectId: projectId } },
                            {
                                range: {
                                    publishedAt: {
                                        gte: new Date(year, month - 1, 1).toISOString(),
                                        lt: new Date(year, month, 1).toISOString()
                                    }
                                }
                            }
                        ]
                    }
                },
                size: 10000
            }
        };

        const response = await esClient.search(queryBody);
        const videos = response.hits.hits.map(hit => hit._source);

        let result;
        if (whichStats === 'trends') {
            result = getVideoTrendsOverTime(videos, year, month);
        } else if (whichStats === 'engagement') {
            result = getEngagementDistribution(videos, year, month);
        } else {
            return res.status(400).json({ success: false, error: 'Invalid analytics type' });
        }

        res.json({ success: true, data: result });

    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// analytics functions
const getKeywordCounts = (videos) => {
    const tokenizer = new natural.WordTokenizer();
    const frequencyCounter = {};

    videos.forEach(video => {
        const title = video.title || '';
        const description = video.description || '';
        const text = `${title} ${description}`.toLowerCase();
        const words = tokenizer.tokenize(text);
        const filteredWords = stopword.removeStopwords(words);

        filteredWords.forEach(word => {
            frequencyCounter[word] = (frequencyCounter[word] || 0) + 1;
        });
    });

    return Object.entries(frequencyCounter)
        .map(([word, count]) => ({ word, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 20);
};

const getChannelContributions = (videos) => {
    const channelMap = {};

    videos.forEach(video => {
        const channelId = video.channelId;
        const channelTitle = video.channelTitle || 'Unknown Channel';

        if (!channelId) return; // Skip videos without channelId

        if (!channelMap[channelId]) {
            channelMap[channelId] = {
                channelTitle,
                videoCount: 0
            };
        }
        channelMap[channelId].videoCount += 1;
    });

    return Object.values(channelMap)
        .sort((a, b) => b.videoCount - a.videoCount)
        .slice(0, 10);
};

const getVideoTrendsOverTime = (videos, year, month) => {
    const trends = {};
    const daysInMonth = new Date(year, month, 0).getDate();
    for (let day = 1; day <= daysInMonth; day++) {
        const dateStr = new Date(year, month - 1, day).toISOString().split('T')[0];
        trends[dateStr] = 0;
    }

    videos.forEach(video => {
        const date = new Date(video.publishedAt).toISOString().split('T')[0];
        if (trends.hasOwnProperty(date)) {
            trends[date] += 1;
        }
    });

    return Object.entries(trends)
        .map(([date, count]) => ({ date, count }))
        .sort((a, b) => new Date(a.date) - new Date(b.date));
};

const getEngagementDistribution = (videos, year, month) => {
    const engagement = {};

    const daysInMonth = new Date(year, month, 0).getDate();
    for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month - 1, day).toISOString().split('T')[0];
        engagement[date] = {
            views: 0,
            likes: 0,
            comments: 0,
            count: 0
        };
    }

    videos.forEach(video => {
        if (!video.publishedAt) return; // Skip videos without publishedAt

        const date = new Date(video.publishedAt).toISOString().split('T')[0];
        if (engagement[date]) {
            const statistics = video.statistics || {};
            engagement[date].views += Number(statistics.viewCount) || 0;
            engagement[date].likes += Number(statistics.likeCount) || 0;
            engagement[date].comments += Number(statistics.commentCount) || 0;
            engagement[date].count += 1;
        }
    });

    return Object.entries(engagement)
        .map(([date, metrics]) => ({
            date,
            views: metrics.views,
            likes: metrics.likes,
            comments: metrics.comments,
            videoCount: metrics.count
        }))
        .sort((a, b) => new Date(a.date) - new Date(b.date));
};

const calculateDistribution = (values) => {
    const sorted = values.sort((a, b) => a - b);
    return {
        min: sorted[0],
        max: sorted[sorted.length - 1],
        median: sorted[Math.floor(sorted.length / 2)],
        average: (sorted.reduce((a, b) => a + b, 0) / sorted.length).toFixed(2)
    };
};

const getTopPerformingVideos = (videos) => {
    const sortedByViews = videos
        .filter(video => video.statistics && video.statistics.viewCount !== undefined)
        .sort((a, b) => (b.statistics?.viewCount || 0) - (a.statistics?.viewCount || 0))
        .slice(0, 5)
        .map(video => ({
            videoId: video.videoId || '',
            title: video.title || 'Untitled',
            views: video.statistics?.viewCount || 0,
            likes: video.statistics?.likeCount || 0,
            comments: video.statistics?.commentCount || 0,
            thumbnail: video.thumbnails?.default?.url || ''
        }));

    return sortedByViews;
};

const getTopicBreakdown = (videos) => {
    const topicMap = {};

    videos.forEach(video => {
        // Use the matchedTopics field that contains verified topic matches
        if (video.matchedTopics && video.matchedTopics.length > 0) {
            video.matchedTopics.forEach(topic => {
                topicMap[topic] = (topicMap[topic] || 0) + 1;
            });
        }
        // Fallback to topicCategories for backwards compatibility
        else if (video.topicCategories && video.topicCategories.length > 0) {
            video.topicCategories.forEach(topic => {
                topicMap[topic] = (topicMap[topic] || 0) + 1;
            });
        }
    });

    // Helper function to capitalize first letter of each word for display
    const capitalizeWords = (str) => {
        return str.replace(/\b\w/g, l => l.toUpperCase());
    };

    return Object.entries(topicMap)
        .map(([topic, count]) => ({
            topic: capitalizeWords(topic),
            originalTopic: topic, // Keep original for any future filtering needs
            count
        }))
        .sort((a, b) => b.count - a.count);
};

const getVideoLengthAnalysis = (videos) => {
    const histogram = durationBins.map(bin => ({
        label: bin.label,
        count: 0
    }));

    videos.forEach(video => {
        if (!video.duration) return; // Skip videos without duration

        const durationInSeconds = parseDurationToSeconds(video.duration);
        for (const bin of histogram) {
            const { min, max } = durationBins.find(b => b.label === bin.label);
            if (durationInSeconds >= min && durationInSeconds < max) {
                bin.count += 1;
                break;
            }
        }
    });

    return histogram;
};

const getKeywordBreakdown = (videos) => {
    const keywordMap = {};

    videos.forEach(video => {
        // Use the matchedKeywords field that contains verified keyword matches
        if (video.matchedKeywords && video.matchedKeywords.length > 0) {
            video.matchedKeywords.forEach(keyword => {
                keywordMap[keyword] = (keywordMap[keyword] || 0) + 1;
            });
        }
    });

    // Helper function to capitalize first letter of each word for display
    const capitalizeWords = (str) => {
        return str.replace(/\b\w/g, l => l.toUpperCase());
    };

    return Object.entries(keywordMap)
        .map(([keyword, count]) => ({
            keyword: capitalizeWords(keyword),
            originalKeyword: keyword, // Keep original for any future filtering needs
            count
        }))
        .sort((a, b) => b.count - a.count);
};

const debugElasticsearchData = async (req, res) => {
    const projectId = req.params.id;

    try {
        const queryBody = {
            index: 'videobuzz_content',
            body: {
                query: {
                    bool: {
                        must: [
                            { term: { projectId: projectId } }
                        ]
                    }
                },
                _source: ['title', 'matchedTopics', 'matchedKeywords'],
                size: 5
            }
        };

        const response = await esClient.search(queryBody);
        const videos = response.hits.hits.map(hit => hit._source);

        res.status(200).json({
            success: true,
            message: "Debug data fetched successfully",
            data: videos,
            totalVideos: response.hits.total.value
        });

    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

module.exports = {
    getProjectsList,
    duplicateProject,
    createProject,
    getAllProjects,
    getProjectById,
    updateProject,
    deleteProject,
    getVideosByProjectId,
    getVideoStatsByProjectId,
    getVideoAnalyticsByProjectId,
    getVideoAnalyticsByProjectIdByDate,
    debugElasticsearchData
};
