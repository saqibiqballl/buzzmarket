const ContentModel = require("../../Models/Content");
const SourceUpdationModal = require("../../Models/SourceUpdation");
const SourceModel = require("../../Models/Sources");
const moment = require("moment");
const { Client } = require("@elastic/elasticsearch");
const mongoose = require("mongoose");
const CollectionModel = require("../../Models/Collections");
const { ObjectId } = require('mongodb');
// Initialize Elasticsearch client
const client = new Client({
  node: process.env.ELASTICSEARCH_URL,
});

const getContents = async (req, res, next) => {
  try {
    const fetchedContents = await ContentModel.find().limit(10);
    return res.status(200).json({
      message: "Sources Successfully Fetched",
      Contents: fetchedContents,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: error.message });
  }
};

const getFilteredContents = async (req, res, next) => {
  try {
    // Get the filter parameters from the request body
    const {
      searchTerms,
      searchableText,
      source,
      from,
      to,
      pub_country,
      media_type,
      pub_state,
      not_states,
      limit,
      page,
    } = req.body;

    let limitPerPage = 50;

    // Build the query object based on the filter parameters
    let query = {};

    // Filter by source array
    if (source && Array.isArray(source) && source.length > 0) {
      query.domain_name = { $in: source };
    }

    // Filter by date range

    if (from && to) {
      // Convert from and to to JavaScript Date objects
      var fromDate = new Date(from);

      var toDate = new Date(to);

      // Add the date range query
      query.pubDate = {
        $gte: fromDate.toISOString(),
        $lte: toDate.toISOString(),
      };
    }

    // Filter by pub_country
    if (pub_country) {
      if (pub_country === "USA") {
        // Filter by pub_state array and not_states array
        query.pub_country = pub_country;
      } else {
        // Show all other content that is not from USA
        query.pub_country = { $ne: "USA" };
      }
    }

    if (pub_state && Array.isArray(pub_state) && pub_state.length > 0) {
      query.pub_state = { $in: pub_state };
    }
    if (not_states && Array.isArray(not_states) && not_states.length > 0) {
      query.pub_state = { ...query.pub_state, $nin: not_states };
    }

    // Filter by media_type array
    if (media_type && Array.isArray(media_type) && media_type.length > 0) {
      query.media_type = { $in: media_type };
    }

    // Find the content that matches the query and limit to 10 results
    var fetchedContents = await ContentModel.find(query);

    function containsWord(content, word) {
      // Loop through the searchable text fields
      for (let field of searchableText) {
        // Get the value of the field from the content
        let value = content[field];
        // If the value is an array, join it into a string
        if (Array.isArray(value)) {
          value = value.join(" ");
        }
        // Convert the value and the word to lowercase
        value = value?.toLowerCase();
        word = word?.toLowerCase();
        // Check if the value includes the word
        if (value?.includes(word)) {
          // Return true if it does
          return true;
        }
      }
      // Return false if none of the fields contain the word
      return false;
    }

    function filterData(data, searchTerms) {
      // Initialize an empty array to store the results
      let results = [];

      // Loop through the data
      data.forEach((content) => {
        // Initialize pass as true by default
        let pass = true;

        // Loop through the search terms
        searchTerms.forEach((term) => {
          let word = term.word;
          let op = term.op || "AND"; // Default to AND if no operator is provided
          let contains = containsWord(content, word);

          // Apply operator logic
          if (op === "AND") {
            pass = pass && contains;
          } else if (op === "OR") {
            pass = pass || contains;
          } else if (op === "NOT") {
            pass = pass && !contains;
          }
        });

        // If the content passes the filter, add it to the results
        if (pass) {
          results.push(content);
        }
      });

      return results;
    }

    if (searchTerms.length > 0) {
      var filteredData = filterData(fetchedContents, searchTerms);
      fetchedContents = filteredData;
    }

    const startIndex = (page - 1) * limitPerPage;
    const endIndex = page * limitPerPage;
    const paginatedContents = fetchedContents.slice(startIndex, endIndex);

    const finalContent = paginatedContents.slice(0, limit);

    return res.status(200).json({
      success: true,
      message: "Content Successfully Fetched",
      totalFetched: fetchedContents.length,
      returnedContent: finalContent.length,
      Contents: finalContent,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

const getPostsPerWeek = async (req, res, next) => {
  try {
    const currentDate = new Date();
    const sevenDaysBeforeDate = new Date();
    sevenDaysBeforeDate.setDate(sevenDaysBeforeDate.getDate() - 7);

    currentDate.setHours(0, 0, 0, 0);
    sevenDaysBeforeDate.setHours(0, 0, 0, 0);

    const fetchSources = await SourceModel.aggregate([
      {
        $group: {
          _id: "$domain_name",
          doc: { $first: "$$ROOT" },
        },
      },
      {
        $replaceRoot: { newRoot: "$doc" },
      },
    ]);

    const postsPerWeekData = [];

    for (const source of fetchSources) {
      // Fetch contents for each source
      const fetchedContents = await ContentModel.find({
        pubDate: {
          $gte: sevenDaysBeforeDate.toISOString(),
          $lte: currentDate.toISOString(),
        },
        source: source.domain_name,
      });

      const postsPerWeek = fetchedContents.length;

      // Update or create SourceUpdation document
      await SourceUpdationModal.updateOne(
        { source: source.domain_name },
        { $set: { postsPerWeek } },
        { upsert: true }
      );

      // Store source details, content, and posts per week in result array
      postsPerWeekData.push({
        source: source.domain_name,
        postsPerWeek,
      });
    }

    return res
      .status(200)
      .json({ message: "Sources Successfully Fetched", postsPerWeekData });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: error.message });
  }
};

const getAdvancedStories = async (req, res, next) => {
  try {
    const { pageSize, page, collection_id, cwl } = req.body;
    const from = (page - 1) * pageSize;

    let must = [];
    let filterArr = [];
    let domain_names = [];

    if (collection_id && collection_id !== "all") {
      const collection = await CollectionModel.findById(collection_id);
      if (collection && Array.isArray(collection.sources)) {
        const source_ids = collection.sources.map((item) => new ObjectId(item.source_id));
        const fetchSources1 = await SourceModel.aggregate([
          { $match: { _id: { $in: source_ids } } },
          { $group: { _id: "$_id", domain_name: { $first: "$domain_name" } } },
          { $sort: { domain_name: 1 } },
        ]);
        domain_names = fetchSources1.map((item) => item.domain_name);
        if (domain_names.length > 0) {
          filterArr.push({ terms: { "domain_name.keyword": domain_names } });
        }
      }
    }

    let query = { bool: {} };
    if (must.length > 0 || filterArr.length > 0) {
      query.bool.must = [...must, ...filterArr];
    }
    if (Object.keys(query.bool).length === 0) query = { match_all: {} };

    // console.log("Elasticsearch Query:", JSON.stringify(query, null, 2));

    const response = await client.search({
      index: "mediacloud_content",
      from,
      size: pageSize,
      body: {
        query,
        sort: [
          { "pubDate": { "order": "desc" } }
        ]
      },
      track_total_hits: true
    });

    const stories = response.hits.hits.map(doc => doc._source);
    const totalCount = response.hits.total?.value || stories.length;
    const isLastPage = from + pageSize >= totalCount;

    const storyDomainNames = stories.map((item) => item.domain_name);
    const fetchSources = await SourceModel.aggregate([
      { $match: { domain_name: { $in: storyDomainNames } } },
      { $group: { _id: "$_id", domain_name: { $first: "$domain_name" }, logo: { $first: "$logo" }, label: { $first: "$label" } } },
      { $sort: { domain_name: 1 } },
    ]);

    stories.forEach((content) => {
      const domain_name = content.domain_name;
      const source = fetchSources.find((item) => item.domain_name == domain_name);
      if (source) {
        content["logo"] = source.logo;
        content["label"] = source.label;
        if (typeof content.description === "string" && typeof cwl === "number") {
          content["description"] = content.description.split(" ").slice(0, cwl).join(" ");
          content["introducation"] = content.introducation?.split(" ").slice(0, cwl).join(" ");
          content["summary"] = content.summary?.split(" ").slice(0, cwl).join(" ");
        } else {
          content["description"] = content.description;
          content["introducation"] = content.introducation;
          content["summary"] = content.summary;
        }
      }
    });

    let lastDate = stories.length > 0 ? stories[0].pubDate : null;

    return res.status(200).json({
      stories,
      lastDate,
      isLastPage,
      totalCount,
      fetchSources,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: error.message });
  }
};



module.exports = {
  getContents,
  getFilteredContents,
  getPostsPerWeek,
  getAdvancedStories,
};
