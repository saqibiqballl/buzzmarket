const socialmediaposts = require("../../Models/post/index.js");
const mongoose = require("mongoose");
const natural = require("natural");
const stopword = require("stopword");
const {
  db: { name: dbName },
  api: {
    posts: { pageSize },
  },
} = require("../../Util/config.js");

exports.addLocationInSettings = async (req, res, next) => {
  const MongoClient = mongoose.connection.client;
  const database = MongoClient.db(dbName);
  try {
    const tweetsCollection = database.collection("socialmediaposts");
    const fetchSettingsCollection = database.collection("fetchsettings");

    // Find all fetch settings
    const fetchSettings = await fetchSettingsCollection.find({}).toArray();

    // Array to store tweets with userLocation
    const tweetsWithLocation = [];
    // Loop through each fetch setting
    for (const fetchSetting of fetchSettings) {
      const fetchSettingId = fetchSetting._id;

      // Find tweets with matching fetchSettingId and userLocation exists
      const tweets = await tweetsCollection
        .find({
          fetchSettingId,
          userlocation: { $exists: true },
        })
        .toArray();

      // Add tweets with userLocation to the array
      tweetsWithLocation.push(...tweets.map((tweet) => tweet.userlocation));
      await fetchSettingsCollection.updateOne(
        { _id: fetchSettingId },
        { $set: { locations: [...new Set(tweetsWithLocation)] } }
      );

    }

    res.send(tweetsWithLocation);
  } catch (err) {
    console.error("Error:", err);
  }
};

exports.wordsOccured = async (req, res, next) => {
  try {
    const { posts: strings } = req?.body;
    const postIds = [];
    
    strings.forEach(id => {
      const _id = mongoose.Types.ObjectId(id);
      postIds.push(_id);
    });

    const MongoClient = mongoose.connection.client;
    const database = MongoClient.db(dbName);
    const postsCollection = database.collection("socialmediaposts");
    const allPosts = await postsCollection.find( { _id : { $in : postIds } } ).toArray();

    // Create a frequency counter object
    const frequencyCounter = {};

    // Create a new instance of WordTokenizer
    const tokenizer = new natural.WordTokenizer();

    // Process each string in the array
    allPosts.forEach((post) => {
      const string = post.content;
      // Tokenize the string into words and convert to lowercase
      const words = tokenizer.tokenize(string.toLowerCase());

      // Remove stopwords
      const filteredWords = stopword.removeStopwords(words);

      // Count the occurrences of each word
      filteredWords.forEach((word) => {
        frequencyCounter[word] = (frequencyCounter[word] || 0) + 1;
      });
    });

    // Convert frequency counter object into an array of objects
    const keywordArray = Object.entries(frequencyCounter).map(
      ([word, count]) => ({ word, count })
    );

    // Sort the keyword array by count in descending order
    keywordArray.sort((a, b) => b.count - a.count);

    res.send(keywordArray);
  } catch (e) {
    console.log(e);
    next(e);
  }
};

exports.addUserLocation = async (req, res, next) => {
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
      res.send(updatedPosts);
    })
    .catch((error) => {
      console.error("Error:", error);
    });
};
