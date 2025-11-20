const mongoose = require("mongoose");
const tweetCountsKeywords = require("../../Models/tweetCountsKeywords/index.js");

exports.getTweetCountsKeywords = async (req, res, next) => {
  try {
    const tweetCounts = await tweetCountsKeywords.find({});

    res.send(tweetCounts);
  } catch (error) {

    res.status(500).json({ message: error.message });
  }
};

exports.createTweetCountsKeywords = async (req, res, next) => {
  try {

    const { query} = req.body;
    // Create a new document using the schema

    const newData = new tweetCountsKeywords({
      query: query
    });
    // Save the document to the database
    await newData.save();
    res.send({ message: "Settings created successfully", data: newData });
  } catch (error) {
    console.error("Error creating settings:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};


exports.deleteTweetCountsKeywords = async (req, res, next) => {
  try {

    const { id} = req.body;
    // Create a new document using the schema

    const result = await tweetCountsKeywords.findOneAndDelete({
      _id: mongoose.Types.ObjectId(id)
    });
    // Save the document to the database
    res.send({ message: "Delete Query successfully", data: result });
  } catch (error) {
    console.error("Error creating settings:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
