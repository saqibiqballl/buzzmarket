// include env variables
require('dotenv').config();
const { Client } = require('@elastic/elasticsearch');
const mongoose = require('mongoose');
const SourceModel = require("../Models/Sources");
const elasticsearchUrl = process.env.ELASTICSEARCH_URL;
if (!elasticsearchUrl) {
    throw new Error('ELASTICSEARCH_URL environment variable is not set');
}
const uri = process.env.DATABASE_URL || process.env.LOCAL_DATABASE_URL;
mongoose.connect(uri)
    .then(() => {
        console.log('Connected to MongoDB')
    })
    .catch((err) => console.log('Error connecting to MongoDB:', err));

const client = new Client({
    node: elasticsearchUrl,
    log: 'trace'
});

// important: this will run only once on cleaned collection named fetch_xml_test
async function importElasticsearchDocsToMongoDB() {
    console.log('Starting importElasticsearchDocsToMongoDB function')

    const mergeArrays = (existing = [], newItems = []) => {
        const existingArray = Array.isArray(existing) ? existing : existing ? [existing] : [];
        const newArray = Array.isArray(newItems) ? newItems : newItems ? [newItems] : [];
        return [...new Set([...existingArray, ...newArray])];
    };

    try {
        // First, let's check if the index exists
        const indexExists = await client.indices.exists({ index: "mediacloud_content" });
        if (!indexExists) {
            throw new Error("mediacloud_content index does not exist in Elasticsearch");
        }

        // Initialize variables for scrolling
        const scrollDuration = '1m'; // Shorter scroll time to reduce memory pressure
        let scrollId = null;
        let totalDocs = 0;
        let processedCount = 0;
        let domainMap = new Map();
        const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        const esBatchSize = 500; // Reduced batch size from Elasticsearch
        const mongoBatchSize = 1000; // Smaller MongoDB batch size to process more frequently
        let mongoBatchCount = 0;

        // Get the total count without fetching documents
        const countResponse = await client.count({
            index: "mediacloud_content"
        });

        totalDocs = countResponse.count;
        console.log(`Found ${totalDocs} total documents to process`);

        // Initial search request to start scrolling
        const initialResponse = await client.search({
            index: "mediacloud_content",
            scroll: scrollDuration,
            size: esBatchSize,
            body: {
                _source: ["domain_name", "title", "category", "pub_country", "pub_state",
                    "media_type", "fetch_xml", "latest_posts_pages", "pubDate", "keywords"],
                query: {
                    match_all: {} // Explicitly match all documents
                }
            }
        });

        scrollId = initialResponse._scroll_id;
        let currentDocs = initialResponse.hits.hits.map(hit => hit._source);

        console.log(`Beginning to process in batches of ${esBatchSize}`);

        // Memory optimization: periodically force garbage collection if using --expose-gc flag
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

        // Continue scrolling until no more documents
        while (currentDocs.length > 0) {
            try {
                // Process the current batch of documents
                for (const doc of currentDocs) {
                    processedCount++;

                    if (processedCount % 10000 === 0) {
                        console.log(`Processed ${processedCount} of ${totalDocs} documents (${((processedCount / totalDocs) * 100).toFixed(2)}%)`);
                    }

                    const domain = doc.domain_name;
                    if (!domain && (typeof doc.fetch_xml !== 'string' || doc.fetch_xml.trim() === '')) continue;

                    const ensureArray = (value) => Array.isArray(value) ? value : value ? [value] : [];

                    // Initialize or update domain in map
                    if (!domainMap.has(domain)) {
                        domainMap.set(domain, {
                            domain_name: domain,
                            label: doc.title,
                            category: ensureArray(doc.category),
                            sub_categories: ensureArray(doc.subcategories),
                            pub_country: ensureArray(doc.pub_country),
                            pub_state: ensureArray(doc.pub_state),
                            media_type: ensureArray(doc.media_type),
                            url: ensureArray(doc.fetch_xml),
                            latest_posts_pages: ensureArray(doc.latest_posts_pages),
                            pub_date: doc.pubDate,
                            // keywords: ensureArray(doc.keywords),
                            total_post: 1,
                            total_post_last_week: (doc.pubDate && new Date(doc.pubDate) >= oneWeekAgo) ? 1 : 0
                        });
                    } else {
                        const domainData = domainMap.get(domain);
                        if (doc.title) domainData.label = doc.title;
                        if (doc.pub_country) domainData.pub_country = doc.pub_country;
                        if (doc.pubDate) domainData.pub_date = doc.pubDate;

                        domainData.category = mergeArrays(domainData.category, ensureArray(doc.category));
                        domainData.sub_categories = mergeArrays(domainData.sub_categories, ensureArray(doc.subcategories));
                        domainData.pub_state = mergeArrays(domainData.pub_state, ensureArray(doc.pub_state));
                        domainData.media_type = mergeArrays(domainData.media_type, ensureArray(doc.media_type));
                        // domainData.keywords = mergeArrays(domainData.keywords, ensureArray(doc.keywords));

                        if (doc.fetch_xml) {
                            domainData.url = mergeArrays(domainData.url, [doc.fetch_xml]);
                        }
                        if (doc.latest_posts_pages) {
                            domainData.latest_posts_pages = mergeArrays(domainData.latest_posts_pages, [doc.latest_posts_pages]);
                        }

                        domainData.total_post++;
                        if (doc.pubDate && new Date(doc.pubDate) >= oneWeekAgo) {
                            domainData.total_post_last_week++;
                        }
                    }

                    // Write to MongoDB more frequently to prevent memory buildup
                    if (domainMap.size >= mongoBatchSize) {
                        await processDomainBatch(domainMap);
                        mongoBatchCount++;
                        console.log(`Completed MongoDB batch ${mongoBatchCount} (map size: ${domainMap.size})`);
                        domainMap.clear();

                        // Try garbage collection after each MongoDB batch
                        tryGarbageCollection();
                    }
                }

                // Get the next batch of documents
                const scrollResponse = await client.scroll({
                    scroll_id: scrollId,
                    scroll: scrollDuration
                });

                scrollId = scrollResponse._scroll_id;
                currentDocs = scrollResponse.hits.hits.map(hit => hit._source);

                // Try garbage collection periodically between scroll requests
                if (processedCount % (esBatchSize * 10) === 0) {
                    tryGarbageCollection();
                }

            } catch (scrollError) {
                console.error('Error during scroll:', scrollError);
                // Attempt to clear the scroll context if it exists
                if (scrollId) {
                    try {
                        await client.clearScroll({ scroll_id: scrollId });
                    } catch (clearError) {
                        console.error('Error clearing scroll:', clearError);
                    }
                }
                throw scrollError; // Re-throw after cleanup
            }
        }

        // Process any remaining domains in the map
        if (domainMap.size > 0) {
            await processDomainBatch(domainMap);
            console.log(`Processed final batch with ${domainMap.size} domains`);
            domainMap.clear();
        }

        // Clear the scroll when done
        if (scrollId) {
            try {
                await client.clearScroll({ scroll_id: scrollId });
            } catch (clearError) {
                console.error('Error clearing scroll:', clearError);
            }
        }

        console.log(`Finished processing ${processedCount} documents.`);

        return {
            totalDocsProcessed: processedCount,
            status: 'completed'
        };
    } catch (error) {
        console.error('Error in importElasticsearchDocsToMongoDB:', error);
        throw error;
    }
}

async function processDomainBatch(domainMap) {
    const domainResults = Array.from(domainMap.values());

    if (domainResults.length === 0) return;

    // Process in smaller chunks to reduce memory pressure
    const chunkSize = 500;
    const chunks = [];

    for (let i = 0; i < domainResults.length; i += chunkSize) {
        chunks.push(domainResults.slice(i, i + chunkSize));
    }

    let totalProcessed = 0;

    for (const chunk of chunks) {
        const bulkOps = chunk.map(domainData => {
            const updateDoc = {
                $setOnInsert: {
                    domain_name: domainData.domain_name,
                    created_at: new Date()
                },
                $set: {
                    label: domainData.label,
                    pub_country: domainData.pub_country,
                    pub_date: domainData.pub_date,
                    last_updated: new Date()
                }
            };

            // Handle arrays with addToSet to avoid duplicates
            if (domainData.category && domainData.category.length > 0) {
                updateDoc.$addToSet = {
                    ...updateDoc.$addToSet,
                    category: { $each: domainData.category }
                };
            }

            if (domainData.sub_categories && domainData.sub_categories.length > 0) {
                updateDoc.$addToSet = {
                    ...updateDoc.$addToSet,
                    sub_categories: { $each: domainData.sub_categories }
                };
            }

            if (domainData.pub_state && domainData.pub_state.length > 0) {
                updateDoc.$addToSet = {
                    ...updateDoc.$addToSet,
                    pub_state: { $each: domainData.pub_state }
                };
            }

            if (domainData.media_type && domainData.media_type.length > 0) {
                updateDoc.$addToSet = {
                    ...updateDoc.$addToSet,
                    media_type: { $each: domainData.media_type }
                };
            }

            // if (domainData.keywords && domainData.keywords.length > 0) {
            //     updateDoc.$addToSet = {
            //         ...updateDoc.$addToSet,
            //         keywords: { $each: domainData.keywords }
            //     };
            // }

            // Only add these operations if they have values
            if (domainData.url && domainData.url.length > 0) {
                updateDoc.$addToSet = {
                    ...updateDoc.$addToSet,
                    url: { $each: domainData.url }
                };
            }

            if (domainData.latest_posts_pages && domainData.latest_posts_pages.length > 0) {
                updateDoc.$addToSet = {
                    ...updateDoc.$addToSet,
                    latest_posts_pages: { $each: domainData.latest_posts_pages }
                };
            }

            // Always include these operations
            updateDoc.$inc = {
                total_post: domainData.total_post || 0,
                total_post_last_week: domainData.total_post_last_week || 0
            };

            return {
                updateOne: {
                    filter: { domain_name: domainData.domain_name },
                    update: updateDoc,
                    upsert: true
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
                // Log only first few errors to avoid console flooding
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


importElasticsearchDocsToMongoDB().then(() => {
    console.log('importElasticsearchDocsToMongoDB completed successfully');
}).catch(error => {
    console.error('Error in importElasticsearchDocsToMongoDB:', error);
});
