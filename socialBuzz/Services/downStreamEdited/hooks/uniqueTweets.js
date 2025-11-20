const fs = require('fs');

// module.exports = async function filterDuplicateTweets(tweets, includes) {
//   const textMap = new Map();
//   const uniqueTweets = [];
//   const uniqueUserIds = new Set();
//   const uniqueIncludes = { users: [], media: [], places: [] };

//   // fs.writeFileSync('logs/tweets.json', JSON.stringify(tweets, null, 2), 'utf8');

//   for (const tweet of tweets) {
//     textMap.set(tweet.text, (textMap.get(tweet.text) || 0) + 1);
//   }

//   for (let i = 0; i < tweets.length; i++) {
//     const tweet = tweets[i];
//     if (textMap.get(tweet.text) === 1) {
//       uniqueTweets.push(tweet);
//       uniqueUserIds.add(tweet.author_id);
//     }
//   }

//   if (includes.users) {
//     uniqueIncludes.users = includes.users.filter(user =>
//       uniqueUserIds.has(user.id)
//     );
//   }

//   if (includes.media) uniqueIncludes.media = [...includes.media];
//   if (includes.places) uniqueIncludes.places = [...includes.places];

//   return { uniqueTweets, uniqueIncludes };
// };

module.exports = async function filterDuplicateTweets(tweets, includes) {
  const seen = new Set();
  const uniqueTweets = [];
  const uniqueUserIds = new Set();
  const uniqueMediaKeys = new Set();
  const uniqueIncludes = { users: [], media: [], places: [] };
  // fs.writeFileSync('logs/tweets.json', JSON.stringify(tweets, null, 2), 'utf8');
  for (const tweet of tweets) {
    const key = tweet.text + (tweet.attachments?.media_keys?.join(',') || '');
    if (!seen.has(key)) {
      seen.add(key);
      uniqueTweets.push(tweet);
      uniqueUserIds.add(tweet.author_id);
      if (tweet.attachments?.media_keys) {
        tweet.attachments.media_keys.forEach(k => uniqueMediaKeys.add(k));
      }
    }
  }

  if (includes.users) {
    uniqueIncludes.users = includes.users.filter(user =>
      uniqueUserIds.has(user.id)
    );
  }

  if (includes.media) {
    uniqueIncludes.media = includes.media.filter(media =>
      uniqueMediaKeys.has(media.media_key)
    );
  }

  if (includes.places) {
    uniqueIncludes.places = [...includes.places];
  }

  return { uniqueTweets, uniqueIncludes };
};
