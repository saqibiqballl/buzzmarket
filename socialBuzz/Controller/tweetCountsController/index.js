const TweetCounts = require('../../Models/tweetCounts');



exports.getTweetCounts = async (req, res, next) => {
    try {
        const tweetCounts = await TweetCounts.find({});
        res.json(tweetCounts);
      } catch (error) {
        res.status(500).json({ message: error.message });
      }

}