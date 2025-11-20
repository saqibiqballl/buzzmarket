const SourceModel = require("../../Models/Sources");
const WebshotbuzzScreenshots = require('../../Models/Takeshot');
const mongoose = require("mongoose");
const dayjs = require("dayjs")
const utc = require("dayjs/plugin/utc");
dayjs.extend(utc);

const SORT_BY = {
    newestToOldest: 'newestToOldest',
    oldestToNewest: 'oldestToNewest'
};

const getSourcesAndAnalytics = async (req, res) => {
    try {
        const {
            selectSortBy,
            selectedSources,
            selectedDateRange,
            selectedTags,
            selectedType,
            selectedCountry,
            selectedLanguage,
            captureType,
            itemsPerPage = 5,
            currentPage = 1
        } = req.body;

        const matchStage = {};

        if (selectedSources && selectedSources.length > 0) {
            matchStage._id = { $in: selectedSources.map(id => new mongoose.Types.ObjectId(id)) };
        }

        if (selectedTags && selectedTags.length > 0) {
            matchStage.category = { $in: selectedTags };
        }

        if (selectedType && selectedType.length > 0) {
            matchStage.website_type = { $in: selectedType };
        }

        if (selectedCountry && selectedCountry.length > 0) {
            matchStage.pub_country = { $in: selectedCountry };
        }

        if (selectedLanguage && selectedLanguage.length > 0) {
            matchStage.primary_language = { $in: selectedLanguage };
        }

        const sortStage = {};
        if (selectSortBy === SORT_BY.newestToOldest) {
            sortStage["screenshots.publish_date"] = -1;
        } else if (selectSortBy === SORT_BY.oldestToNewest) {
            sortStage["screenshots.publish_date"] = 1;
        } else {
            sortStage["_id"] = -1;
        }

        const screenshotDateMatch = {};
        if (selectedDateRange?.start && selectedDateRange?.end) {
            const startDate = dayjs.utc(selectedDateRange.start).startOf('day').toDate();
            const endDate = dayjs.utc(selectedDateRange.end).endOf('day').toDate();
            screenshotDateMatch.publish_date = {
                $gte: startDate,
                $lte: endDate
            };
        }

        if (captureType === "image") {
            screenshotDateMatch["screenshot_details.format"] = { $in: ["png", "jpeg", "webp"] };
        } else if (captureType === "pdf") {
            screenshotDateMatch["screenshot_details.format"] = "pdf";
        }

        const pipeline = [
            { $match: matchStage },
            {
                $lookup: {
                    from: "webshotbuzz_screenshots",
                    let: { sourceId: "$_id" },
                    pipeline: [
                        {
                            $match: {
                                $expr: { $eq: ["$source_id", "$$sourceId"] },
                                success: true,
                                ...screenshotDateMatch
                            }
                        },
                        { $sort: { publish_date: -1 } }
                    ],
                    as: "screenshots"
                }
            },
            {
                $sort: sortStage
            },
            {
                $facet: {
                    metadata: [
                        { $count: "total" }
                    ],
                    data: [
                        { $skip: (currentPage - 1) * itemsPerPage },
                        { $limit: itemsPerPage }
                    ]
                }
            }
        ];

        const result = await SourceModel.aggregate(pipeline);

        const total = result[0].metadata[0]?.total || 0;
        const totalPages = Math.ceil(total / itemsPerPage);
        const lastPage = currentPage >= totalPages;

        const screenshotsOverTimeData = await screenshotsOverTime(selectedDateRange);
        const countryDistribution = await captureCountryDistribution(selectedDateRange);
        const categoryDistribution = await screenshotsByCategory(selectedDateRange);

        return res.status(200).json({
            message: "Sources Successfully Fetched",
            source: result[0].data,
            total: result[0].data.length,
            totalPages: totalPages,
            lastPage: lastPage,
            charts: {
                lineData: screenshotsOverTimeData,
                pieData: countryDistribution,
                barData: categoryDistribution,
            }
        });

    } catch (error) {
        console.error("Error in getSourcesAndAnalytics:", error);
        return res.status(500).json({ message: "Internal server error", error });
    }
};

const screenshotsOverTime = async (selectedDateRange) => {
    try {
        const matchStage = {};
        if (selectedDateRange?.start && selectedDateRange?.end) {
            const startDate = dayjs.utc(selectedDateRange.start).startOf('day').toDate();
            const endDate = dayjs.utc(selectedDateRange.end).endOf('day').toDate();
            matchStage.publish_date = {
                $gte: startDate,
                $lte: endDate
            };
        }

        const pipeline = [
            { $match: matchStage },
            {
                $group: {
                    _id: {
                        $dateToString: { format: "%Y-%m-%d", date: "$publish_date" }
                    },
                    count: { $sum: 1 }
                }
            },
            { $sort: { "_id": 1 } }
        ];

        const result = await WebshotbuzzScreenshots.aggregate(pipeline);
        const labels = result.map(item => item._id);
        const data = result.map(item => item.count);

        return { labels, data };
    } catch (error) {
        console.error("Error in screenshotsOverTime:", error);
        return { labels: [], data: [] };
    }
};

const captureCountryDistribution = async (selectedDateRange) => {
    try {
        const matchStage = {};
        if (selectedDateRange?.start && selectedDateRange?.end) {
            const startDate = dayjs.utc(selectedDateRange.start).startOf('day').toDate();
            const endDate = dayjs.utc(selectedDateRange.end).endOf('day').toDate();
            matchStage.publish_date = {
                $gte: startDate,
                $lte: endDate
            };
        }

        const pipeline = [
            { $match: matchStage },
            {
                $lookup: {
                    from: "web_shot_sources",
                    localField: "source_id",
                    foreignField: "_id",
                    as: "source"
                }
            },
            { $unwind: "$source" },
            {
                $group: {
                    _id: "$source.pub_country",
                    count: { $sum: 1 }
                }
            },
            { $sort: { count: -1 } }
        ];

        const result = await WebshotbuzzScreenshots.aggregate(pipeline);
        const labels = result.map(item => item._id);
        const data = result.map(item => item.count);
        return { labels, data };
    } catch (error) {
        console.error("Error in captureCountryDistribution:", error);
        return { labels: [], data: [] };
    }
};

const screenshotsByCategory = async (selectedDateRange) => {
    try {
        const matchStage = {};
        if (selectedDateRange?.start && selectedDateRange?.end) {
            const startDate = dayjs.utc(selectedDateRange.start).startOf('day').toDate();
            const endDate = dayjs.utc(selectedDateRange.end).endOf('day').toDate();
            matchStage.publish_date = {
                $gte: startDate,
                $lte: endDate
            };
        }

        const pipeline = [
            { $match: matchStage },
            {
                $lookup: {
                    from: "web_shot_sources",
                    localField: "source_id",
                    foreignField: "_id",
                    as: "source"
                }
            },
            { $unwind: "$source" },
            { $unwind: "$source.category" },
            {
                $group: {
                    _id: "$source.category",
                    count: { $sum: 1 }
                }
            },
            { $sort: { count: -1 } }
        ];

        const result = await WebshotbuzzScreenshots.aggregate(pipeline);
        const labels = result.map(item => item._id);
        const data = result.map(item => item.count);

        return { labels, data };
    } catch (error) {
        console.error("Error in screenshotsByCategory:", error);
        return { labels: [], data: [] };
    }
};

module.exports = {
    getSourcesAndAnalytics
};
