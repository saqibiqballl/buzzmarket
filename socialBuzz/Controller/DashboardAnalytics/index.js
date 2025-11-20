
const socialmediaposts = require("../../Models/post");
const socialRadarProjects = require("../../Models/fetchSettings");

const getSentimentBreakdown = async () => {
    try {
        const result = await socialmediaposts.aggregate([
            { $unwind: "$topics" },
            {
                $group: {
                    _id: "$topics",
                    count: { $sum: 1 },
                    avgSentiment: { $avg: "$sentiment" },
                    negative: {
                        $sum: {
                            $cond: [{ $lt: ["$sentiment", -0.2] }, 1, 0],
                        },
                    },
                    neutral: {
                        $sum: {
                            $cond: [
                                { $and: [{ $gte: ["$sentiment", -0.2] }, { $lte: ["$sentiment", 0.2] }] },
                                1,
                                0,
                            ],
                        },
                    },
                    positive: {
                        $sum: {
                            $cond: [{ $gt: ["$sentiment", 0.2] }, 1, 0],
                        },
                    },
                },
            },
            { $sort: { count: -1 } },
            { $limit: 5 },
            {
                $project: {
                    topic: "$_id",
                    count: 1,
                    avgSentiment: 1,
                    sentimentBreakdown: {
                        negative: "$negative",
                        neutral: "$neutral",
                        positive: "$positive",
                    },
                },
            },
        ]);

        return result;
    } catch (error) {
        console.error("Error fetching sentiment breakdown:", error);
    }
};

const socialBuzzDashboardAnalytics = async (req, res, next) => {
    try {
        const [
            posts,
            projects,
            trendingTopics,
            topInfluencers,
            trendingHashtags,
            sentimentBreakdownByTopics
        ] = await Promise.all([
            socialmediaposts.find(),
            socialRadarProjects.find(),
            socialmediaposts.aggregate([
                { $unwind: "$topics" },
                { $group: { _id: "$topics", count: { $sum: 1 } } },
                { $sort: { count: -1 } },
                { $limit: 5 }
            ]),
            socialmediaposts.aggregate([
                { $unwind: "$topics" },
                {
                    $group: {
                        _id: "$author",
                        followers: { $max: "$raw.user.public_metrics.followers_count" },
                        username: { $first: "$raw.user.username" }
                    }
                },
                { $sort: { followers: -1 } },
                { $limit: 5 },
                {
                    $project: {
                        _id: 0,
                        author: "$_id",
                        followers: 1,
                        username: 1
                    }
                }
            ]),
            socialmediaposts.aggregate([
                {
                    $project: {
                        hashtags: {
                            $regexFindAll: {
                                input: "$content",
                                regex: /#[a-zA-Z0-9_]+/g
                            }
                        }
                    }
                },
                { $unwind: "$hashtags" },
                { $group: { _id: "$hashtags.match", count: { $sum: 1 } } },
                { $sort: { count: -1 } },
                { $limit: 5 }
            ]),
            getSentimentBreakdown()
        ]);

        const uniqueTweets = new Set();
        const uniqueKeywords = new Set();
        let verifiedUsersCount = 0;

        posts.forEach((post) => {
            uniqueTweets.add(post.content);

            if (post.keywords && Array.isArray(post.keywords)) {
                post.keywords.forEach((keyword) => uniqueKeywords.add(keyword));
            }

            if (post.raw?.user?.verified) {
                verifiedUsersCount++;
            }
        });

        const totalProjects = projects.length;

        const numbers = {
            totalTweets: uniqueTweets.size,
            verifiedUsers: verifiedUsersCount,
            totalKeywords: uniqueKeywords.size,
            totalProjects,
        };

        const graphAnalytics = {
            trendingTopics,
            sentimentBreakdownByTopics,
            topInfluencers,
            trendingHashtags
        }

        res.status(200).json({
            numbers,
            graphAnalytics,
            posts
        });

    } catch (error) {
        console.error("Error calculating dashboard analytics:", error);
        res.status(500).json({
            success: false,
            message: "An error occurred while calculating analytics.",
            error: error.message,
        });
    }
}

const engagementMetrics = async (req, res, next) => {
    const { monthYearFilter } = req.body;

    try {
        const [year, month] = monthYearFilter.split("-");
        const startDate = new Date(`${year}-${month}-01T00:00:00Z`);
        const endDate = new Date(startDate);
        endDate.setMonth(startDate.getMonth() + 1);

        const rawMetrics = await socialmediaposts.aggregate([
            {
                $match: {
                    authoredAt: {
                        $gte: startDate,
                        $lt: endDate
                    }
                }
            },
            { $unwind: "$topics" },
            {
                $group: {
                    _id: {
                        topic: "$topics",
                        date: { $dateToString: { format: "%Y-%m-%d", date: "$authoredAt" } }
                    },
                    retweets: { $sum: "$raw.post.public_metrics.retweet_count" }
                }
            },
            {
                $group: {
                    _id: "$_id.topic",
                    dailyMetrics: {
                        $push: {
                            date: "$_id.date",
                            retweets: "$retweets"
                        }
                    },
                    totalRetweets: { $sum: "$retweets" }
                }
            },
            { $sort: { totalRetweets: -1 } },
            { $limit: 5 }
        ]);

        const allDates = [];
        const current = new Date(startDate);
        while (current < endDate) {
            allDates.push(current.toISOString().split("T")[0]);
            current.setDate(current.getDate() + 1);
        }

        const engagementMetrics = rawMetrics.map(topic => {
            const metricsMap = Object.fromEntries(
                topic.dailyMetrics.map(item => [item.date, item.retweets])
            );

            const filledMetrics = allDates.map(date => ({
                date,
                retweets: metricsMap[date] || 0
            }));

            return {
                _id: topic._id,
                totalRetweets: topic.totalRetweets,
                dailyMetrics: filledMetrics
            };
        });

        res.status(200).json({ engagementMetrics });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "An error occurred while Engagement Metrics analytics.",
            error: error.message,
        });
    }
};


module.exports = {
    socialBuzzDashboardAnalytics,
    engagementMetrics
}