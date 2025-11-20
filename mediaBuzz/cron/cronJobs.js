const { Client } = require('@elastic/elasticsearch');
const cron = require('node-cron');
const SourceModel = require("../Models/Sources");
const PreComputedDataModel = require("../Models/PreComputedData");
const { getGeographicalDistribution,  getCategoryArticleCounts } = require('../Controllers/DashboardAnalytics');
const CronJobModel = require("../Models/Cron_Job");

const client = new Client({
    node: process.env.ELASTICSEARCH_URL,
    log: 'trace'
});

// Track cron status with history
// status is one of ['initialized', 'running', 'completed', 'failed'],
async function updateCronStatus(jobName, status, error = null) {
    try {
        const now = new Date();
        await CronJobModel.findOneAndUpdate(
            { name: jobName },
            {
                $set: { status, lastRun: now, error: error?.message || null },
                $push: {
                    history: {
                        status,
                        timestamp: now,
                        error: error?.message || null
                    }
                }
            },
            { upsert: true }
        );
    } catch (err) {
        console.error(`Failed to update cron status for ${jobName}:`, err);
    }
}

async function updateTotalPostsAndTotalPostLastWeek() {
    console.log('Starting updateTotalPostsAndTotalPostLastWeek function')
    updateCronStatus('updateTotalPostsAndTotalPostLastWeek', 'initialized');

    try {
        const indexExists = await client.indices.exists({ index: "mediacloud_content" });
        if (!indexExists) {
            throw new Error("mediacloud_content index does not exist in Elasticsearch");
        }

        const scrollDuration = '1m';
        let scrollId = null;
        let totalDocs = 0;
        let processedCount = 0;
        let domainMap = new Map();
        const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        const esBatchSize = 500;
        const mongoBatchSize = 1000;
        let mongoBatchCount = 0;

        const countResponse = await client.count({
            index: "mediacloud_content"
        });

        totalDocs = countResponse.count;
        console.log(`Found ${totalDocs} total documents to process`);

        const initialResponse = await client.search({
            index: "mediacloud_content",
            scroll: scrollDuration,
            size: esBatchSize,
            body: {
                _source: ["domain_name", "fetch_xml", "pubDate"],
                query: {
                    match_all: {}
                }
            }
        });

        scrollId = initialResponse._scroll_id;
        let currentDocs = initialResponse.hits.hits.map(hit => hit._source);

        console.log(`Beginning to process in batches of ${esBatchSize}`);

        const tryGarbageCollection = () => {
            if (global.gc) {
                try {
                    global.gc();
                    console.log('Manual garbage collection executed');
                } catch (gcError) {
                    console.error('Error during manual garbage collection:', gcError);
                }
            }
        };
        while (currentDocs.length > 0) {
            updateCronStatus('updateTotalPostsAndTotalPostLastWeek', 'running');
            try {
                for (const doc of currentDocs) {
                    processedCount++;

                    if (processedCount % 10000 === 0) {
                        console.log(`Processed ${processedCount} of ${totalDocs} documents (${((processedCount / totalDocs) * 100).toFixed(2)}%)`);
                    }

                    const domain = doc.domain_name;
                    if (!domain && (typeof doc.fetch_xml !== 'string' || doc.fetch_xml.trim() === '')) continue;

                    if (!domainMap.has(domain)) {
                        domainMap.set(domain, {
                            domain_name: domain,
                            pub_date: doc.pubDate,
                            total_post: 0,
                            total_post_last_week: 0
                        });
                    }
                    const domainData = domainMap.get(domain);
                    if (domain && (typeof doc.fetch_xml === 'string' && doc.fetch_xml.trim() !== '')) {
                        domainData.total_post++;
                        if (doc.pubDate && new Date(doc.pubDate) >= oneWeekAgo) {
                            domainData.total_post_last_week++;
                        }
                        if (doc.pubDate) domainData.pub_date = doc.pubDate;
                    }

                    if (domainMap.size >= mongoBatchSize) {
                        await processDomainBatch(domainMap);
                        mongoBatchCount++;
                        console.log(`Completed MongoDB batch ${mongoBatchCount} (map size: ${domainMap.size})`);
                        domainMap.clear();
                        tryGarbageCollection();
                    }
                }
                const scrollResponse = await client.scroll({
                    scroll_id: scrollId,
                    scroll: scrollDuration
                });

                scrollId = scrollResponse._scroll_id;
                currentDocs = scrollResponse.hits.hits.map(hit => hit._source);

                if (processedCount % (esBatchSize * 10) === 0) {
                    tryGarbageCollection();
                }

            } catch (scrollError) {
                console.error('Error during scroll:', scrollError);
                if (scrollId) {
                    try {
                        await client.clearScroll({ scroll_id: scrollId });
                    } catch (clearError) {
                        console.error('Error clearing scroll:', clearError);
                    }
                }
                throw scrollError;
            }
        }

        if (domainMap.size > 0) {
            await processDomainBatch(domainMap);
            console.log(`Processed final batch with ${domainMap.size} domains`);
            domainMap.clear();
        }

        if (scrollId) {
            try {
                await client.clearScroll({ scroll_id: scrollId });
            } catch (clearError) {
                console.error('Error clearing scroll:', clearError);
            }
        }

        console.log(`Finished processing ${processedCount} documents.`);
        updateCronStatus('updateTotalPostsAndTotalPostLastWeek', 'completed');

        return {
            totalDocsProcessed: processedCount,
            status: 'completed'
        };
    } catch (error) {
        console.error('Error in importElasticsearchDocsToMongoDB:', error);
        updateCronStatus('updateTotalPostsAndTotalPostLastWeek', 'failed', error);
        throw error;
    }
}

async function processDomainBatch(domainMap) {
    const domainResults = Array.from(domainMap.values());

    if (domainResults.length === 0) return;

    const chunkSize = 500;
    const chunks = [];

    for (let i = 0; i < domainResults.length; i += chunkSize) {
        chunks.push(domainResults.slice(i, i + chunkSize));
    }

    let totalProcessed = 0;

    for (const chunk of chunks) {
        const bulkOps = chunk.map(domainData => {
            const updateDoc = {
                $set: {
                    total_post: domainData.total_post || 0,
                    total_post_last_week: domainData.total_post_last_week || 0
                }
            };

            return {
                updateOne: {
                    filter: { domain_name: domainData.domain_name },
                    update: updateDoc
                }
            };
        });

        try {
            await SourceModel.bulkWrite(bulkOps, { ordered: false });
            totalProcessed += chunk.length;
            console.log(`Bulk write chunk complete: ${totalProcessed}/${domainResults.length} documents`);
        } catch (error) {
            console.error('Error in bulk write:', error);
            if (error.writeErrors) {
                console.error(`Write errors: ${error.writeErrors.length} errors`);
                error.writeErrors.slice(0, 3).forEach((e, i) => {
                    console.error(`Error ${i + 1}:`, e.errmsg);
                });
                if (error.writeErrors.length > 3) {
                    console.error(`... and ${error.writeErrors.length - 3} more errors`);
                }
            }
            throw error;
        }
    }

    return { totalProcessed };
}

async function scheduleJobs() {

    cron.schedule('0 0 * * *', async () => {
        try {
            const geoDistribution = await getGeographicalDistribution();
            const categoryArticleCounts = await getCategoryArticleCounts();

            await PreComputedDataModel.updateOne(
                { type: 'geographical_distribution' },
                { data: geoDistribution, updatedAt: new Date() },
                { upsert: true }
            );

            await PreComputedDataModel.updateOne(
                { type: 'category_article_counts' },
                { data: categoryArticleCounts, updatedAt: new Date() },
                { upsert: true }
            );

            console.log('Pre-computed geographical distribution data successfully');
        } catch (error) {
            console.error('Error pre-computing geographical distribution:', error);
        }
    });

    const cronJobs = await CronJobModel.find({});

    const jobFunctions = {
        'updateTotalPostsAndTotalPostLastWeek': updateTotalPostsAndTotalPostLastWeek
    };

    

    cronJobs.forEach(job => {
        if (jobFunctions[job.name] && job?.schedule?.value) {
            cron.schedule(job?.schedule?.value, () => {
                jobFunctions[job.name]();
            });
            console.log(`Scheduled ${job.name} with schedule: ${job.schedule}`);
        }
    });

    CronJobModel.bulkWrite([
        {
            updateOne: {
                filter: { name: 'updateTotalPostsAndTotalPostLastWeek' },
                update: {
                    $setOnInsert: {
                        description: 'Update total posts and total post last week',
                        schedule: {
                            "label": "Every 12 Hours",
                            "value": "0 */12 * * *"
                        },
                        timezone: 'America/New_York',
                        status: 'initialized'
                    }
                },
                upsert: true
            }
        },
    ]).catch(console.error);

}

module.exports = {
    scheduleJobs
};
