const cron = require('node-cron');
const axios = require("axios");
const CronJobModel = require("../Models/CronJob");
const PreComputedDataModel = require("../Models/PreComputedData");
const { takeWebShotForCron } = require("../Controllers/Takeshot/index")
const { getCountryDistribution } = require("../Controllers/DashboardAnalytics");

async function captureCrons() {
    console.log("capture crons started")

    cron.schedule('0 0 * * *', async () => {
        try {
            const geoDistribution = await getCountryDistribution();

            await PreComputedDataModel.updateOne(
                { type: 'geographical_distribution' },
                { data: geoDistribution, updatedAt: new Date() },
                { upsert: true }
            );

            console.log('Pre-computed geographical distribution data successfully');
        } catch (error) {
            console.error('Error pre-computing geographical distribution:', error);
        }
    });

    try {
        const cronJobs = await CronJobModel.find();

        cronJobs.forEach(job => {
            cron.schedule(job.frequency.time, async () => {
                try {
                    const req = {
                        body: job.captureOptions,
                        headers: {
                            'api-key': process.env.API_AUTH_KEY
                        }
                    };

                    await takeWebShotForCron(req);

                    job.lastRun = new Date();
                    await job.save();

                    console.log(`Cron job '${job.name}' executed successfully.`);
                } catch (error) {
                    console.error(`Error executing cron job '${job.name}':`, error);
                }
            });
        });
    } catch (error) {
        console.error('Error fetching cron jobs:', error);
    }
}

module.exports = { captureCrons };

