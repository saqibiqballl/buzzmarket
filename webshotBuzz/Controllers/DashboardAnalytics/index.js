
const mongoose = require('mongoose');
const SourceModel = require("../../Models/Sources");
const PreComputedDataModel = require("../../Models/PreComputedData");
const WebshotbuzzScreenshots = require("../../Models/Takeshot");
const { getLatLngForCountryByCode } = require("../../../socialBuzz/Util/getLocationsByName")
const dayjs = require("dayjs")


const getCountryDistribution = async () => {
    const MongoClient = mongoose.connection.client;
    const mediacloudDb = MongoClient.db('marketradar');
    const radarSettings = mediacloudDb.collection("settings");
    const countriesList = await radarSettings.distinct("countries");
    try {
        const capturedScreenshotsByCountry = await SourceModel.aggregate([
            {
                $unwind: { path: "$screenshot_urls", preserveNullAndEmptyArrays: true }
            },
            {
                $lookup: {
                    from: "webshotbuzz_screenshots",
                    localField: "screenshot_urls",
                    foreignField: "original_url",
                    as: "screenshots_data"
                }
            },
            {
                $unwind: { path: "$screenshots_data", preserveNullAndEmptyArrays: true }
            },
            {
                $match: { "screenshots_data.success": true }
            },
            {
                $group: {
                    _id: "$pub_country",
                    successful_screenshots: { $sum: 1 }
                }
            },
            {
                $sort: { successful_screenshots: -1 }
            },
            {
                $limit: 5
            }
        ]);

        const validCountryCounts = capturedScreenshotsByCountry.filter(item => {
            const countryCode = item._id;
            return countryCode && countriesList.filter(iso3 => countriesList.some(country => country.iso3 === iso3));
        });

        const distributionPromises = validCountryCounts.map(async (country) => {
            const { lat, lng } = await getLatLngForCountryByCode(country._id);
            return {
                _id: country._id || "Unknown",
                successful_screenshots: country.successful_screenshots,
                lat,
                lng,
            };
        });

        const distribution = await Promise.all(distributionPromises);
        return distribution;
    } catch (error) {
        console.error("Error fetching country distribution:", error);
    }
}

const webShotBuzzAnalytics = async (req, res, next) => {
    try {
        const totalScreenshots = await WebshotbuzzScreenshots.countDocuments();
        const totalSources = await SourceModel.countDocuments();

        const totalUrls = await SourceModel.aggregate([
            { $project: { screenshot_urls: 1 } },
            { $unwind: "$screenshot_urls" },
            { $group: { _id: "$screenshot_urls" } },
            { $count: "totalUrls" }
        ]).then(result => (result.length > 0 ? result[0].totalUrls : 0));

        const totalCountries = await SourceModel.distinct("pub_country").then(countries => countries.length);

        const currentMonth = parseInt(req?.query?.month) || new Date().getMonth() + 1;
        const currentYear = parseInt(req?.query?.year) || new Date().getFullYear();

        const daysInMonth = dayjs(`${currentYear}-${currentMonth}-01`).daysInMonth();
        const allDays = Array.from({ length: daysInMonth }, (_, i) =>
            dayjs(`${currentYear}-${currentMonth}-${i + 1}`).format("YYYY-MM-DD")
        );

        const screenshotsPerDay = await WebshotbuzzScreenshots.aggregate([
            {
                $match: {
                    $expr: {
                        $and: [
                            { $eq: [{ $year: "$createdAt" }, currentYear] },
                            { $eq: [{ $month: "$createdAt" }, currentMonth] },
                        ],
                    },
                },
            },
            {
                $group: {
                    _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
                    screenshots: { $sum: 1 },
                },
            },
            {
                $sort: { _id: 1 },
            },
        ]);

        const screenshotsMap = Object.fromEntries(
            screenshotsPerDay.map((item) => [item._id, item.screenshots])
        );

        const finalResult = allDays.map((date) => ({
            date,
            screenshots: screenshotsMap[date] || 0,
        }));

        const capturedScreenshotsByCategory = await SourceModel.aggregate([
            {
                $unwind: { path: "$category", preserveNullAndEmptyArrays: true }
            },
            {
                $unwind: { path: "$screenshot_urls", preserveNullAndEmptyArrays: true }
            },
            {
                $lookup: {
                    from: "webshotbuzz_screenshots",
                    localField: "screenshot_urls",
                    foreignField: "original_url",
                    as: "screenshots_data"
                }
            },
            {
                $unwind: { path: "$screenshots_data", preserveNullAndEmptyArrays: true }
            },
            {
                $match: { "screenshots_data.success": true }
            },
            {
                $group: {
                    _id: "$category",
                    successful_screenshots: { $sum: 1 }
                }
            },
            {
                $sort: { successful_screenshots: -1 }
            },
            {
                $limit: 5
            }
        ]);

        const capturedScreenshotsByCountry = await PreComputedDataModel.findOne({ type: 'geographical_distribution' })
            .then(data => data ? data.data : []);

        const graphs = {
            screenshotsPerDay: finalResult,
            capturedScreenshotsByCategory,
            capturedScreenshotsByCountry
        };

        const numbers = {
            totalScreenshots,
            totalSources,
            totalUrls,
            totalCountries,
        };

        res.json({ numbers, graphs });


    } catch (error) {
        console.error("Error fetching analytics data:", error);
        res.status(500).json({ error: "Failed to fetch analytics data" });
    }
};

module.exports = {
    webShotBuzzAnalytics,
    getCountryDistribution
};