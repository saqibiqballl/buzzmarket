const mongoose = require('mongoose');
const Socialmediaposts = require("../../Models/post");
const PreComputedDataModel = require("../../Models/PreComputedData");
const SocialRadarProjects = require("../../Models/fetchSettings");
const { getLatLngForCountryByCode, getLatLngForCountryByName } = require("../../Util/getLocationsByName")
const { videoBuzzPlatforms } = require("../../../videoBuzz/utils/constant");
const { socialBuzzPlatforms } = require("../../Util/constants");
const { Client } = require("@elastic/elasticsearch");
const { getLastWeekRange } = require("../../Util/utils");
const { getDistinctUserLocations } = require("../../Util/socialBuzzSpecifics");
const Sentiment = require('sentiment');
const sentiment = new Sentiment();

const client = new Client({
    node: process.env.ELASTICSEARCH_URL,
});


const videoBuzzClient = new Client({
    node: process.env.ELASTICSEARCH_VIDEOBUZZ_URL,
});

const getGeographicalDistribution = async () => {
    try {
        const MongoClient = mongoose.connection.client;
        const mediacloudDb = MongoClient.db('mediacloud');
        const webshotbuzzDb = MongoClient.db('webshotbuzz');
        const mediaCloudSource = mediacloudDb.collection("fetch_xml_test");
        const webshotbuzzSource = webshotbuzzDb.collection("web_shot_sources");

        // Get country data from all sources
        const [cursor1, cursor2, socialBuzzCountries] = await Promise.all([
            mediaCloudSource.aggregate([
                {
                    $match: {
                        pub_country: { $exists: true, $ne: null, $ne: "" }
                    }
                },
                {
                    $group: {
                        _id: "$pub_country",
                        count: { $sum: 1 },
                    },
                },
                {
                    $sort: { count: -1 },
                },
            ]),
            webshotbuzzSource.aggregate([
                {
                    $match: {
                        pub_country: { $exists: true, $ne: null, $ne: "" }
                    }
                },
                {
                    $group: {
                        _id: "$pub_country",
                        count: { $sum: 1 },
                    },
                },
                {
                    $sort: { count: -1 },
                },
            ]),
            getDistinctUserLocations()
        ]);

        const mCountryCounts = await cursor1.toArray();
        const wCountryCounts = await cursor2.toArray();

        // Clean and process media cloud data
        const countryDataMap = new Map();
        
        // Process mediaCloud countries (already in code format)
        for (const country of mCountryCounts) {
            if (country._id && typeof country._id === 'string' && country._id.trim()) {
                const countryCode = country._id.trim().toUpperCase();
                
                // Initialize or update the country in the map
                if (!countryDataMap.has(countryCode)) {
                    try {
                        const { lat, lng } = await getLatLngForCountryByCode(countryCode);
                        countryDataMap.set(countryCode, {
                            code: countryCode,
                            count: country.count,
                            source: ['mediacloud'],
                            lat, 
                            lng
                        });
                    } catch (error) {
                        console.log(`Error getting coordinates for code: ${countryCode}`, error.message);
                    }
                } else {
                    const existingData = countryDataMap.get(countryCode);
                    existingData.count += country.count;
                    if (!existingData.source.includes('mediacloud')) {
                        existingData.source.push('mediacloud');
                    }
                }
            }
        }
        
        // Process webshotbuzz countries (already in code format)
        for (const country of wCountryCounts) {
            if (country._id && typeof country._id === 'string' && country._id.trim()) {
                const countryCode = country._id.trim().toUpperCase();
                
                // Initialize or update the country in the map
                if (!countryDataMap.has(countryCode)) {
                    try {
                        const { lat, lng } = await getLatLngForCountryByCode(countryCode);
                        countryDataMap.set(countryCode, {
                            code: countryCode,
                            count: country.count,
                            source: ['webshotbuzz'],
                            lat, 
                            lng
                        });
                    } catch (error) {
                        console.log(`Error getting coordinates for code: ${countryCode}`, error.message);
                    }
                } else {
                    const existingData = countryDataMap.get(countryCode);
                    existingData.count += country.count;
                    if (!existingData.source.includes('webshotbuzz')) {
                        existingData.source.push('webshotbuzz');
                    }
                }
            }
        }

        // Process socialBuzz countries (need conversion from names to codes)
        // Count occurrences of each country name
        const socialBuzzCountMap = new Map();
        for (const countryName of socialBuzzCountries) {
            if (countryName && typeof countryName === 'string' && countryName.trim()) {
                const name = countryName.trim();
                socialBuzzCountMap.set(name, (socialBuzzCountMap.get(name) || 0) + 1);
            }
        }

        // Convert country names to codes and add to data map
        for (const [countryName, count] of socialBuzzCountMap.entries()) {
            try {
                // Get coordinates and infer country code
                const { lat, lng, countryCode } = await getLatLngForCountryByName(countryName);
                
                if (countryCode) {
                    if (!countryDataMap.has(countryCode)) {
                        countryDataMap.set(countryCode, {
                            code: countryCode,
                            count: count,
                            source: ['socialbuzz'],
                            lat, 
                            lng
                        });
                    } else {
                        const existingData = countryDataMap.get(countryCode);
                        existingData.count += count;
                        if (!existingData.source.includes('socialbuzz')) {
                            existingData.source.push('socialbuzz');
                        }
                    }
                }
            } catch (error) {
                console.log(`Error processing country name: ${countryName}`, error.message);
            }
        }

        // Calculate total count for percentage calculation
        const totalCount = Array.from(countryDataMap.values()).reduce((sum, data) => sum + data.count, 0);

        // Format the final distribution
        const distribution = Array.from(countryDataMap.values()).map(data => ({
            country: data.code || "Unknown",
            percentage: ((data.count / totalCount) * 100).toFixed(2),
            count: data.count,
            lat: data.lat,
            lng: data.lng
        }));

        return distribution;
    } catch (error) {
        console.error("Error fetching geographical distribution:", error);
        return [];
    }
};

const mainDashboardAnalytics = async (req, res, next) => {
    try {
        const MongoClient = mongoose.connection.client;
        const mediacloudDb = MongoClient.db('mediacloud');
        const webshotbuzzDb = MongoClient.db('webshotbuzz');
        const videoBuzzDb = MongoClient.db('videoBuzz');

        const mediaCloudSource = mediacloudDb.collection("fetch_xml_test");
        const webshotbuzzSource = webshotbuzzDb.collection("web_shot_sources");
        const webshotbuzzScreenShots = webshotbuzzDb.collection("webshotbuzz_screenshots");
        const videoBuzzProjects = videoBuzzDb.collection("projects");


        /****** NUMBERS ******/
        // total data points
        const totalPosts = await Socialmediaposts.countDocuments();

        const totalCount = await client.count({
            index: "mediacloud_content"
        });

        const videoCount = await videoBuzzClient.count({
            index: "videobuzz_content"
        });

        const totalScreenshots = await webshotbuzzScreenShots.countDocuments();

        const totalStories = totalCount.count;
        const totalVideos = videoCount.count;
        const totalDataPoints = totalPosts + totalStories + totalVideos + totalScreenshots;

        // countries
        async function getDistinctCountriesFromMediaCloud() {
            const results = await mediaCloudSource.distinct("pub_country");
            return results.filter(Boolean);
        }

        async function getDistinctCountriesFromWebShotBuzz() {
            const results = await webshotbuzzSource.distinct("pub_country");
            return results.filter(Boolean);
        }

        const mTotalCountries = await getDistinctCountriesFromMediaCloud();
        const wTotalCountries = await getDistinctCountriesFromWebShotBuzz();

        const projects = await SocialRadarProjects.find();

        const uniqueLocations = new Set();
        projects.forEach((project) => {
            if (project.locations && Array.isArray(project.locations)) {
                project.locations.forEach((location) => uniqueLocations.add(location));
            }
        });

        const sTotalCountries = uniqueLocations;

        const totalCountries = new Set([...mTotalCountries, ...wTotalCountries, ...sTotalCountries]).size;
        // sources
        const mTotalSources = await mediaCloudSource.countDocuments();
        const wTotalSources = await webshotbuzzSource.countDocuments();
        const vTotalSources = Object.values(videoBuzzPlatforms);
        const sTotalSources = Object.values(socialBuzzPlatforms);
        // categories
        async function getDistinctCatFromMediaCloud() {
            const results = await mediaCloudSource.distinct("category");
            return results.filter(Boolean);
        }

        async function getDistinctCatFromWebShotBuzz() {
            const results = await webshotbuzzSource.distinct("category");
            return results.filter(Boolean);
        }

        const mTotalCategories = await getDistinctCatFromMediaCloud();
        const wTotalCategories = await getDistinctCatFromWebShotBuzz();
        const allCategories = new Set([...mTotalCategories, ...wTotalCategories]);


        const numbers = {
            totalDataPoints,
            countries: totalCountries,
            sources: mTotalSources + wTotalSources + vTotalSources.length + sTotalSources.length,
            categories: allCategories.size
        }

        /****** Graphs ******/
        /*** Top 5 keywords ***/
        const [socialBuzzKeywords, mediaBuzzKeywords, videoBuzzKeywords] = await Promise.all([
            Socialmediaposts.find({}, 'keywords'),
            client.search({
                index: "mediacloud_content",
                body: {
                    size: 10000,
                    _source: ["keywords"],
                    query: { match_all: {} }
                }
            }),
            videoBuzzProjects.find({}, { projection: { orKeywords: 1 } }).toArray()
        ]);
        const keywordCounts = {};
        const countKeywords = (items, field) => {
            items.forEach(item => {
                const keywords = item[field];
                if (Array.isArray(keywords)) {
                    keywords.forEach(k => {
                        const keyword = k.toLowerCase().trim();
                        keywordCounts[keyword] = (keywordCounts[keyword] || 0) + 1;
                    });
                }
            });
        };

        countKeywords(socialBuzzKeywords, 'keywords');
        countKeywords(mediaBuzzKeywords.hits.hits.map(h => h._source), 'keywords');
        countKeywords(videoBuzzKeywords, 'orKeywords');

        const top10Keywords = Object.entries(keywordCounts)
            .sort(([, a], [, b]) => b - a)
            .slice(0, 10);

        const [socialBuzzContent, mediaBuzzContent, videoBuzzTextDataContent] = await Promise.all([
            Socialmediaposts.find({}, 'content'),
            client.search({
                index: "mediacloud_content",
                body: {
                    size: 10000,
                    _source: ["title", "description", "introduction", "summary"],
                    query: { match_all: {} }
                }
            }),
            videoBuzzClient.search({
                index: "videobuzz_content",
                body: {
                    size: 10000,
                    _source: ["title", "description", "channelProfile.title", "channelProfile.description"],
                    query: { match_all: {} }
                }
            })
        ]);

        const socialContent = socialBuzzContent.map(post => post.content || '').filter(Boolean);
        const mediaContent = mediaBuzzContent.hits.hits.map(hit => {
            const source = hit._source;
            return [
                source.title,
                source.description,
                source.introduction,
                source.summary
            ].filter(Boolean).join(' ');
        }).filter(Boolean);
        const videoContent = videoBuzzTextDataContent.hits.hits.map(hit => {
            const source = hit._source;
            return [
                source.title,
                source.description,
                source.channelProfile?.title,
                source.channelProfile?.description
            ].filter(Boolean).join(' ');
        }).filter(Boolean);

        const allContent = [...socialContent, ...mediaContent, ...videoContent];
        const keywordSentimentAnalysis = top10Keywords.map(([keyword, count]) => {
            const relevantContent = allContent.filter(text =>
                text.toLowerCase().includes(keyword.toLowerCase())
            );

            if (relevantContent.length === 0) {
                return {
                    keyword,
                    count,
                    average: 0,
                    sentimentPercentages: {
                        positive: 0,
                        negative: 0,
                        neutral: 100
                    }
                };
            }

            const sentimentResults = relevantContent.map(text => sentiment.analyze(text));

            const totalScore = sentimentResults.reduce((sum, result) => sum + result.score, 0);
            const averageSentiment = relevantContent.length > 0 ?
                totalScore / relevantContent.length : 0;

            // Calculate sentiment distribution counts
            let positiveCount = 0;
            let negativeCount = 0;
            let neutralCount = 0;

            sentimentResults.forEach(result => {
                if (result.score > 0) positiveCount++;
                else if (result.score < 0) negativeCount++;
                else neutralCount++;
            });

            // Calculate percentages
            const totalCount = relevantContent.length;
            const positivePercentage = totalCount > 0 ? (positiveCount / totalCount) * 100 : 0;
            const negativePercentage = totalCount > 0 ? (negativeCount / totalCount) * 100 : 0;
            const neutralPercentage = totalCount > 0 ? (neutralCount / totalCount) * 100 : 0;

            // Collect positive/negative/neutral words
            const positiveWords = new Set();
            const negativeWords = new Set();
            const neutralWords = new Set();

            sentimentResults.forEach(result => {
                result.positive.forEach(word => positiveWords.add(word));
                result.negative.forEach(word => negativeWords.add(word));

                const allWords = result.tokens || [];
                if (allWords.length > 0) {
                    allWords.forEach(word => {
                        if (!result.positive.includes(word) && !result.negative.includes(word)) {
                            neutralWords.add(word);
                        }
                    });
                }
            });

            return {
                keyword,
                count,
                average: averageSentiment,
                sentimentPercentages: {
                    positive: parseFloat(positivePercentage.toFixed(2)),
                    negative: parseFloat(negativePercentage.toFixed(2)),
                    neutral: parseFloat(neutralPercentage.toFixed(2))
                }
            };
        });

        const comparison = {
            mediaCloud: totalStories,
            webShotBuzz: totalScreenshots,
            socialMedia: totalPosts,
            videobuzz: videoCount.count
        };
        const total = Object.values(comparison).reduce((acc, value) => acc + value, 0);
        const percentageComparison = Object.entries(comparison).map(([key, value]) => {
            const percentage = total > 0 ? (value / total) * 100 : 0;
            return [key, percentage.toFixed(6)];
        });
        const percentageComparisonObject = Object.fromEntries(percentageComparison);

        /*** Engagement/Activity last week ***/
        const { lastWeekStartISO, lastWeekEndISO } = getLastWeekRange();

        const [socialPostsLastWeek, screenshotsLastWeek, mediaCloudLastWeek, videoBuzzLastWeek] = await Promise.all([
            Socialmediaposts.find({
                fetchedAt: {
                    $gte: new Date(lastWeekStartISO),
                    $lt: new Date(lastWeekEndISO)
                }
            }, { fetchedAt: 1 }),
            webshotbuzzScreenShots.find({
                publish_date: {
                    $gte: new Date(lastWeekStartISO),
                    $lt: new Date(lastWeekEndISO)
                }
            }, { projection: { publish_date: 1 } }).toArray(),
            client.search({
                index: "mediacloud_content",
                body: {
                    _source: ["pubDate"],
                    query: {
                        range: {
                            pubDate: {
                                gte: lastWeekStartISO,
                                lt: lastWeekEndISO
                            }
                        }
                    }
                }
            }),
            videoBuzzClient.search({
                index: "videobuzz_content",
                body: {
                    _source: ["publishedAt"],
                    query: {
                        range: {
                            publishedAt: {
                                gte: lastWeekStartISO,
                                lt: lastWeekEndISO
                            }
                        }
                    }
                }
            })
        ]);

        const getCountsByDay = (items, dateField) => {
            const counts = {};
            items.forEach(item => {
                let dateStr;
                try {
                    const dateValue = item[dateField];
                    if (dateValue) {
                        dateStr = new Date(dateValue).toISOString().split("T")[0];
                        counts[dateStr] = (counts[dateStr] || 0) + 1;
                    }
                } catch (err) {
                    console.error(`Error processing date ${item[dateField]}:`, err.message);
                }
            });
            return counts;
        };

        const [articlesByDay, videosByDay, tweetsByDay, screenshotsByDay] = await Promise.all([
            getCountsByDay(mediaCloudLastWeek.hits.hits.map(h => h._source), "pubDate"),
            getCountsByDay(videoBuzzLastWeek.hits.hits.map(h => h._source), "publishedAt"),
            getCountsByDay(socialPostsLastWeek, "fetchedAt"),
            getCountsByDay(screenshotsLastWeek, "publish_date")
        ]);

        const allDates = [...Array(7).keys()].map(i => {
            const date = new Date(lastWeekStartISO);
            date.setDate(date.getDate() + i);
            return date.toISOString().split("T")[0];
        });

        const engagementLastWeek = allDates.map(date => ({
            date,
            articles: articlesByDay[date] || 0,
            videos: videosByDay[date] || 0,
            posts: tweetsByDay[date] || 0,
            screenshots: screenshotsByDay[date] || 0,
            total: (articlesByDay[date] || 0) +
                (videosByDay[date] || 0) +
                (tweetsByDay[date] || 0) +
                (screenshotsByDay[date] || 0)
        }));

        const geographicalDistribution = await PreComputedDataModel.findOne({ type: 'geographical_distribution_main' }).then((data) => {
            return data ? data.data : [];
        });

        res.status(200).json({
            success: true,
            message: "Analytics.",
            data: {
                numbers,
                top10Keywords,
                sentimentSummary: keywordSentimentAnalysis,
                projectsComparison: percentageComparisonObject,
                engagementLastWeek,
                geographicalDistribution
            }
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

module.exports = {
    mainDashboardAnalytics,
    getGeographicalDistribution
}