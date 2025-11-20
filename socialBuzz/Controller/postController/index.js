const mongoose = require("mongoose");

const {
  db: { name: dbName },
  api: {
    posts: { pageSize },
  },
} = require("../../Util/config");

const getPostIdFromTags = (tags) => {
  tags = tags ? tags : {};
  const postIds = new Set();
  const postObjectIds = [];
  try {
    for (let i = 0; i < tags.length; i++) {
      for (let j = 0; j < tags[i].posts.length; j++) {
        postIds.add(tags[i].posts[j]);
      }
    }
    postIds.forEach((id_string) =>
      postObjectIds.push(mongoose.Types.ObjectId(id_string))
    );
  } catch (err) {
    console.log(err);
  }
  return postObjectIds;
};

// const bodyToFilter = (body) => {
//   const {
//     dates,
//     topic,
//     category,
//     institutions,
//     georgia,
//     platforms,
//     search,
//     raw,
//     userlocation,
//     userlocations,
//     andKeywords,
//     orKeywords,
//     keywords,
//     tags,
//     retweet
//   } = body || {};

//   var filter = {};

//   // search
//   if (search) {
//     filter.$or = [
//       { content: { $regex: search, $options: 'i' } },
//       { 'raw.user.name': { $regex: search, $options: 'i' } },
//       { 'raw.user.username': { $regex: search, $options: 'i' } }
//     ];
//   }

//   // dates
//   const { from, to } = dates || {};
//   if (from) {
//     filter.authoredAt = {
//       $gte: new Date(from),
//     };
//   }
//   if (to) {
//     filter.authoredAt = {
//       ...filter.authoredAt,
//       $lte: new Date(to),
//     };
//   }

//   // topic
//   if (topic) {
//     if (topic[0] === "all") {
//     } else {
//       filter.topics = {
//         $all: topic,
//       };
//     }
//   }

//   // And keywords
//   if (andKeywords) {
//     if (andKeywords[0] === "all") {
//     } else {
//       filter.andKeywords = {
//         $all: andKeywords,
//       };
//     }
//   }

//     // OR keywords
//     if (orKeywords) {
//       if (orKeywords[0] === "all") {
//       } else {
//         filter.orKeywords = {
//           $all: orKeywords,
//         };
//       }
//     }

//         // keywords
//         if (keywords) {
//           if (keywords[0] === "all") {
//           } else {
//             filter.keywords = {
//               $all: keywords,
//             };
//           }
//         }


//   // tags -> labels
//   const includesLabels = [];
//   const excludesLabels = [];

//   if (category) includesLabels.push(category);

//   if (typeof institutions === "boolean") {
//     if (institutions) {
//       includesLabels.push("institutional");
//     } else {
//       excludesLabels.push("institutional");
//     }
//   }

//   if (typeof georgia === "boolean") {
//     if (georgia) {
//       includesLabels.push("georgia");
//     } else {
//       excludesLabels.push("georgia");
//     }
//   }

//   if (includesLabels?.length > 0) {
//     filter.Labels = {
//       $all: includesLabels,
//     };
//   }
//   if (excludesLabels?.length > 0) {
//     filter.Labels = {
//       ...filter.Labels,
//       $nin: excludesLabels,
//     };
//   }

//   // platform
//   if (Array.isArray(platforms)) {
//     filter.platform = {
//       $in: platforms,
//     };
//   }

//   if (tags && tags?.length) {
//     filter._id = {
//       $in: getPostIdFromTags(tags),
//     };
//   }
//   if (raw) {
//     filter = { "raw.user.verified": raw.user.verified, ...filter };
//   }
//   if (userlocation) {
//     filter.userlocation = userlocation;
//   }
//   if (userlocations?.length > 0) {
//     filter.userlocation = {
//       $in: userlocations
//     };
//   }
//   if(retweet) {
//     filter["raw.post.public_metrics.retweet_count"] = {
//       $gte: 1
//     };
//   }
//   return filter;
// };


const bodyToFilter = (body = {}, mostData) => {
  const {
    dates = {},
    topic,
    // category,
    // institutions,
    // georgia,
    platforms,
    search,
    raw,
    userlocation,
    userlocations,
    // andKeywords,
    // orKeywords,
    keywords,
    tags,
    retweet
  } = body;
  const filter = {};

  // Text Search
  if (search && !mostData) {
    filter.$or = [
      { content: { $regex: search, $options: 'i' } },
      { 'raw.user.name': { $regex: search, $options: 'i' } },
      { 'raw.user.username': { $regex: search, $options: 'i' } },
    ];
  }

  if (search && mostData) {
    filter.$or = [
      { 'raw.user.username': { $regex: search, $options: 'i' } },
    ];
  }

  // Date Filter
  if (dates) {
    const { from, to } = dates;
    if (from || to) {
      filter.authoredAt = {};
      if (from) filter.authoredAt.$gte = new Date(from);
      if (to) filter.authoredAt.$lte = new Date(to);
    }
  }

  // Keyword Filters
  const keywordFields = {
    topics: topic,
    // andKeywords,
    // orKeywords,
    keywords,
  };

  Object.entries(keywordFields).forEach(([key, value]) => {
    if (Array.isArray(value) && value.length && value[0] !== "all") {
      filter[key] = { $in: value.map(v => v.toLowerCase()) };
    }
  });

  // Labels: Includes and Excludes
  // const labelFilters = {};
  // const includesLabels = [];
  // const excludesLabels = [];

  // if (category) includesLabels.push(category);
  // if (institutions === true) includesLabels.push("institutional");
  // if (institutions === false) excludesLabels.push("institutional");
  // if (georgia === true) includesLabels.push("georgia");
  // if (georgia === false) excludesLabels.push("georgia");

  // if (includesLabels.length) {
  //   labelFilters.$all = includesLabels;
  // }
  // if (excludesLabels.length) {
  //   labelFilters.$nin = excludesLabels;
  // }

  // if (Object.keys(labelFilters).length > 0) {
  //   filter.Labels = labelFilters;
  // }
  // Platform Filter
  if (Array.isArray(platforms) && platforms.length === 1) {
    filter.platform = platforms[0];
  } else if (Array.isArray(platforms) && platforms.length > 1) {
    filter.platform = { $in: platforms };
  } else if (Array.isArray(platforms) && platforms.length === 0) {
    filter.platform = "";
  }

  // Tags to IDs
  if (Array.isArray(tags) && tags.length) {
    filter._id = { $in: getPostIdFromTags(tags) };
  }

  // Verified User
  if (raw?.user?.verified) {
    filter["raw.user.verified"] = raw.user.verified;
  }

  // User Location
  if (userlocations?.length) {
    filter.userlocation = { $in: userlocations };
  } else if (userlocation) {
    filter.userlocation = userlocation;
  }

  // Retweet Filter
  if (retweet) {
    filter["raw.post.public_metrics.retweet_count"] = { $gte: 1 };
  }

  return filter;
};

exports.fetchSettingPosts = async (req, res, next) => {
  try {
    const { fetchSettingId } = req.body;

    const objectId = new mongoose.Types.ObjectId(fetchSettingId);

    const exists = await mongoose.connection
      .collection("socialmediaposts")
      .findOne(
        { fetchSettingId: objectId },
        { projection: { _id: 1 }, limit: 1 }
      );

    res.status(200).json({
      data: !!exists
    });

  } catch (e) {
    console.log(e);
    next(e);
  }
};

exports.fetchPosts = async (req, res, next) => {
  console.log("fetchPosts called");
  try {
    const MongoClient = mongoose.connection.client;
    const database = MongoClient.db(dbName);
    const { body, params } = req;

    if (typeof body !== "object") {
      res.status(400).send();
      return;
    }

    const { page } = params;
    let pageNum = 0;
    try {
      pageNum = parseInt(page, 10);
    } catch (_) {
      res.status(400).send();
      return;
    }

    const { sortBy } = body;
    let sortParam;
    switch (sortBy) {
      case "recent":
        sortParam = {
          authoredAt: -1,
        };
        break;
      case "engagementRaw":
        sortParam = {
          engagementRaw: -1,
        };
        break;
      case "engagementNormed":
        sortParam = {
          engagementNormed: -1,
        };
        break;

      case "mostuserfollow":
        sortParam = {
          "raw.user.public_metrics.followers_count": -1,
        };
        break;
      case "mostuserlikes":
        sortParam = {
          "raw.user.public_metrics.like_count": -1,
        };
        break;
      case "mosttweetlikes":
        sortParam = {
          "raw.user.public_metrics.like_count": -1,
        };
        break;
      case "mosttweetretweet":
        sortParam = {
          "raw.user.public_metrics.retweet_count": -1,
        };
        break;
      default:
    }

    var filter = bodyToFilter(body);
    if (body?.fetchSettingId) {
      filter = {
        ...filter,
        fetchSettingId: mongoose.Types.ObjectId(body?.fetchSettingId),
        "raw.post.referenced_tweets.0.type": { $ne: "retweeted" }
      };
    }

    if (!body?.postsPerPage) {
      return
    }

    const postsCollection = database.collection("socialmediaposts");
    const allPosts = await postsCollection.find(filter).toArray();
    console.log("allPosts", allPosts);
    const postCount = allPosts?.length;
    const skipCount = pageNum * body?.postsPerPage;
    const posts = await postsCollection
      .find(filter)
      .sort(sortParam)
      .skip(pageNum * body?.postsPerPage)
      .limit(body?.postsPerPage)
      .toArray();
    const lastPage =
      posts.length === 0 || postCount - (skipCount + posts.length) <= 0;

    const _mostFollow = await postsCollection
      .find(filter)
      .sort({ "raw.user.public_metrics.followers_count": -1 })
      .toArray();

    const mostFollow = [];
    let _tmpMF = [];
    for (let i = 0; i < _mostFollow.length; i++) {
      let user = _mostFollow[i].raw.user;
      let user_id = user.id;
      if (!_tmpMF.includes(user_id)) {
        _tmpMF.push(user_id);
        mostFollow.push(user);
        if (_tmpMF.length > 4) {
          break;
        }
      }
    }

    const _mostLike = await postsCollection
      .find(filter)
      .sort({ "raw.user.public_metrics.like_count": -1 })
      .toArray();

    const mostLike = [];
    let _tmpML = [];
    for (let i = 0; i < _mostLike.length; i++) {
      let user = _mostLike[i].raw.user;
      let user_id = user.id;
      if (!_tmpML.includes(user_id)) {
        _tmpML.push(user_id);
        mostLike.push(user);
        if (_tmpML.length > 4) {
          break;
        }
      }
    }

    const _verified = await postsCollection
      .find(
        {
          ...filter,
          "raw.user.verified": true,
        }
      )
      .toArray();

    const verified = [];
    let _tmpV = [];
    for (let i = 0; i < _verified.length; i++) {
      let user = _verified[i].raw.user;
      let user_id = user.id;
      if (!_tmpV.includes(user_id)) {
        _tmpV.push(user_id);
        verified.push(user);
        if (_tmpV.length > 4) {
          break;
        }
      }
    }

    const _trend = await postsCollection
      .find(
        {
          ...filter,
          $or: [{ "raw.post.public_metrics.retweet_count": { $gte: 1 } }, { "raw.post.public_metrics.impression_count": { $gte: 1 } }]
        }
      )
      .sort({
        "raw.post.public_metrics.impression_count": -1,
        "raw.post.public_metrics.retweet_count": -1,
      })
      .toArray();

    const trend = [];

    for (let i = 0; i < _trend.length; i++) {
      let referenced_tweets = _trend[i].raw.post.referenced_tweets;
      if (!(referenced_tweets != undefined && referenced_tweets.length > 0 && referenced_tweets[0].type == 'retweeted')) {
        trend.push(_trend[i]);
      }
      if (trend.length > 4) {
        break;
      }
    }
    res.status(200).send({
      posts,
      lastPage,
      postCount,
      allPosts,
      mostFollow,
      mostLike,
      verified,
      trend
    });
  } catch (e) {
    console.log(e);
    next(e);
  }
};

exports.fetchMostFollow = async (req, res, next) => {
  try {
    const MongoClient = mongoose.connection.client;
    const database = MongoClient.db(dbName);
    const { body, params } = req;

    console.log(`body`, body);

    if (typeof body !== "object") {
      res.status(400).send();
      return;
    }


    var filter = bodyToFilter(body, mostData = true);
    if (body?.fetchSettingId) {
      filter = {
        ...filter,
        fetchSettingId: mongoose.Types.ObjectId(body?.fetchSettingId),
        "raw.post.referenced_tweets.0.type": { $ne: "retweeted" }
      };
    }

    const postsCollection = database.collection("socialmediaposts");

    const _mostFollow = await postsCollection
      .find(filter)
      .sort({ "raw.user.public_metrics.followers_count": body.sortMostFollow })
      .toArray();

    const mostFollow = [];
    let _tmpMF = [];
    for (let i = 0; i < _mostFollow.length; i++) {
      let user = _mostFollow[i].raw.user;
      let user_id = user.id;
      if (!_tmpMF.includes(user_id)) {
        _tmpMF.push(user_id);
        mostFollow.push(_mostFollow[i]);
        if (_tmpMF.length > 49) {
          break;
        }
      }
    }

    res.status(200).send({
      mostFollow,
    });
  } catch (e) {
    console.log(e);
    next(e);
  }
};

exports.fetchMostLike = async (req, res, next) => {
  try {
    const MongoClient = mongoose.connection.client;
    const database = MongoClient.db(dbName);
    const { body, params } = req;

    if (typeof body !== "object") {
      res.status(400).send();
      return;
    }


    var filter = bodyToFilter(body, mostData = true);
    if (body?.fetchSettingId) {
      filter = {
        ...filter,
        fetchSettingId: mongoose.Types.ObjectId(body?.fetchSettingId),
        "raw.post.referenced_tweets.0.type": { $ne: "retweeted" }
      };
    }

    const postsCollection = database.collection("socialmediaposts");

    const _mostLike = await postsCollection
      .find(filter)
      .sort({ "raw.user.public_metrics.like_count": body.sortMostLike })
      .toArray();

    const mostLike = [];
    let _tmpML = [];
    for (let i = 0; i < _mostLike.length; i++) {
      let user = _mostLike[i].raw.user;
      let user_id = user.id;
      if (!_tmpML.includes(user_id)) {
        _tmpML.push(user_id);
        mostLike.push(_mostLike[i]);
        if (_tmpML.length > 49) {
          break;
        }
      }
    }

    res.status(200).send({
      'like': 'like',
      mostLike,
    });
  } catch (e) {
    console.log(e);
    next(e);
  }
};

exports.fetchVerified = async (req, res, next) => {
  try {
    const MongoClient = mongoose.connection.client;
    const database = MongoClient.db(dbName);
    const { body, params } = req;

    console.log(`body`, body);

    if (typeof body !== "object") {
      res.status(400).send();
      return;
    }


    var filter = bodyToFilter(body, mostData = true);
    if (body?.fetchSettingId) {
      filter = {
        ...filter,
        fetchSettingId: mongoose.Types.ObjectId(body?.fetchSettingId),
        "raw.post.referenced_tweets.0.type": { $ne: "retweeted" },
        "raw.user.verified": true,
      };
    }

    console.log(filter);

    const postsCollection = database.collection("socialmediaposts");

    const _mostLike = await postsCollection
      .find(filter)
      .sort({ "raw.user.public_metrics.like_count": body.sortMostVerified })
      .toArray();

    const mostLike = [];
    let _tmpML = [];
    for (let i = 0; i < _mostLike.length; i++) {
      let user = _mostLike[i].raw.user;
      let user_id = user.id;
      if (!_tmpML.includes(user_id)) {
        _tmpML.push(user_id);
        mostLike.push(_mostLike[i]);
        if (_tmpML.length > 49) {
          break;
        }
      }
    }

    res.status(200).send({
      'like': 'like',
      mostLike,
    });
  } catch (e) {
    console.log(e);
    next(e);
  }
};

exports.fetchUsers = async (req, res, next) => {
  try {
    const MongoClient = mongoose.connection.client;
    const database = MongoClient.db(dbName);
    const { body, params } = req;

    if (!body || typeof body !== "object") {
      return res.status(400).json({ error: "Invalid request body" });
    }

    if (!body.postsPerPage) {
      return res.status(400).json({ error: "Posts per page is required" });
    }
    const pageNum = Math.max(0, parseInt(params.page || 1, 10) - 1);
    const postsPerPage = parseInt(body.postsPerPage, 10);
    const sortParam = getSortParam(body.sortBy);

    const filter = {
      ...bodyToFilter(body),
      ...(body.fetchSettingId && {
        fetchSettingId: mongoose.Types.ObjectId(body.fetchSettingId)
      }),
      "raw.user.username": { $exists: true, $ne: null }
    };

    const postsCollection = database.collection("socialmediaposts");

    const distinctUsernames = await postsCollection.distinct("raw.user.username", filter);
    const totalUsers = distinctUsernames.length;

    const paginatedUsers = await postsCollection.aggregate([
      { $match: filter },
      { $sort: sortParam || { authoredAt: -1 } },
      {
        $group: {
          _id: "$raw.user.username",
          latestPost: { $first: "$$ROOT" }
        }
      },
      { $sort: sortParam || { "latestPost.authoredAt": -1 } },
      { $skip: pageNum * postsPerPage },
      { $limit: postsPerPage },
      { $replaceRoot: { newRoot: "$latestPost" } }
    ]).toArray();

    const totalPages = Math.ceil(totalUsers / postsPerPage);

    res.set('Cache-Control', 'public, max-age=300');
    return res.status(200).json({
      postsUsers: paginatedUsers,
      totalUsers,
      pageNum,
      totalPages
    });

  } catch (e) {
    console.error('Error in fetchUsers:', e);
    next(e);
  }
};

function getSortParam(sortBy) {
  const sortParams = {
    recent: { authoredAt: -1 },
    engagementRaw: { engagementRaw: -1 },
    engagementNormed: { engagementNormed: -1 },
    mostuserfollow: { "raw.user.public_metrics.followers_count": -1 },
    mostuserlikes: { "raw.user.public_metrics.like_count": -1 },
    mosttweetlikes: { "raw.user.public_metrics.like_count": -1 },
    mosttweetretweet: { "raw.user.public_metrics.retweet_count": -1 }
  };
  return sortParams[sortBy] || null;
}
