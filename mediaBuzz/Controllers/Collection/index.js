const CollectionModel = require("../../Models/Collections/index.js");
const SourceUpdationModal = require("../../Models/SourceUpdation");
const SourceModel = require("../../Models/Sources/index.js");
const { Client } = require("@elastic/elasticsearch");
const { AddFeatureToRole, RemoveFeatureFromRole } = require("../../../socialBuzz/Controller/helpers/permissionsHelper");
const mongoose = require('mongoose');
const { ObjectId } = require('mongodb');
const moduleId = "module_mediaCloud"
const subModuleId = "submodule_mediaCloud_advanceCollections"


// Initialize Elasticsearch client
const client = new Client({
  node: process.env.ELASTICSEARCH_URL,
});

// Create a new collection
const createCollection = async (req, res, next) => {
  const socketIO = req.app.get('io')
  try {
    const { name, description, sources, rolesIds } = req.body;

    const MongoClient = mongoose.connection.client;
    const database = MongoClient.db('marketradar');
    const rolesCollection = database.collection("roles");

    const newCollection = {
      name,
      description,
      sources,
    };

    const addedCollection = await CollectionModel.create(newCollection);
    const featureId = addedCollection._id.toString();

    await AddFeatureToRole(featureId, addedCollection, rolesIds, moduleId, subModuleId, isProject = true)

    const objectIds = rolesIds.map((id) => {
      if (!ObjectId.isValid(id)) {
        throw new Error(`Invalid ObjectId: ${id}`);
      }
      return new ObjectId(id);
    });

    const roles = await rolesCollection.find({ _id: { $in: objectIds } }).toArray();

    socketIO.emit('rolePermissionsUpdated', roles);

    return res.status(200).json({
      success: true,
      message: "Collection Created",
      collection: addedCollection,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Delete a collection
const deleteCollection = async (req, res, next) => {
  const socketIO = req.app.get('io')
  try {
    const { Cid } = req.params;
    const { rolesIds } = req.body;

    const MongoClient = mongoose.connection.client;
    const database = MongoClient.db('marketradar');
    const rolesCollection = database.collection("roles");

    const collection = await CollectionModel.findByIdAndDelete(Cid);
    if (!collection) {
      return res
        .status(404)
        .json({ success: false, message: "No such Collection Found" });
    }

    await RemoveFeatureFromRole(collection._id.toString(), rolesIds, moduleId, subModuleId)

    const objectIds = rolesIds.map((id) => {
      if (!ObjectId.isValid(id)) {
        throw new Error(`Invalid ObjectId: ${id}`);
      }
      return new ObjectId(id);
    });

    const roles = await rolesCollection.find({ _id: { $in: objectIds } }).toArray();

    socketIO.emit('rolePermissionsUpdated', roles);

    return res
      .status(200)
      .json({ success: true, message: "Collection Deleted" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Update a collection
const updateCollection = async (req, res, next) => {
  const socketIO = req.app.get('io')
  try {
    const { Cid } = req.params;
    const { name, description, sources, rolesIds } = req.body;
    const MongoClient = mongoose.connection.client;
    const database = MongoClient.db('marketradar');
    const rolesCollection = database.collection("roles");

    const updatedCollection = await CollectionModel.findByIdAndUpdate(
      Cid,
      { name, description, sources },
      { new: true }
    );
    const featureId = updatedCollection._id.toString();
    await AddFeatureToRole(featureId, updatedCollection, rolesIds, moduleId, subModuleId, isProject = true)

    const objectIds = rolesIds.map((id) => {
      if (!ObjectId.isValid(id)) {
        throw new Error(`Invalid ObjectId: ${id}`);
      }
      return new ObjectId(id);
    });

    const roles = await rolesCollection.find({ _id: { $in: objectIds } }).toArray();

    socketIO.emit('rolePermissionsUpdated', roles);

    return res.status(200).json({
      success: true,
      message: "Collection Updated",
      collection: updatedCollection,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Fetch all collections
const getCollections = async (req, res, next) => {
  try {
    const { searchKey } = req.body;
    const match = {
      $match:
      /**
       * query: The query in MQL.
       */
      {
        $and: [
          {
            $or: [
              {
                name: {
                  $regex: searchKey,
                  $options: "i",
                },
              },
              {
                description: {
                  $regex: searchKey,
                  $options: "i",
                },
              },
            ],
          },
        ],
      },
    };
    const collectionWithSourceCount = await CollectionModel.aggregate([
      match,
      {
        $project: {
          _id: 1,
          name: 1,
          description: 1,
          sources: 1,
          sourceCount: { $size: "$sources" }, // Calculate the length of the 'sources' array
        },
      },
    ]);

    return res.status(200).json({
      message: "Collections Fetched Successfully",
      collections: collectionWithSourceCount,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: error.message });
  }
};

const getOneCollection = async (req, res, next) => {
  try {
    const { Cid } = req.params;
    // Fetch the collection and populate the 'sources' field
    const collection = await CollectionModel.findById(Cid).populate("sources");

    if (!collection) {
      return res.status(404).json({ message: "Collection Not Found" });
    }

    // Extract domain names from collection sources
    const domainNames = collection.sources.map((source) => {
      let domain = source.domain_name;
      if (!domain.startsWith("www.")) {
        domain = "www." + domain;
      }
      return domain;
    });
    const matchedSources = await SourceUpdationModal.find({
      source: { $in: domainNames },
    });

    return res.status(200).json({
      success: true,
      message: "Collection Fetched Successfully",
      collection: collection,
      matchedSources: matchedSources,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

const getCollectionsWithSources = async (req, res, next) => {
  try {
    const collectionWithSources = await CollectionModel.find();

    return res.status(200).json({
      message: "Collections Fetched Successfully",
      collections: collectionWithSources,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: error.message });
  }
};

const getChartData = async (req, res, next) => {
  try {
    const interval = req.body.interval;
    const collection_id = req.body.id;
    const collection = await CollectionModel.findById(collection_id);

    const sources = collection.sources;
    const source_ids = sources.map(item => new mongoose.Types.ObjectId(item.source_id));

    const group = {
      $group:
      /**
       * _id: The id of the group.
       * fieldN: The first field name.
       */
      {
        _id: "$_id",
        domain_name: {
          $first: "$domain_name",
        },
      },
    };

    const match = {
      $match:
      /**
       * query: The query in MQL.
       */
      {
        _id: { $in: source_ids },
      },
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

    const domain_names = fetchSources.map((item) => item.domain_name);

    const body3 = {
      size: 0,
      query: {
        bool: {
          filter: [{ terms: { "domain_name.keyword": domain_names } }],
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

const getCollectionSources = async (req, res, next) => {

  try {
    const { pageSize, page, searchValue, sortField, sortOrder } = req.body;
    const skip = (page - 1) * pageSize;
    const collection_id = req.body.id;
    const collection = await CollectionModel.findById(collection_id);
    const c_sources = collection.sources;
    const source_ids = c_sources.map(item => new mongoose.Types.ObjectId(item.source_id));

    const sort = {};
    sort[sortField] = sortOrder === 'ascending' ? 1 : -1;

    const group = {
      $group:
      {
        _id: "$_id",
        label: {
          $first: "$label",
        },
        domain_name: {
          $first: "$domain_name",
        },
        logo: {
          $first: "$logo",
        },
        total_feed: { $sum: { $size: "$url" } },
        total_post: { $first: "$total_post" },
        total_post_last_week: { $first: "$total_post_last_week" },
      },
    };

    const matchConditions = { _id: { $in: source_ids } };

    matchConditions.$or = [
      { label: { $regex: searchValue, $options: "i" } },
      { domain_name: { $regex: searchValue, $options: "i" } }
    ];

    const match = { $match: matchConditions };

    const fetchSources = await SourceModel.aggregate([
      match,
      group,
      { $sort: sort },
      { $skip: skip },
      { $limit: pageSize },
    ]);

    const total = await SourceModel.aggregate([
      match,
      group,
      { $count: "total" },
    ]);

    return res.status(200).json({
      message: "Sources Successfully Fetched",
      source: fetchSources,
      total: total[0]?.total,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: error.message });
  }
};


// const getCollectionSources = async (req, res, next) => {
//   try {
//     const { pageSize, page, searchValue, from, to } = req.body;
//     const skip = (page - 1) * pageSize;
//     const collection_id = req.body.id;
//     const collection = await CollectionModel.findById(collection_id);

//     const c_sources = collection.sources;
//     const source_ids = c_sources.map((item) => parseInt(item.source_id));

//     const group = {
//       $group:
//       /**
//        * _id: The id of the group.
//        * fieldN: The first field name.
//        */
//       {
//         _id: "$sources_id",
//         label: {
//           $first: "$label",
//         },
//         domain_name: {
//           $first: "$domain_name",
//         },
//         service: {
//           $first: "$service",
//         },
//         pub_country: {
//           $first: "$pub_country",
//         },
//         pub_state: {
//           $first: "$pub_state",
//         },
//         media_type: {
//           $first: "$media_type",
//         },
//         logo: {
//           $first: "$logo",
//         },
//         sources_id: {
//           $first: "$sources_id",
//         },
//         total_feed: {
//           $sum: 1,
//         },
//       },
//     };

//     const match = {
//       $match:
//       /**
//        * query: The query in MQL.
//        */
//       {
//         $and: [
//           {
//             sources_id: { $in: source_ids },
//           },
//           {
//             $or: [
//               {
//                 label: {
//                   $regex: searchValue,
//                   $options: "i",
//                 },
//               },
//               // {
//               //   domain_name: {
//               //     $regex: searchValue,
//               //     $options: "i",
//               //   },
//               // },
//             ],
//           },
//         ],
//       },
//     };

//     const fetchSources = await SourceModel.aggregate([
//       group,
//       match,
//       {
//         $sort: {
//           domain_name: 1,
//         },
//       },
//       {
//         $skip: skip,
//       },
//       {
//         $limit: pageSize,
//       },
//     ]);

//     const total = await SourceModel.aggregate([
//       group,
//       match,
//       { $count: "total" },
//     ]);

//     const result = [];
//     const sources_arr = [];
//     const currTime = new Date();
//     const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
//     for (let x = 0; x < fetchSources.length; x++) {
//       const item = fetchSources[x];
//       const sources = item.domain_name;
//       // fetch count posts and last week posts
//       sources_arr.push(sources);
//       result.push(item);
//     }

//     const body3 = {
//       // "query": { "terms": { "domain_name.keyword": sources_arr } },
//       query: {
//         bool: {
//           filter: [
//             {
//               range: {
//                 pubDate: {
//                   format: "strict_date_optional_time",
//                   gte: from,
//                   lte: to,
//                 },
//               },
//             },
//             { terms: { "domain_name.keyword": sources_arr } },
//           ],
//         },
//       },
//       aggs: {
//         aggs_first: {
//           terms: {
//             field: "domain_name.keyword",
//           },
//         },
//       },
//     };

//     const ret_posts = await client.search({
//       index: "mediacloud_content",
//       body: body3,
//     });

//     const posts_total = ret_posts.aggregations.aggs_first.buckets;

//     const body4 = {
//       query: {
//         bool: {
//           filter: [
//             {
//               range: {
//                 pubDate: {
//                   format: "strict_date_optional_time",
//                   gte: sevenDaysAgo,
//                   lte: currTime,
//                 },
//               },
//             },
//             { terms: { "domain_name.keyword": sources_arr } },
//           ],
//         },
//       },
//       aggs: {
//         aggs_first: {
//           terms: {
//             field: "domain_name.keyword",
//           },
//         },
//       },
//     };

//     const ret_week_posts = await client.search({
//       index: "mediacloud_content",
//       body: body4,
//     });

//     const post_week = ret_week_posts.aggregations.aggs_first.buckets;

//     result.forEach((element) => {
//       const domain_name = element.domain_name;
//       let pt = posts_total.find((item) => item.key == domain_name);
//       if (pt != undefined) {
//         element["total_post"] = pt.doc_count;
//       } else {
//         element["total_post"] = 0;
//       }

//       let pw = post_week.find((item) => item.key == domain_name);
//       if (pw != undefined) {
//         element["total_post_last_week"] = pw.doc_count;
//       } else {
//         element["total_post_last_week"] = 0;
//       }
//     });

//     return res.status(200).json({
//       message: "Sources Successfully Fetched",
//       source: fetchSources,
//       total: total[0]?.total,
//     });
//   } catch (error) {
//     console.error(error);
//     return res.status(500).json({ message: error.message });
//   }
// };

const getCSVData = async (req, res, next) => {
  try {
    const { searchValue, from, to, collection_id } = req.body;
    const collection = await CollectionModel.findById(collection_id);

    const c_sources = collection.sources;
    const source_ids = c_sources.map(item => new mongoose.Types.ObjectId(item.source_id));

    const group = {
      $group:
      {
        _id: "$_id",
        label: {
          $first: "$label",
        },
        domain_name: {
          $first: "$domain_name",
        },
        service: {
          $first: "$service",
        },
        pub_country: {
          $first: "$pub_country",
        },
        pub_state: {
          $first: "$pub_state",
        },
        media_type: {
          $first: "$media_type",
        },
        logo: {
          $first: "$logo",
        },
        total_feed: {
          $sum: 1,
        },
      },
    };

    const match = {
      $match: {
        $and: [
          {
            _id: { $in: source_ids },
          },
        ],
      },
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

    const ret_total = await SourceModel.aggregate([
      group,
      match,
      { $count: "total" },
    ]);

    const szTotalSource = ret_total[0].total;

    const result = [];
    const sources_arr = [];
    const currTime = new Date();
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    for (let x = 0; x < fetchSources.length; x++) {
      const item = fetchSources[x];
      const sources = item.domain_name;
      // fetch count posts and last week posts
      sources_arr.push(sources);
      result.push(item);
    }

    const body3 = {
      query: {
        bool: {
          filter: [
            {
              range: {
                pubDate: {
                  format: "strict_date_optional_time",
                  gte: from,
                  lte: to,
                },
              },
            },
            { terms: { "domain_name.keyword": sources_arr } },
          ],
        },
      },
      aggs: {
        aggs_first: {
          terms: {
            field: "domain_name.keyword",
            size: szTotalSource,
          },
        },
      },
    };

    const ret_posts = await client.search({
      index: "mediacloud_content",
      body: body3,
    });

    const posts_total = ret_posts.aggregations.aggs_first.buckets;

    const body4 = {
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
            { terms: { "domain_name.keyword": sources_arr } },
          ],
        },
      },
      aggs: {
        aggs_first: {
          terms: {
            field: "domain_name.keyword",
            size: szTotalSource,
          },
        },
      },
    };

    const ret_week_posts = await client.search({
      index: "mediacloud_content",
      body: body4,
    });

    const post_week = ret_week_posts.aggregations.aggs_first.buckets;

    result.forEach((element) => {
      const domain_name = element.domain_name;
      let pt = posts_total.find((item) => item.key == domain_name);
      if (pt != undefined) {
        element["total_post"] = pt.doc_count;
      } else {
        element["total_post"] = 0;
      }

      let pw = post_week.find((item) => item.key == domain_name);
      if (pw != undefined) {
        element["total_post_last_week"] = pw.doc_count;
      } else {
        element["total_post_last_week"] = 0;
      }
    });

    return res.status(200).json({
      message: "Sources Successfully Fetched",
      source: result,
      ret_posts,
      ret_week_posts,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: error.message });
  }
};

const getAdvancedCollections = async (req, res, next) => {
  try {
    const { pageSize, page, searchValue, from, to } = req.body;
    const skip = (page - 1) * pageSize;

    const match = {
      $match:
      /**
       * query: The query in MQL.
       */
      {
        $and: [
          {
            $or: [
              {
                name: {
                  $regex: searchValue,
                  $options: "i",
                },
              },
              // {
              //   description: {
              //     $regex: searchValue,
              //     $options: "i",
              //   },
              // },
            ],
          },
        ],
      },
    };

    const fetchCollectionWithSources = await CollectionModel.aggregate([
      match,
      {
        $project: {
          _id: 1,
          name: 1,
          description: 1,
          sources: 1,
          sourceCount: { $size: "$sources" }, // Calculate the length of the 'sources' array
        },
      },
      {
        $sort: {
          createdAt: 1,
        },
      },
      {
        $skip: skip,
      },
      {
        $limit: pageSize,
      },
    ]);

    const domain_names = [];
    for (let x = 0; x < fetchCollectionWithSources.length; x++) {
      let __sources = fetchCollectionWithSources[x].sources;
      for (let y = 0; y < __sources.length; y++) {
        domain_names.push(__sources[y].domain_name);
      }
    }

    const body3 = {
      query: {
        bool: {
          filter: [{ terms: { "domain_name.keyword": domain_names } }],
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

    const ret_posts = await client.search({
      index: "mediacloud_content",
      body: body3,
    });

    const posts_total = ret_posts.aggregations.aggs_first.buckets;
    const currTime = new Date();
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const body4 = {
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
            { terms: { "domain_name.keyword": domain_names } },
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
      body: body4,
    });

    const post_week = ret_week_posts.aggregations.aggs_first.buckets;

    fetchCollectionWithSources.forEach((element) => {
      let _totalPost = 0;
      let _postWeek = 0;

      let _sources = element.sources;

      for (let x = 0; x < _sources.length; x++) {
        const sourceItem = _sources[x];
        const _tmpDomain = sourceItem.domain_name;
        let pt = posts_total.find((item) => item.key == _tmpDomain);
        if (pt != undefined) {
          _totalPost += pt.doc_count;
        }

        let pw = post_week.find((item) => item.key == _tmpDomain);
        if (pw != undefined) {
          _postWeek += pw.doc_count;
        }
      }
      element["total_post"] = _totalPost;
      element["week_post"] = _postWeek;
    });

    const total = await CollectionModel.aggregate([match, { $count: "total" }]);

    return res.status(200).json({
      message: "Sources Successfully Fetched",
      data: fetchCollectionWithSources,
      total: total[0]?.total,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createCollection,
  deleteCollection,
  updateCollection,
  getCollections,
  getOneCollection,
  getCollectionsWithSources,
  getChartData,
  getCollectionSources,
  getCSVData,
  getAdvancedCollections,
};
