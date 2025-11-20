
const Socialmediaposts = require('../Models/post');

const getDistinctUserLocations = async () => {
  try {
    const locations = await Socialmediaposts.aggregate([
      { $match: { "raw.user.location": { $exists: true, $ne: null, $ne: "" } } },
      { $group: { _id: "$raw.user.location" } },
      { $project: { _id: 0, location: "$_id" } }
    ]);
    
    return locations.map(item => item.location);
  } catch (error) {
    console.error("Error getting distinct locations:", error.message);
    return [];
  }
};

module.exports = {
  getDistinctUserLocations
};