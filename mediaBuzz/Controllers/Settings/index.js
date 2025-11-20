const mongoose = require("mongoose");
const MarketRadarSettings = require("../../Models/Settings")

const getMarketRadarSettings = async (req, res, next) => {
    const MongoClient = mongoose.connection.client;
    const database = MongoClient.db('marketradar');
    const collection = database.collection("settings");
    try {
        const Settings = await collection.find({}).toArray();

        return res.status(200).json({
            success: true,
            message: "Categories fetched successfully",
            radarSettings: Settings
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    getMarketRadarSettings
};