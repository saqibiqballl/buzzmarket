const socialmediaposts = require("../../Models/post");
const PreComputedDataModel = require("../../Models/PreComputedData");
const { getGeographicalDistribution } = require("../mainDashboard");
const Sentiment = require('sentiment');
const cron = require('node-cron');
const sentiment = new Sentiment();

const updateSentimentForAllPosts = async () => {
    const posts = await socialmediaposts.find({});
    const bulkOps = posts.map((post) => {
        const sentimentScore = sentiment.analyze(post.content).score;
        return {
            updateOne: {
                filter: { _id: post._id },
                update: { $set: { sentiment: sentimentScore } },
            },
        };
    });

    await socialmediaposts.bulkWrite(bulkOps);
    console.log(`Updated ${bulkOps.length} posts`);
};


async function scheduleJobs() {
    console.log('Scheduling jobs...');
    
    cron.schedule('0 0 * * *', async () => {
        try {
            const geoDistribution = await getGeographicalDistribution();

            await PreComputedDataModel.updateOne(
                { type: 'geographical_distribution_main' },
                { data: geoDistribution, updatedAt: new Date() },
                { upsert: true }
            );

            console.log('Pre-computed geographical distribution Main data successfully');
        } catch (error) {
            console.error('Error pre-computing geographical distribution Main:', error);
        }
    });

    cron.schedule('0 0 * * *', async () => {
        await updateSentimentForAllPosts();
    });
}

module.exports = {
    scheduleJobs,
};