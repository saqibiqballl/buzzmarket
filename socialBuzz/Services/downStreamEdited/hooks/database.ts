// @ts-nocheck

const SocialMediaPost = require("../../../Models/post/index.js");
/**
 * A Downstream hook that saves the given social media post to our MongoDB database.
 */
module.exports = async function saveToDatabase(post) {
  try {
    const data = await new SocialMediaPost(post);
    await data.save();
    return data;
  } catch (e) {

    return e
  }
};
