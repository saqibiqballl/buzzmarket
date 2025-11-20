const { format } = require("path");
var asyncLib = require("async");
const SourceModel = require("../../Models/Sources");
const UniqueSourceModel = require("../../Models/UniqueSources");
const CollectionModel = require("../../Models/Collections");
const CategoriesModel = require('../../Models/Categories');


const { Client } = require("@elastic/elasticsearch");
const path = require("path");
const fs = require("fs");
const mongoose = require("mongoose");

// Initialize Elasticsearch client
const client = new Client({
  node: process.env.ELASTICSEARCH_URL,
  log: 'trace'
});

const getSources = async (req, res, next) => {
  try {
    const fetchSources = await SourceModel.find();
    return res
      .status(200)
      .json({ message: "Sources Successfully Fetched", source: fetchSources });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: error.message });
  }
};

const getOneSource = async (req, res, next) => {
  try {
    const fetchedSource = await SourceModel.findById(req.params.sid);
    return res
      .status(200)
      .json({ message: "Source Successfully Fetched", source: fetchedSource });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: error.message });
  }
};

const getUniqueSources = async (req, res, next) => {
  try {
    const fetchSources = await UniqueSourceModel.find();
    return res.status(200).json({
      message: "Sources Successfully Fetched",
      total: fetchSources.length,
      source: fetchSources,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: error.message });
  }
};


const getAdvancedSources = async (req, res, next) => {
  try {
    const {
      pageSize = 10,
      page = 1,
      searchValue = '',
      sortKey = 'total_feed',
      sortDirection = 'ascending'
    } = req.body;

    const skip = (page - 1) * pageSize;
    const sortOrder = sortDirection === 'ascending' ? 1 : -1;

    let mongoPipeline = [
      {
        $match: {
          $or: [
            { label: { $regex: searchValue, $options: "i" } },
            { domain_name: { $regex: searchValue, $options: "i" } },
          ],
        },
      },
      {
        $group: {
          _id: "$_id",
          label: { $first: "$label" },
          service: { $first: "$service" },
          domain_name: { $first: "$domain_name" },
          category: { $first: "$category" },
          sub_categories: { $first: "$sub_categories" },
          pub_country: { $first: "$pub_country" },
          pub_state: { $first: "$pub_state" },
          primary_language: { $first: "$primary_language" },
          media_type: { $first: "$media_type" },
          logo: { $first: "$logo" },
          urls: { $first: "$url" },
          total_feed: { $sum: { $size: "$url" } },
        },
      },
    ];

    if (sortKey === 'total_feed') {
      mongoPipeline.push({ $sort: { total_feed: sortOrder } });
      mongoPipeline.push({ $skip: skip });
      mongoPipeline.push({ $limit: pageSize });
    }

    const initialFetch = await SourceModel.aggregate(mongoPipeline);

    const sources_arr = initialFetch.map(item => item.domain_name);

    const body3 = {
      query: {
        bool: {
          filter: [
            { terms: { "domain_name.keyword": sources_arr } },
          ],
        },
      },
      aggs: {
        aggs_first: { terms: { field: "domain_name.keyword", size: sources_arr.length } },
      },
      size: 0,
    };

    const ret_posts = await client.search({
      index: "mediacloud_content",
      body: body3,
    });

    const posts_total = ret_posts.aggregations.aggs_first.buckets;
    const postsTotalMap = new Map();
    posts_total.forEach((item) => {
      postsTotalMap.set(item.key, item.doc_count);
    });

    const currTime = new Date();
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const body4 = {
      query: {
        bool: {
          filter: [
            { range: { pubDate: { format: "strict_date_optional_time", gte: sevenDaysAgo, lte: currTime } } },
            { terms: { "domain_name.keyword": sources_arr } },
          ],
        },
      },
      aggs: {
        aggs_first: { terms: { field: "domain_name.keyword", size: sources_arr.length } },
      },
      size: 0,
    };

    const ret_week_posts = await client.search({
      index: "mediacloud_content",
      body: body4,
    });

    const post_week = ret_week_posts.aggregations.aggs_first.buckets;
    const postWeekMap = new Map();
    post_week.forEach((item) => {
      postWeekMap.set(item.key, item.doc_count);
    });

    let enrichedSources = initialFetch.map(item => {
      const domain_name = item.domain_name;
      return {
        ...item,
        total_post: postsTotalMap.get(domain_name) || 0,
        total_post_last_week: postWeekMap.get(domain_name) || 0,
      };
    });

    if (sortKey === 'total_post' || sortKey === 'total_post_last_week') {
      enrichedSources = enrichedSources.sort((a, b) => {
        if (sortOrder === 1) {
          return (a[sortKey] || 0) - (b[sortKey] || 0);
        } else {
          return (b[sortKey] || 0) - (a[sortKey] || 0);
        }
      });
      enrichedSources = enrichedSources.slice(skip, skip + pageSize);
    }

    if (sortKey === 'total_feed') {
      // nothing to do, already paginated
    } else {
      if (sortKey !== 'total_post' && sortKey !== 'total_post_last_week') {
        enrichedSources = enrichedSources.slice(skip, skip + pageSize);
      }
    }

    const total = await SourceModel.countDocuments({
      $or: [
        { label: { $regex: searchValue, $options: "i" } },
        { domain_name: { $regex: searchValue, $options: "i" } },
      ],
    });

    return res.status(200).json({
      message: "Sources Successfully Fetched",
      source: enrichedSources,
      total,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: error.message });
  }
};

const getCSVData = async (req, res, next) => {
  try {
    const { searchValue } = req.body;

    const group = {
      $group: {
        _id: "$_id",
        label: { $first: "$label" },
        service: { $first: "$service" },
        domain_name: { $first: "$domain_name" },
        category: { $first: "$category" },
        sub_categories: { $first: "$sub_categories" },
        pub_country: { $first: "$pub_country" },
        pub_state: { $first: "$pub_state" },
        primary_language: { $first: "$primary_language" },
        media_type: { $first: "$media_type" },
        logo: { $first: "$logo" },
        urls: { $first: "$url" },
        total_feed: { $sum: { $size: "$url" } },
        total_post: { $first: "$total_post" },
        total_post_last_week: { $first: "$total_post_last_week" }
      }
    };

    const match = {
      $match: {
        $or: [
          { label: { $regex: searchValue, $options: "i" } },
          { domain_name: { $regex: searchValue, $options: "i" } }
        ]
      }
    };

    const fetchSources = await SourceModel.aggregate([
      group,
      match,
      {
        $sort: {
          domain_name: 1,
        },
      },
    ]);

    return res.status(200).json({
      message: "Sources Successfully Fetched",
      source: fetchSources,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: error.message });
  }
};

const updateSource = async (req, res, next) => {
  try {
    const file = req.file;
    const { source_id, label, domain, urls, category, subcategory, primary_language, country, state, media_type } =
      req.body;


    if (file) {
      const time = new Date().getTime();
      const extension = path.extname(req.file.originalname).toLowerCase();
      const fileName = `${file.destination}${time}${extension}`;
      const tempPath = req.file.path;

      const logo = `uploads/${time}${extension}`;
      // console.log(fileName);
      fs.rename(tempPath, fileName, async (err) => {
        if (err) return handleError(err, res);

        const updateDoc = {
          $set: {
            label: label,
            domain_name: domain,
            category: category,
            sub_categories: subcategory,
            primary_language: primary_language,
            pub_country: country,
            pub_state: state,
            media_type: media_type,
            logo: logo,
            url: urls,
          },
        };
        await SourceModel.updateOne({ _id: source_id }, updateDoc);
        return res.status(200).json({
          message: "Update Source Successfully with logo!",
        });
      });
    } else {
      const updateDoc = {
        $set: {
          label: label,
          domain_name: domain,
          category: category,
          sub_categories: subcategory,
          primary_language: primary_language,
          pub_country: country,
          pub_state: state,
          media_type: media_type,
          url: urls,
        },
      };
      await SourceModel.updateOne({ _id: source_id }, updateDoc);
      return res.status(200).json({
        message: "Update Source Successfully!",
      });
    }
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: error.message });
  }
};

const deleteSources = async (req, res, next) => {
  try {
    const { sids } = req.body;

    if (!sids || !Array.isArray(sids) || sids.length === 0 || sids.some(id => id == null)) {
      return res.status(400).json({ message: "An source IDs is required" });
    }

    const sources = await SourceModel.find({ _id: { $in: sids } });

    if (sources.length !== sids.length) {
      const foundIds = sources.map(source => source._id);
      const missingIds = sids.filter(sid => !foundIds.includes(sid));
      return res.status(404).json({ message: `Source(s) not found for IDs: ${missingIds.join(', ')}` });
    }

    await SourceModel.deleteMany({ _id: { $in: sids } });

    await CollectionModel.updateMany(
      {},
      { $pull: { sources: { source_id: { $in: sids } } } }
    );


    return res.status(200).json({
      message: "Sources deleted successfully!",
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: error.message });
  }
};

const updateSourceFeed = async (req, res, next) => {
  try {
    const { _id, post_url } = req.body;

    const updateDoc = {
      $push: {
        url: post_url,
      },
    };

    await SourceModel.updateOne({ _id: _id }, updateDoc);
    return res.status(200).json({
      message: "Update Source Feed Successfully!",
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: error.message });
  }
};

const deleteSourceFeed = async (req, res, next) => {
  try {
    const { sid } = req.params;

    const updateDoc = {
      $pull: {
        url: req.body.post_url,
      },
    };

    await SourceModel.updateOne({ _id: sid }, updateDoc);
    return res.status(200).json({
      message: "Source Feed Url Deleted Successfully!",
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: error.message });
  }
};

// const deleteSourceFeed = async (req, res, next) => {
//   try {
//     const { sid } = req.params;

//     await SourceModel.deleteOne({ _id: sid });
//     return res.status(200).json({
//       message: "Source Feed Url Deleted Successfully!",
//     });

//   } catch (error) {
//     console.error(error);
//     return res.status(500).json({ message: error.message });
//   }
// };

// const getDetails = async (req, res, next) => {
//   const source_id = req.body.id;

//   if (!source_id || source_id === 'null') {
//     return res.status(400).json({ message: "Source id is required" });
//   }

//   const source = await SourceModel.findOne({
//     sources_id: source_id,
//   });

//   let storyPerWeek = 0;

//   //   calculate story per week
//   const currTime = new Date();
//   const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
//   const body1 = {
//     query: {
//       bool: {
//         filter: [
//           {
//             range: {
//               pubDate: {
//                 format: "strict_date_optional_time",
//                 gte: sevenDaysAgo,
//                 lte: currTime,
//               },
//             },
//           },
//           { terms: { "domain_name.keyword": [source.domain_name] } },
//         ],
//       },
//     },
//     aggs: {
//       aggs_first: {
//         terms: {
//           field: "domain_name.keyword",
//         },
//       },
//     },
//   };

//   const ret_week_posts = await client.search({
//     index: "mediacloud_content",
//     body: body1,
//   });

//   const post_week = ret_week_posts.aggregations.aggs_first.buckets;
//   storyPerWeek = post_week.length > 0 ? post_week[0].doc_count : 0;

//   const body6 = {
//     query: {
//       bool: {
//         filter: [
//           {
//             range: {
//               pubDate: {
//                 format: "strict_date_optional_time",
//                 gte: sevenDaysAgo,
//                 lte: currTime,
//               },
//             },
//           },
//           { terms: { "fetch_xml.keyword": [source.url] } },
//         ],
//       },
//     },
//     aggs: {
//       aggs_first: {
//         terms: {
//           field: "fetch_xml.keyword",
//         },
//       },
//     },
//   };
//   const url_week_posts = await client.search({
//     index: "mediacloud_content",
//     body: body6,
//   });

//   const post_week_url = url_week_posts.aggregations.aggs_first.buckets;


//   const body2 = {
//     query: {
//       bool: {
//         filter: [
//           {
//             range: {
//               pubDate: {
//                 format: "strict_date_optional_time",
//               }
//             }
//           },
//           { terms: { "fetch_xml.keyword": [source.url] } },
//         ],
//       },
//     },
//     aggs: {
//       aggs_first: { terms: { field: "fetch_xml.keyword" } },
//     },
//   };

//   const ret_posts_url = await client.search({
//     index: "mediacloud_content",
//     body: body2,
//   });

//   const posts_total_url = ret_posts_url.aggregations.aggs_first.buckets;


//   const feeds = await SourceModel.find({
//     sources_id: source_id,
//   });


//   const resultFeeds = feeds.map((element) => {
//     const domain_name = element.url;
//     const pt = posts_total_url.find((item) => item.key === domain_name);
//     const pw = post_week_url.find((item) => item.key === domain_name);
//     return {
//       ...element._doc,
//       total_post: pt ? pt.doc_count : 0,
//       total_post_last_week: pw ? pw.doc_count : 0,
//     };
//   });

//   const body3 = {
//     query: {
//       bool: {
//         filter: [{ term: { "domain_name.keyword": source.domain_name } }],
//       },
//     },
//     sort: [{ pubDate: { order: "desc" } }],
//     size: 50,
//   };
//   const storiesResult = await client.search({
//     index: "mediacloud_content",
//     body: body3,
//   });

//   const storyList = [];
//   const hits = storiesResult.hits.hits;
//   for (let x = 0; x < hits.length; x++) {
//     storyList.push(hits[x]._source);
//   }

//   const collections = await CollectionModel.find({
//     sources: {
//       $elemMatch: {
//         source_id: source_id,
//       },
//     },
//   });

//   const collectionData = [];
//   for (let x = 0; x < collections.length; x++) {
//     const item = collections[x];
//     const { sources, ...item2 } = item._doc;
//     // console.log(item._doc);
//     item2.szSources = item.sources ? item.sources.length : 0;
//     collectionData.push(item2);
//   }

//   // content histogram

//   const body4 = {
//     size: 0,
//     query: {
//       bool: {
//         filter: [{ term: { "domain_name.keyword": source.domain_name } }],
//       },
//     },
//     aggs: {
//       latest_hits: {
//         date_histogram: {
//           field: "pubDate",
//           calendar_interval: "1d",
//           order: {
//             _key: "desc",
//           },
//           offset: 0,
//           format: "yyyy-MM-dd",
//           min_doc_count: 1,
//         },
//         aggs: {
//           sort_buckets: {
//             bucket_sort: {
//               sort: [{ _key: { order: "desc" } }],
//               size: 20,
//             },
//           },
//         },
//       },
//     },
//   };

//   const chartResult = await client.search({
//     index: "mediacloud_content",
//     body: body4,
//   });

//   return res.status(200).json({
//     source,
//     storyPerWeek,
//     feeds: resultFeeds,
//     storyList,
//     collectionData,
//     chartResult,
//   });
// };

const getDetails = async (req, res, next) => {
  try {
    const source_id = req.body.id;

    if (!source_id) {
      return res.status(400).json({ message: "Source ID is required." });
    }

    const source = await SourceModel.findOne({ _id: source_id });
    if (!source) {
      return res.status(404).json({ message: "Source not found." });
    }

    const feeds = await SourceModel.find({ _id: source_id });
    let storyPerWeek = 0;

    const currTime = new Date();
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const body1 = {
      query: {
        bool: {
          filter: [
            {
              range: {
                pubDate: {
                  format: "strict_date_optional_time",
                  gte: sevenDaysAgo,
                  lte: currTime,
                },
              },
            },
            { terms: { "domain_name.keyword": [source.domain_name] } },
          ],
        },
      },
      aggs: {
        aggs_first: {
          terms: {
            field: "domain_name.keyword",
          },
        },
      },
    };

    const ret_week_posts = await client.search({
      index: "mediacloud_content",
      body: body1,
    });

    const post_week = ret_week_posts.aggregations.aggs_first.buckets;
    storyPerWeek = post_week.length > 0 ? post_week[0].doc_count : 0;

    const body3 = {
      query: {
        bool: {
          filter: [{ term: { "domain_name.keyword": source.domain_name } }],
        },
      },
      sort: [{ pubDate: { order: "desc" } }],
      size: 50,
    };
    const storiesResult = await client.search({
      index: "mediacloud_content",
      body: body3,
    });

    const storyList = [];
    const hits = storiesResult.hits.hits;
    for (let x = 0; x < hits.length; x++) {
      storyList.push(hits[x]._source);
    }

    const collections = await CollectionModel.find({
      sources: {
        $elemMatch: {
          source_id: source_id,
        },
      },
    });

    const collectionData = [];
    for (let x = 0; x < collections.length; x++) {
      const item = collections[x];
      const { sources, ...item2 } = item._doc;
      item2.szSources = item.sources ? item.sources.length : 0;
      collectionData.push(item2);
    }

    return res.status(200).json({
      source,
      storyPerWeek,
      storyList,
      feeds,
      collections: collectionData,
    });
  } catch (error) {
    console.error("Error in getDetails:", error);
    return res.status(500).json({ message: error.message });
  }
};

const getPostChartData = async (req, res, next) => {
  try {
    const interval = req.body.interval;
    const source_id = req.body.id;
    const source = await SourceModel.findOne({
      _id: source_id,
    });

    const body3 = {
      size: 0,
      query: {
        bool: {
          filter: [{ term: { "domain_name.keyword": source.domain_name } }],
        },
      },
      aggs: {
        latest_hits: {
          date_histogram: {
            field: "pubDate",
            calendar_interval: interval, // Adjust the interval as needed (day, month, year, etc.)
            order: {
              _key: "desc",
            },
            offset: 0, // Start from the latest bucket
            format: "yyyy-MM-dd", // Format the date as needed
            min_doc_count: 1,
          },
          aggs: {
            sort_buckets: {
              bucket_sort: {
                sort: [{ _key: { order: "desc" } }],
                size: 20,
              },
            },
          },
        },
      },
    };

    const chartResult = await client.search({
      index: "mediacloud_content",
      body: body3,
    });

    return res.status(200).json({
      chartData: chartResult?.aggregations?.latest_hits.buckets,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: error.message });
  }
};

const getSourcesCategories = async (req, res, next) => {
  // const MongoClient = mongoose.connection.client;
  // const database = MongoClient.db('marketradar');
  // const categoriesCollection = database.collection("categories");
  const categories = await CategoriesModel.find({});
  try {

    return res.status(200).json({
      success: true,
      message: "Categories fetched successfully",
      categories
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

const getCoverageOverTime = async (req, res) => {
  try {
    const { id } = req.body;
    const sourceId = id

    if (!sourceId || sourceId === 'null') {
      return res.status(400).json({ message: "Source id is required" });
    }

    const source = await SourceModel.findOne({ _id: sourceId });
    if (!source) {
      return res.status(404).json({ message: "Source not found" });
    }

    const currentDate = new Date();
    const lastWeekStart = new Date(currentDate - 7 * 24 * 60 * 60 * 1000);
    const fourWeeksAgo = new Date(currentDate - 28 * 24 * 60 * 60 * 1000);

    const weeklyPostsQuery = {
      size: 0,
      query: {
        bool: {
          must: [
            { term: { "domain_name.keyword": source.domain_name } },
            {
              range: {
                pubDate: {
                  gte: fourWeeksAgo.toISOString(),
                  lte: currentDate.toISOString()
                }
              }
            }
          ]
        }
      },
      aggs: {
        posts_over_time: {
          date_histogram: {
            field: "pubDate",
            calendar_interval: "week",
            format: "yyyy-MM-dd"
          }
        }
      }
    };

    const totalPostsQuery = {
      size: 0,
      query: {
        term: { "domain_name.keyword": source.domain_name }
      }
    };

    const [weeklyPostsResult, totalPostsResult] = await Promise.all([
      client.search({
        index: "mediacloud_content",
        body: weeklyPostsQuery
      }),
      client.search({
        index: "mediacloud_content",
        body: totalPostsQuery
      })
    ]);

    const weeklyBuckets = weeklyPostsResult.aggregations.posts_over_time.buckets;
    const lineData = {
      labels: weeklyBuckets.map(bucket => {
        const date = new Date(bucket.key);
        return `Week ${Math.ceil((currentDate - date) / (7 * 24 * 60 * 60 * 1000))}`;
      }).reverse(),
      datasets: [{
        label: 'Total Posts',
        data: weeklyBuckets.map(bucket => bucket.doc_count).reverse(),
        borderColor: 'rgba(75, 192, 192, 1)',
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
        fill: true,
        pointBackgroundColor: 'rgba(255, 99, 132, 1)',
        borderWidth: 2,
      }]
    };

    const lastWeekPosts = weeklyBuckets[weeklyBuckets.length - 1]?.doc_count || 0;
    const totalPosts = totalPostsResult.hits.total.value;
    const remainingPosts = totalPosts - lastWeekPosts;

    const pieData = {
      labels: ['Last Week Posts', 'Remaining Posts'],
      datasets: [{
        data: [lastWeekPosts, remainingPosts],
        backgroundColor: ['rgba(255, 99, 132, 0.2)', 'rgba(54, 162, 235, 0.2)'],
        borderColor: ['rgba(255, 99, 132, 1)', 'rgba(54, 162, 235, 1)'],
        borderWidth: 1,
      }]
    };

    const totalFeeds = await SourceModel.findById({ _id: sourceId });

    const barData = {
      labels: ['Total Feeds', 'Total Posts'],
      datasets: [{
        label: 'Comparison',
        data: [totalFeeds?.url?.length ?? 0, totalPosts],
        backgroundColor: ['rgba(255, 206, 86, 0.2)', 'rgba(75, 192, 192, 0.2)'],
        borderColor: ['rgba(255, 206, 86, 1)', 'rgba(75, 192, 192, 1)'],
        borderWidth: 1,
      }]
    };

    return res.status(200).json({
      success: true,
      data: {
        lineData,
        pieData,
        barData,
        summary: {
          totalPosts,
          lastWeekPosts,
          totalFeeds
        }
      }
    });

  } catch (error) {
    console.error('Coverage Over Time Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


module.exports = {
  getSources,
  getOneSource,
  getUniqueSources,
  getAdvancedSources,
  updateSource,
  updateSourceFeed,
  deleteSourceFeed,
  getCoverageOverTime,
  deleteSources,
  getCSVData,
  getDetails,
  getPostChartData,
  getSourcesCategories,
};
