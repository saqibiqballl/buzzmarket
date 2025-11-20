const saveToDatabase = require("./hooks/database.ts");
const socialmediaposts = require("../../Models/post/index.js");
const parse = require("./shared/parse");
const filterDuplicateTweets = require("./hooks/uniqueTweets");
const { TwitterApi } = require("twitter-api-v2");
const { ObjectId } = require("mongodb");
const fs = require('fs');
const axios = require("axios");

function getErrorMessage(errorCode) {
  switch (errorCode) {
    case 401:
      return {
        title: 'Unauthorized',
        detail: 'Authentication failed. Your credentials may be invalid or expired.',
        type: 'about:blank',
        status: 401
      };

    case 403:
      return {
        title: 'Forbidden',
        detail: 'Access to this resource is denied. You may not have the required permissions.',
        type: 'about:blank',
        status: 403
      };

    case 404:
      return {
        title: 'Not Found',
        detail: 'The requested resource could not be found. It may have been removed or does not exist.',
        type: 'about:blank',
        status: 404
      };

    case 429:
      return {
        title: 'Rate Limit Exceeded',
        detail: 'You have reached the request limit for the Twitter API. Please wait and try again later.',
        type: 'https://api.twitter.com/2/problems/usage-caps',
        status: 429
      };

    case 500:
      return {
        title: 'Internal Server Error',
        detail: 'Twitter is experiencing technical issues. Please try again later.',
        type: 'about:blank',
        status: 500
      };

    case 502:
      return {
        title: 'Bad Gateway',
        detail: 'Twitter is temporarily unavailable due to upstream server issues. Please try again later.',
        type: 'about:blank',
        status: 502
      };

    case 503:
      return {
        title: 'Service Unavailable',
        detail: 'The Twitter service is temporarily down or overloaded. Please try again shortly.',
        type: 'about:blank',
        status: 503
      };

    case 504:
      return {
        title: 'Gateway Timeout',
        detail: 'Twitter\'s server took too long to respond. Please try again in a few minutes.',
        type: 'about:blank',
        status: 504
      };

    default:
      return {
        title: 'Unknown Error',
        detail: 'An unexpected error occurred. Please try again or contact support.',
        type: 'about:blank',
        status: errorCode || 500
      };
  }
}


const uniqueCheck = async (url) => {
  const uniquecheck = await socialmediaposts.find({
    url: url,
  });

  if (uniquecheck.length > 0) {
    return false;
  } else {
    return true;
  }
};

const containsText = (source, searchTerm) => {
  const sourceLower = source.toLowerCase();
  const searchTermLower = searchTerm.toLowerCase().trim();

  if (sourceLower.includes(searchTermLower)) {
    return true;
  }

  const searchWords = searchTermLower.split(/\s+/).filter(word => word.length > 2);

  if (searchWords.length > 1) {
    const matchingWords = searchWords.filter(word => sourceLower.includes(word));
    const matchPercentage = matchingWords.length / searchWords.length;

    if (matchPercentage >= 0.6) {
      return true;
    }
  }

  for (const word of searchWords) {
    if (word.length > 3) {
      const wordRoot = word.substring(0, Math.max(3, word.length - 2));
      if (sourceLower.includes(wordRoot)) {
        return true;
      }
    }
  }

  return false;
};

const topicCounter = (topic, posts) => {
  return posts.reduce((count, post) => {
    const hasMatch = post.topics.some(postTopic =>
      containsText(postTopic, topic) || containsText(topic, postTopic)
    );
    return hasMatch ? count + 1 : count;
  }, 0);
};

const keywordCounter = (keyword, posts) => {
  return posts.reduce((count, post) => {
    const hasMatch = post.keywords.some(postKeyword =>
      containsText(postKeyword, keyword) || containsText(keyword, postKeyword)
    );
    return hasMatch ? count + 1 : count;
  }, 0);
};


const downStreamCustom = async (projectTopics, projectKeywords, maxResults, newquery, retweet, startTime, endTime, projectId, fetchedPostsApi) => {
  try {
    const client = new TwitterApi({
      appKey: process.env.TWITTER_CONSUMER_KEY,
      appSecret: process.env.TWITTER_CONSUMER_SECRET,
      accessToken: process.env.TWITTER_ACCESS_TOKEN,
      accessSecret: process.env.TWITTER_ACCESS_TOKEN_SECRET,
    });

    const lang = "en"; // Language filter (English)

    const query = `(${newquery} ${retweet ? '' : '-is:retweet'}) lang:${lang}`;
    const maxSize = Math.min(maxResults, 100);
    const posts = [];
    let uniqueUrlPosts = [];
    const start_time = new Date(endTime).toISOString();
    const end_time = new Date(startTime - 1000 * 10).toISOString();

    let nextToken = null;
    let rateLimitInfo = {
            "limit": 1,
            "remaining": 0,
            "reset": 1756918730
        };
    let includes = { users: [], media: [], places: [] };

    // Helper functions
    const formatDate = (timestamp) => {
      const d = new Date(timestamp);
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };

    const mapApi1ToApi2 = (post) => {
      return {
        id: post.id,
        author_id: post.id, // Use post.id as author_id since no separate user id
        created_at: post.posted_at,
        text: post.content,
        entities: {
          urls: post.link ? [{ url: post.link, expanded_url: post.link, display_url: post.link }] : [],
          mentions: post.username ? [{ username: post.username }] : [],
          hashtags: [],
        },
        public_metrics: {
          like_count: post.likes || 0,
          retweet_count: post.reposts || 0,
          reply_count: post.replies || 0,
          impression_count: post.views || 0,
        },
        attachments: {},
        is_repost: post.is_repost || false,
      };
    };

    if (fetchedPostsApi === 2) {
      // Use Twitter API v2
      do {
        const params = {
          query,
          expansions: "author_id,geo.place_id,attachments.media_keys",
          "tweet.fields": "author_id,created_at,geo,id,referenced_tweets,public_metrics,entities",
          "user.fields": "id,location,public_metrics,username,verified,protected,pinned_tweet_id,profile_image_url,description,created_at",
          "place.fields": "contained_within,country,country_code,full_name,geo,id,name,place_type",
          "media.fields": "duration_ms,height,media_key,preview_image_url,type,url,width,public_metrics,alt_text,variants",
          max_results: maxSize,
          start_time,
          end_time,
        };

        if (nextToken) {
          params.next_token = nextToken;
        }

        const body = await client.v2.search(params);
        const { data: tweets, includes: bodyIncludes, meta } = body._realData;
        rateLimitInfo = body._rateLimit;
        nextToken = meta?.next_token;
        includes = bodyIncludes;

        // console.log(`Search results:`, JSON.stringify(body._realData, null, 2));

        if (includes?.users?.length > 0) {
          const { uniqueTweets } = await filterDuplicateTweets(tweets, includes);
          for (const rawPost of uniqueTweets) {
            const post = await parse(rawPost, includes, projectId, projectTopics, projectKeywords);
            posts.push(post);
          }
        }

        const seenUrls = new Set();
        uniqueUrlPosts = posts.filter((post) => {
          if (seenUrls.has(post.url)) return false;
          seenUrls.add(post.url);
          return true;
        });

        if (uniqueUrlPosts.length >= maxResults) {
          break;
        }

      } while (nextToken);
    } else if (fetchedPostsApi === 1) {
      const { all_words, any_words, none_words, exact_phrase } = extractQueryFields(newquery);
      const postsFetchObject = {
        "all_words": all_words,
        "any_words": any_words,
        "none_words": none_words,
        "exact_phrase": exact_phrase,
        "hashtags": "",
        "language": lang,
        "from_accounts": "",
        "to_accounts": "",
        "mention_accounts": "",
        "include_replies": true,
        "only_replies": false,
        "include_links": true,
        "only_links": false,
        "min_replies": 0,
        "min_likes": 0,
        "min_reposts": 0,
        "since": formatDate(new Date(endTime)),
        "until": formatDate(new Date(startTime)),
        "max_posts_fetch": maxResults
      };

      const fetchedPostsResp = await axios.post("https://fastapi.eventassay.com/api/x/search", postsFetchObject);
      const fetchedPosts = fetchedPostsResp.data.data || [];

      const mappedPosts = fetchedPosts.map(mapApi1ToApi2);

      includes.users = mappedPosts.map(post => ({
        id: post.author_id,
        username: post.entities.mentions[0]?.username || 'unknown',
      }));

      for (const rawPost of mappedPosts) {
        const post = await parse(rawPost, includes, projectId, projectTopics, projectKeywords);
        posts.push(post);
      }

      const seenUrls = new Set();
      uniqueUrlPosts = posts.filter((post) => {
        if (seenUrls.has(post.url)) return false;
        seenUrls.add(post.url);
        return true;
      });
    }

    for (const post of uniqueUrlPosts) {
      if (await uniqueCheck(post?.url)) {
        post.fetchSettingId = new ObjectId(projectId);
        await saveToDatabase(post);
      }
    }

    const topiccounts = projectTopics.map((topicObj) => {
      const topicName = Object.keys(topicObj)[0];
      return {
        [topicName]: topicCounter(topicName, uniqueUrlPosts),
      };
    });

    const keywordcounts = projectKeywords.map((keyword) => {
      return {
        [keyword]: keywordCounter(keyword, uniqueUrlPosts),
      };
    });

    return {
      query,
      iterations: maxResults,
      posts: uniqueUrlPosts,
      topiccounts,
      keywordcounts,
      twitterApiLimit: rateLimitInfo,
    };
  } catch (error) {
    const errorMessage = {
      rateLimit: error.rateLimit,
      data: error.data?.status ? getErrorMessage(error.data.status) : { title: 'Unknown Error', detail: error.message }
    };
    throw errorMessage;
  }
};
module.exports = downStreamCustom;

function extractQueryFields(query) {
  query = query.trim();

  const exactPhraseMatches = query.match(/"([^"]+)"|'([^']+)'/g);
  const exact_phrase = exactPhraseMatches ? exactPhraseMatches.map(p => p.replace(/['"]/g, '')) : [];

  const noneWordsMatches = query.match(/-\(([^)]+)\)/);
  const none_words = noneWordsMatches ? noneWordsMatches[1].split(/\s+/).join(' ') : '';

  const anyWordsMatches = query.match(/\(([^)]+OR[^)]+)\)/);
  let any_words = '';
  if (anyWordsMatches) {
    any_words = anyWordsMatches[1]
      .replace(/OR/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  const allWordsMatches = query.match(/\(([^)]+)\)/);
  let all_words = '';
  if (allWordsMatches) {
    if (!/OR/.test(allWordsMatches[1])) {
      all_words = allWordsMatches[1].replace(/\s+/g, ' ').trim();
    }
  }

  return {
    all_words,
    any_words,
    none_words,
    exact_phrase: exact_phrase.join(', ')
  };
}
