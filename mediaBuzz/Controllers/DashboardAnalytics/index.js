const mongoose = require('mongoose');
const SourceModel = require("../../Models/Sources");
const PreComputedDataModel = require("../../Models/PreComputedData");
const { Client } = require("@elastic/elasticsearch");
const moment = require("moment")
const { getLatLngForCountryByCode, getLatLngForCountryByName } = require("../../../socialBuzz/Util/getLocationsByName")

const client = new Client({
    node: process.env.ELASTICSEARCH_URL,
});

const getAdvancedStoriesCounts = async (req, res) => {
    try {
        const { date } = req.body;

        if (!date || !moment(date, 'YYYY-MM', true).isValid()) {
            return res.status(400).json({ error: 'Invalid or missing date format. Use YYYY-MM.' });
        }

        const startDate = moment(date, 'YYYY-MM').startOf('month');
        const endDate = moment(date, 'YYYY-MM').endOf('month');

        const body = {
            query: {
                range: {
                    pubDate: {
                        format: "strict_date_optional_time",
                        gte: startDate.format(),
                        lte: endDate.format(),
                    },
                },
            },
            aggs: {
                daily_counts: {
                    date_histogram: {
                        field: "pubDate",
                        calendar_interval: "day",
                        format: "yyyy-MM-dd",
                        min_doc_count: 0,
                    },
                },
            },
            size: 0,
        };

        const result = await client.search({
            index: "mediacloud_content",
            body: body,
        });

        const buckets = result.aggregations.daily_counts.buckets;

        const countMap = {};
        buckets.forEach(bucket => {
            countMap[bucket.key_as_string] = bucket.doc_count;
        });

        const daysInMonth = endDate.date();
        const dailyPostCounts = [];

        for (let i = 1; i <= daysInMonth; i++) {
            const currentDate = moment(startDate).date(i).format("YYYY-MM-DD");
            dailyPostCounts.push({
                date: currentDate,
                count: countMap[currentDate] || 0,
            });
        }

        return res.status(200).json({
            month: date,
            dailyPostCounts,
        });

    } catch (error) {
        console.error("Error in getAdvancedStoriesCounts:", error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

const getTopSources = async () => {
    try {
        const topSources = await SourceModel.find()
            .sort({ total_post: -1 })
            .limit(5)
            .select("domain_name total_post");

        return topSources;
    } catch (error) {
        console.error("Error fetching top sources:", error);
        return [];
    }
};

const getTopArticles = async () => {
    try {
        const body = {
            query: {
                match_all: {},
            },
            sort: [
                { pubDate: { order: "desc" } },
            ],
            _source: ["title", "pubDate", "domain_name", "url"],
            size: 5,
        };

        const result = await client.search({
            index: "mediacloud_content",
            body: body,
        });

        const articles = result.hits.hits.map((hit) => ({
            title: hit._source.title,
            pubDate: hit._source.pubDate,
            domain_name: hit._source.domain_name,
            url: hit._source.url,
        }));

        return articles;
    } catch (error) {
        console.error("Error fetching top articles:", error);
        return [];
    }
};

const getGeographicalDistribution = async () => {
    try {
        const MongoClient = mongoose.connection.client;
        const mediacloudDb = MongoClient.db('marketradar');
        const radarSettings = mediacloudDb.collection("settings");

        const countriesList = await radarSettings.distinct("countries");
        const countryCounts = await SourceModel.aggregate([
            {
                $group: {
                    _id: "$pub_country",
                    count: { $sum: 1 },
                },
            },
            { $sort: { count: -1 } },
        ]);

        const countryCountMap = {};
        countryCounts.forEach(({ _id, count }) => {
            if (!_id) return;
            const iso3Arr = _id.split(',').map(code => code.trim()).filter(Boolean);
            const validIso3Arr = iso3Arr.filter(iso3 => countriesList.some(country => country.iso3 === iso3));
            if (validIso3Arr.length > 0) {
                const distributedCount = count / validIso3Arr.length;
                validIso3Arr.forEach(iso3 => {
                    if (!countryCountMap[iso3]) {
                        countryCountMap[iso3] = 0;
                    }
                    countryCountMap[iso3] += distributedCount;
                });
            }
        });

        const validCountryCounts = Object.entries(countryCountMap).map(([iso3, count]) => ({ _id: iso3, count }));

        const totalSources = validCountryCounts.reduce(
            (sum, { count }) => sum + count,
            0
        );

        const distribution = await Promise.all(
            validCountryCounts.map(async ({ _id: countryCode, count }) => {
                const { lat, lng } = await getLatLngForCountryByCode(countryCode);
                return {
                    country: countryCode,
                    percentage: ((count / totalSources) * 100).toFixed(2),
                    lat,
                    lng,
                };
            })
        );

        return distribution;
    } catch (error) {
        console.error("Error in getGeographicalDistribution:", error);
        return [];
    }
};

const getPublicationFrequency = async (req, res) => {
    const { date } = req.body;
    try {
        if (!date || !moment(date, 'YYYY-MM', true).isValid()) {
            return res.status(400).json({ error: 'Invalid or missing date format. Use YYYY-MM.' });
        }

        const startDate = moment(date, 'YYYY-MM').startOf('month');
        const endDate = moment(date, 'YYYY-MM').endOf('month');
        const daysInMonth = endDate.date();
        const monthName = startDate.format('MMM');
        const year = startDate.year();

        const body = {
            query: {
                range: {
                    pubDate: {
                        format: "strict_date_optional_time",
                        gte: startDate.format('YYYY-MM-DD'),
                        lte: endDate.format('YYYY-MM-DD'),
                    },
                },
            },
            aggs: {
                daily_counts: {
                    date_histogram: {
                        field: "pubDate",
                        calendar_interval: "day",
                        format: "yyyy-MM-dd",
                        min_doc_count: 0,
                        extended_bounds: {
                            min: startDate.format('YYYY-MM-DD'),
                            max: endDate.format('YYYY-MM-DD')
                        }
                    }
                }
            },
            size: 0
        };

        const esResult = await client.search({
            index: "mediacloud_content",
            body: body,
        });

        const buckets = esResult.aggregations.daily_counts.buckets;

        const dailyCounts = {};
        buckets.forEach(bucket => {
            dailyCounts[bucket.key_as_string] = bucket.doc_count;
        });

        const daysPerWeek = Math.ceil(daysInMonth / 4);
        const weeklyData = [];

        for (let week = 0; week < 4; week++) {
            const weekStart = week * daysPerWeek + 1;
            const weekEnd = Math.min((week + 1) * daysPerWeek, daysInMonth);

            let weekCount = 0;
            for (let day = weekStart; day <= weekEnd; day++) {
                const currentDate = startDate.clone().date(day).format('YYYY-MM-DD');
                weekCount += dailyCounts[currentDate] || 0;
            }

            weeklyData.push({
                weekLabel: `Week ${week + 1} (${monthName}-${year})`,
                count: weekCount
            });
        }

        const labels = weeklyData.map((item) => item.weekLabel);
        const data = weeklyData.map((item) => item.count);

        return res.status(200).json({ labels, data });
    } catch (error) {
        console.error("Error in getPublicationFrequency:", error);
        return res.status(500).json({ labels: [], data: [] });
    }
};

const mediaCloudAnalytics = async (req, res, next) => {
    const socketIO = req.app.get('io')
    try {
        const promises = [
            SourceModel.countDocuments(),
            SourceModel.aggregate([
                {
                    $group: {
                        _id: null,
                        total: { $sum: "$total_post" },
                    },
                },
            ]),
            SourceModel.distinct("pub_country"),
            SourceModel.distinct("category"),
            getTopSources(),
            getTopArticles(),
            PreComputedDataModel.findOne({ type: 'geographical_distribution' }),
            PreComputedDataModel.findOne({ type: 'category_article_counts' })
        ];


        const [
            numberOfSources,
            totalArticlesResult,
            countries,
            categories,
            top5Sources,
            top5Articles,
            geographicalDistribution,
            categoryArticleCounts
        ] = await Promise.all(promises);

        const totalArticles = totalArticlesResult[0]?.total ?? 0;

        const uniqueCountrySet = new Set();
        countries.filter(Boolean).forEach(entry => {
            entry.split(',').map(code => code.trim()).filter(Boolean).forEach(code => {
                uniqueCountrySet.add(code);
            });
        });
        const numberOfCountries = uniqueCountrySet.size;
        const numberOfCategories = categories.flat().filter(Boolean).length;

        const numbers = {
            totalSources: numberOfSources,
            totalArticles,
            totalCountries: numberOfCountries,
            totalCategories: numberOfCategories,
        };

        res.status(200).json({
            numbers,
            top5Sources,
            top5Articles,
            geographicalDistribution: geographicalDistribution ? geographicalDistribution.data : [],
            categoryArticleCounts: categoryArticleCounts ? categoryArticleCounts.data : []
        });

    } catch (error) {
        console.error("Error in mediaCloudAnalytics:", error);
        res.status(500).json({ error: "Failed to fetch analytics data" });
    }
}

const getCategoryArticleCounts = async () => {
    try {
        const scrollSize = 1000;
        let categoryCounts = {};
        let response = await client.search({
            index: "mediacloud_content",
            scroll: "1m",
            size: scrollSize,
            _source: ["category"]
        });
        let scrollId = response._scroll_id;
        let hits = response.hits.hits;
        while (hits.length) {
            hits.forEach(doc => {
                let cat = doc._source.category || "";
                if (!categoryCounts[cat]) categoryCounts[cat] = 0;
                categoryCounts[cat]++;
            });
            response = await client.scroll({
                scroll_id: scrollId,
                scroll: "1m"
            });
            scrollId = response._scroll_id;
            hits = response.hits.hits;
        }
        if (scrollId) {
            await client.clearScroll({ scroll_id: scrollId });
        }
        return Object.entries(categoryCounts).map(([category, articles_count]) => ({ category, articles_count }));
    } catch (error) {
        console.error("Error in getCategoryArticleCounts:", error);
        return [];
    }
};

module.exports = {
    mediaCloudAnalytics,
    getAdvancedStoriesCounts,
    getPublicationFrequency,
    getGeographicalDistribution,
    getCategoryArticleCounts
}