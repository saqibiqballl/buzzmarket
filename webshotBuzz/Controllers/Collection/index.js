const CollectionModel = require("../../Models/Collection/index.js");
const SourceModel = require("../../Models/Sources/index.js");
const { AddFeatureToRole, RemoveFeatureFromRole } = require("../../../socialBuzz/Controller/helpers/permissionsHelper");
const mongoose = require('mongoose');
const { ObjectId } = require('mongodb');
const moduleId = "module_webshotBuzz"
const subModuleId = "submodule_webshotBuzz_collections"


const createCollection = async (req, res, next) => {
  const socketIO = req.app.get('io')
  try {
    const { name, description, sourceIds, rolesIds } = req.body;
    const MongoClient = mongoose.connection.client;
    const database = MongoClient.db('marketradar');
    const rolesCollection = database.collection("roles");

    const newCollection = {
      name,
      description,
      sources: sourceIds,
    };

    const addedCollection = await CollectionModel.create(newCollection);
    console.log('Feature ID to add:', addedCollection);
    const featureId = addedCollection._id.toString();
    console.log('Feature ID to add:', featureId);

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
    const { name, description, sourceIds, rolesIds } = req.body;

    const MongoClient = mongoose.connection.client;
    const database = MongoClient.db('marketradar');
    const rolesCollection = database.collection("roles");

    const updatedCollection = await CollectionModel.findByIdAndUpdate(
      Cid,
      { name, description, sources: sourceIds },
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
      $match: {
        $and: [
          {
            $or: [
              {
                name: {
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
          sourceCount: { $size: "$sources" },
        },
      },
      {
        $sort: {
          createdAt: 1,
        },
      },
    ]);

    const sourceIds = collectionWithSourceCount.flatMap((collection) =>
      collection.sources.map((source) => source._id)
    );

    const sourcesData = await SourceModel.find({
      _id: { $in: sourceIds },
    }).lean();


    const sourceMap = sourcesData.reduce((acc, source) => {
      acc[source._id] = source;
      return acc;
    }, {});

    const updatedCollectionWithSourceCount = collectionWithSourceCount.map(
      (collection) => {
        const updatedSources = collection.sources.map((source) => ({
          _id: sourceMap[source._id]?._id,
          screenshot_urls: sourceMap[source._id]?.screenshot_urls || [],
          screenshots: sourceMap[source._id]?.screenshots || [],

        }));

        return {
          ...collection,
          sources: updatedSources,
        };
      }
    );

    return res.status(200).json({
      message: "Collections Fetched Successfully",
      collections: updatedCollectionWithSourceCount,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: error.message });
  }
};


const getCollectionSources = async (req, res, next) => {
  try {
    const { pageSize, page, searchValue } = req.body;
    const skip = (page - 1) * pageSize;
    const collection_id = req.body.id;
    const collection = await CollectionModel.findById(collection_id);

    const source_ids = collection.sources;

    const matchConditions = {
      _id: { $in: source_ids }
    };

    if (searchValue) {
      matchConditions.$or = [
        { domain_name: { $regex: searchValue, $options: 'i' } },
        { website_type: { $regex: searchValue, $options: 'i' } }
      ];
    }

    const fetchSources = await SourceModel.aggregate([
      { $match: matchConditions },
      { $skip: skip },
      { $limit: pageSize }
    ]);

    const total = await SourceModel.aggregate([
      { $match: matchConditions },
      { $count: "total" }
    ]);

    return res.status(200).json({
      message: "Sources Successfully Fetched",
      source: fetchSources,
      total: total[0]?.total || 0,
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

    const sourceIds = collectionWithSourceCount.flatMap((collection) =>
      collection.sources.map((source) => source._id)
    );


    const sourcesData = await SourceModel.find({
      _id: { $in: sourceIds },
    }).lean();


    const sourceMap = sourcesData.reduce((acc, source) => {
      acc[source._id] = source;
      return acc;
    }, {});

    const updatedCollectionWithSourceCount = collectionWithSourceCount.map(
      (collection) => {
        const updatedSources = collection.sources.map((source) => ({
          _id: sourceMap[source._id]?._id,
          screenshot_urls: sourceMap[source._id]?.screenshot_urls || [],
          screenshots: sourceMap[source._id]?.screenshots || [],

        }));

        return {
          ...collection,
          sources: updatedSources,
        };
      }
    );

    const total = await CollectionModel.aggregate([match, { $count: "total" }]);

    return res.status(200).json({
      message: "Sources Successfully Fetched",
      collections: updatedCollectionWithSourceCount,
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
  getCollectionSources,
  getAdvancedCollections,
};
