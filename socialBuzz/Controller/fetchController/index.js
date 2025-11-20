const { validationResult } = require("express-validator");
const FetchSettingsModel = require("../../Models/fetchSettings/index");
const FetchHistoryModel = require("../../Models/fetchHistory/index");
const downStreamCustom = require("../../Services/downStreamEdited/index.js");
const socialmediaposts = require("../../Models/post/index.js");
const {
  db: { name: dbName },
} = require("../../Util/config.js");
const mongoose = require("mongoose");
const { ObjectId } = require('mongodb');
const {
  initializeSettings
} = require("../../Services/downStream");
const { AddFeatureToRole, RemoveFeatureFromRole } = require("../helpers/permissionsHelper.js")
const moduleId = "module_socialRadar"
const subModuleId = "submodule_socialRadar_projects"

const addUserLocation = async (req, res, next) => {
  const MongoClient = mongoose.connection.client;
  const database = MongoClient.db(dbName);
  const postsCollection = database.collection("socialmediaposts");
  const usaStates = [
    "Alabama",
    "Alaska",
    "Arizona",
    "Arkansas",
    "California",
    "Colorado",
    "Connecticut",
    "Delaware",
    "Florida",
    "Georgia",
    "Hawaii",
    "Idaho",
    "Illinois",
    "Indiana",
    "Iowa",
    "Kansas",
    "Kentucky",
    "Louisiana",
    "Maine",
    "Maryland",
    "Massachusetts",
    "Michigan",
    "Minnesota",
    "Mississippi",
    "Missouri",
    "Montana",
    "Nebraska",
    "Nevada",
    "New Hampshire",
    "New Jersey",
    "New Mexico",
    "New York",
    "North Carolina",
    "North Dakota",
    "Ohio",
    "Oklahoma",
    "Oregon",
    "Pennsylvania",
    "Rhode Island",
    "South Carolina",
    "South Dakota",
    "Tennessee",
    "Texas",
    "Utah",
    "Vermont",
    "Virginia",
    "Washington",
    "West Virginia",
    "Wisconsin",
    "Wyoming",
  ];

  // Function to check if a location contains a USA state name
  function containsUSState(location) {
    const lowercaseLocation = location.toLowerCase();
    return usaStates.find((state) =>
      lowercaseLocation.includes(state.toLowerCase())
    );
  }

  // Function to filter posts based on whether their location contains a USA state name
  // async function filterPostsByUSState(dbCollection) {
  //   const cursor = await dbCollection.find({}).toArray(); // Convert cursor to array
  //   const filteredPosts = [];

  //   cursor.forEach(doc => {
  //       const location = doc.raw.user.location;
  //       if (location && containsUSState(location)) {
  //           filteredPosts.push(doc);
  //       }
  //   });

  //   return filteredPosts;
  // }
  // Function to update documents with matched USA state name
  async function updatePostsWithStateName(dbCollection) {
    const cursor = await dbCollection.find({}).toArray();
    const updatedPosts = [];

    for (const doc of cursor) {
      const location = doc.raw.user.location;
      if (location && containsUSState(location)) {
        const matchedState = containsUSState(location);
        if (matchedState) {
          // Update document with matched state name
          await dbCollection.updateOne(
            { _id: doc._id },
            { $set: { userlocation: matchedState } }
          );
          updatedPosts.push({ ...doc, userlocation: matchedState }); // Add updated post to array
        }
      }
    }
    return updatedPosts;
  }

  // Example usage
  // Assuming dbCollection is your MongoDB collection object
  updatePostsWithStateName(postsCollection)
    .then((updatedPosts) => {
      return { updatedPosts: updatedPosts };
    })
    .catch((error) => {
      return { error: error };
    });
};

const addLocationInSettings = async () => {
  const MongoClient = mongoose.connection.client;
  const database = MongoClient.db(dbName);
  try {
    const tweetsCollection = database.collection("socialmediaposts");
    const fetchSettingsCollection = database.collection("fetchsettings");

    const fetchSettings = await fetchSettingsCollection.find({}).toArray();

    const allTweetsWithLocation = [];

    for (const fetchSetting of fetchSettings) {
      const fetchSettingId = fetchSetting._id;

      const tweets = await tweetsCollection
        .find({
          fetchSettingId,
          userlocation: { $exists: true },
        })
        .toArray();

      const settingLocations = [...new Set(tweets.map((tweet) => tweet.userlocation))];

      allTweetsWithLocation.push(...settingLocations);

      await fetchSettingsCollection.updateOne(
        { _id: fetchSettingId },
        { $set: { locations: settingLocations } }
      );
    }

    return { tweetsLocation: [...new Set(allTweetsWithLocation)] };
  } catch (err) {
    return { error: err };
  }
};

function extractProjectTopicsAndKeywords(project) {
  const keywords = [...project.andKeywords, ...project.orKeywords].filter(
    keyword => !project.notKeywords.includes(keyword)
  );

  const projectKeywords = [...new Set(keywords.map(k => k.toLowerCase()))];

  const projectTopics = project.topics.map(topic => {
    const name = topic.name.toLowerCase();
    const subtopics = topic.subtopics.split(',').map(t => t.trim());
    return {
      [name]: subtopics,
    };
  });

  return {
    projectKeywords,
    projectTopics,
  };
}

exports.fetchData = async (req, res, next) => {
  const {fetchedPostsApi, projectId, start_time, end_time } = req.body;
  try {
    const project = await FetchSettingsModel.findOne({ _id: projectId });

    const settings = await initializeSettings(project, {
      start_time: start_time,
      end_time: end_time,
    });

    const { projectKeywords, projectTopics } = extractProjectTopicsAndKeywords(project);

    const result = await downStreamCustom(
      projectTopics,
      projectKeywords,
      settings.iterations,
      settings.query,
      req.query.retweet,
      start_time,
      end_time,
      projectId,
      fetchedPostsApi
    );
    

    if (result.posts) {
      console.log("Posts fetched successfully. Adding user location...");
      await addUserLocation();
      console.log("User location added. Updating settings...");
      await addLocationInSettings();

      try {
        // Get previous fetch counts
        const prevCounts = await FetchSettingsModel.findById(projectId);

        if (!prevCounts) {
          return res.status(404).json({
            error: "Project settings not found",
          });
        }

        // Update fetch counts
        const updatedCounts = await FetchSettingsModel.findOneAndUpdate(
          { _id: projectId },
          { $set: { fetchcounts: prevCounts.fetchcounts + settings.iterations } },
          { new: true }
        );

        // Add user info to result
        result.user = req.headers?.userid;
        result.fetchsettingid = projectId;

        // Save fetch history
        const saveHistory = new FetchHistoryModel(result);
        await saveHistory.save();
        console.log("Fetch history saved");

        // Send response
        res.status(200).json({
          data: "Posts fetched successfully",
          result: {
            ...result,
            user: req?.headers?.userid,
          },
        });
      } catch (err) {
        console.error("Error updating fetch counts:", err);
        res.status(500).json({
          error: "Error occurred while updating fetch counts",
        });
      }
    } else {
      res.status(404).json({
        error: "No posts found for the given criteria",
      });
    }
  } catch (e) {
    console.error("Error in fetchData API:", e);
    res.status(500).json({
      error: e,
    });
  }
};

exports.deleteFetchSetting = async (req, res, next) => {
  const socketIO = req.app.get('io')
  const settingId = req.params.settingId;
  const { rolesIds } = req.body || req.query;

  try {
    const MongoClient = mongoose.connection.client;
    const database = MongoClient.db('marketradar');
    const rolesCollection = database.collection("roles");
    // Use Mongoose to find and delete the post by ID
    const deletedSetting = await FetchSettingsModel.findByIdAndDelete(
      settingId
    );

    if (!deletedSetting) {
      return res.status(404).json({
        message: "Post not found.",
      });
    }

    await RemoveFeatureFromRole(deletedSetting._id.toString(), rolesIds, moduleId, subModuleId)

    const objectIds = rolesIds.map((id) => {
      if (!ObjectId.isValid(id)) {
        throw new Error(`Invalid ObjectId: ${id}`);
      }
      return new ObjectId(id);
    });

    const roles = await rolesCollection.find({ _id: { $in: objectIds } }).toArray();

    socketIO.emit('rolePermissionsUpdated', roles);
    res.json({
      message: `Post with ID ${settingId} has been deleted.`,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Internal server error.",
    });
  }
};

exports.newFetchSettings = async (req, res, next) => {
  const socketIO = req.app.get('io')
  try {
    const { name, andKeywords, orKeywords, notKeywords, topics, iterations, rolesIds } =
      req.body;
    const userId = req.headers.userid;

    const MongoClient = mongoose.connection.client;
    const database = MongoClient.db('marketradar');
    const rolesCollection = database.collection("roles");

    const isError = validationResult(req).formatWith((e) => e.msg);
    if (isError.isEmpty()) {
      const createdSettings = await new FetchSettingsModel({
        name,
        andKeywords,
        orKeywords,
        notKeywords,
        topics,
        iterations,
        user: userId,
      }).save();

      const featureId = createdSettings._id.toString();
      await AddFeatureToRole(featureId, createdSettings, rolesIds, moduleId, subModuleId, isProject = true)

      const objectIds = rolesIds.map((id) => {
        if (!ObjectId.isValid(id)) {
          throw new Error(`Invalid ObjectId: ${id}`);
        }
        return new ObjectId(id);
      });

      const roles = await rolesCollection.find({ _id: { $in: objectIds } }).toArray();

      socketIO.emit('rolePermissionsUpdated', roles);

      res.status(200).json({
        data: createdSettings,
        message: "Fetch settings created successfully",
      });
    } else {
      res.json({
        ...isError.mapped(),
        error: "Please filled Up all requirement",
      });
    }
  } catch (e) {
    next(e);
  }
};
exports.getFetchSettings = (req, res, next) => {
  const userId = req.user._id;
  const searchKey = req.body.searchKey;
  if (userId) {
    try {
      FetchSettingsModel.find({
        // user: `${userId}`,
        name: new RegExp(searchKey, 'i')
      }).exec((err, data) => {
        if (err) {
          res.status(400).json({
            error: err,
          });
        } else {
          res.status(200).json({
            selectData: data,
          });
        }
      });
    } catch (e) {
      next(e);
    }
  } else {
    res.status(400).json({
      error: "Not userid provided" + userId,
    });
  }
};
// Get fetchsettings by id
exports.getFetchSettingsById = (req, res, next) => {
  const id = req.body.id;

  if (id) {
    try {
      FetchSettingsModel.find({
        _id: `${id}`,
      }).exec((err, data) => {
        if (err) {
          res.status(400).json({
            error: err,
          });
        } else {
          res.status(200).json({
            selectData: data,
          });
        }
      });
    } catch (e) {
      next(e);
    }
  } else {
    res.status(400).json({
      error: "Not id provided" + userId,
    });
  }
};

exports.updateFetchSettings = async (req, res, next) => {
  const socketIO = req.app.get('io')
  try {
    const {
      _id,
      name,
      andKeywords,
      orKeywords,
      notKeywords,
      topics,
      iterations,
      rolesIds
    } = req.body;
    const userId = req.headers.userid;

    const MongoClient = mongoose.connection.client;
    const database = MongoClient.db('marketradar');
    const rolesCollection = database.collection("roles");

    const isError = validationResult(req).formatWith((e) => e.msg);
    if (isError.isEmpty()) {
      const updatedSettings = await FetchSettingsModel.findByIdAndUpdate(
        {
          _id: _id,
        },
        {
          $set: {
            name: name,
            andKeywords,
            orKeywords,
            notKeywords,
            topics: topics,
            iterations: iterations,
            user: userId,
          },
        },
        { new: true }
      );
      const featureId = updatedSettings._id.toString();

      await AddFeatureToRole(featureId, updatedSettings, rolesIds, moduleId, subModuleId, isProject = true)

      const objectIds = rolesIds.map((id) => {
        if (!ObjectId.isValid(id)) {
          throw new Error(`Invalid ObjectId: ${id}`);
        }
        return new ObjectId(id);
      });

      const roles = await rolesCollection.find({ _id: { $in: objectIds } }).toArray();

      socketIO.emit('rolePermissionsUpdated', roles);

      res.status(200).json({
        data: updatedSettings,
      });
    } else {
      res.json({
        ...isError.mapped(),
        error: "Please filled Up all requirement",
      });
    }
  } catch (e) {
    next(e);
  }
};
