const { format } = require("path");
const axios = require("axios")
const SourceModel = require("../../Models/Sources");
const WebshotbuzzModal = require("../../Models/Takeshot");
const CollectionModel = require("../../Models/Collection");
const path = require("path");
const fs = require("fs");
const mongoose = require("mongoose");
const Minio = require('minio');

const {
  BUCKET_ENDPOINT,
  BUCKET_ACCESS_KEY,
  BUCKET_SECRET_KEY,
  DOMAIN_NAME,
  BUCKET_NAME,
  BUCKET_PUBLIC_URL
} = process.env;

const minioClient = new Minio.Client({
  endPoint: BUCKET_ENDPOINT,
  port: 9001,
  useSSL: true,
  accessKey: BUCKET_ACCESS_KEY,
  secretKey: BUCKET_SECRET_KEY,
});

const getSources = async (req, res, next) => {
  try {
    const fetchSources = await SourceModel.find();
    return res
      .status(200)
      .json({ message: "Sources Successfully Fetched", source: fetchSources });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: error.message });
  }
};

const createSource = async (req, res) => {
  try {
    const {
      label,
      domain,
      screenshot_urls,
      primary_language,
      category,
      subcategory,
      country,
      state,
      website_type,
    } = req.body;

    const normalizedDomain = domain.replace(/^www\./i, '');

    const existing = await SourceModel.findOne({ domain_name: normalizedDomain });
    if (existing) {
      return res.status(409).json({
        message: 'Source with this domain name already exists',
        data: existing
      });
    }

    const newSource = new SourceModel({
      label,
      domain_name: domain,
      screenshot_urls: screenshot_urls,
      primary_language,
      category: category,
      sub_categories: subcategory,
      pub_country: country,
      pub_state: state,
      website_type: website_type
    });

    const savedSource = await newSource.save();

    res.status(201).json({
      message: 'Source created successfully',
      data: savedSource
    });
  } catch (error) {
    console.error('Error creating source:', error);
    res.status(500).json({
      message: 'Failed to create source',
      error: error.message
    });
  }
};

const updateSource = async (req, res, next) => {
  try {
    const { source_id, label,
      domain,
      screenshot_urls,
      primary_language,
      category,
      subcategory,
      country,
      state,
      website_type, } =
      req.body;

    // const normalizedDomain = domain.replace(/^www\./i, '');

    // const existing = await SourceModel.findOne({ domain_name: normalizedDomain });
    // if (existing) {
    //   return res.status(409).json({
    //     message: 'Source with this domain name already exists',
    //     data: existing
    //   });
    // }

    const updateDoc = {
      $set: {
        label,
        domain_name: domain,
        screenshot_urls: screenshot_urls,
        primary_language,
        category: category,
        sub_categories: subcategory,
        pub_country: country,
        pub_state: state,
        website_type: website_type
      },
    };
    await SourceModel.updateMany({ _id: source_id }, updateDoc);
    return res.status(200).json({
      message: "Update Source Successfully!",
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: error.message });
  }
};

const getAdvancedSources = async (req, res, next) => {
  try {
    const { pageSize, page, searchValue, sortKey, sortDirection, filters } = req.body;
    const skip = (page - 1) * pageSize;
    const sort = {};
    if (sortKey) {
      sort[sortKey] = sortDirection === 'ascending' ? 1 : -1;
    } else {
      sort.createdAt = -1;
    }
    const lookupStage = {
      $lookup: {
        from: "webshotbuzz_screenshots",
        localField: "_id",
        foreignField: "source_id",
        as: "screenshots"
      }
    };

    const group = {
      $group: {
        _id: '$_id',
        label: { $first: "$label" },
        domain_name: { $first: "$domain_name" },
        category: { $first: "$category" },
        sub_categories: { $first: "$sub_categories" },
        pub_country: { $first: "$pub_country" },
        pub_state: { $first: "$pub_state" },
        primary_language: { $first: "$primary_language" },
        website_type: { $first: "$website_type" },
        screenshot_urls: { $first: "$screenshot_urls" },
        total_urls: { $sum: { $size: { $ifNull: ["$screenshot_urls", []] } } },
        total_screenshots: { $sum: { $size: { $ifNull: ["$screenshots", []] } } },
        logo: { $first: "$logo" },
        createdAt: { $first: "$createdAt" },
      },
    };

    const matchCondtions = []

    if (searchValue) {
      matchCondtions.push({
        $or: [
          { label: { $regex: searchValue, $options: "i" } },
          { domain_name: { $regex: searchValue, $options: "i" } },
        ],
      })
    }

    if (filters && typeof filters === 'object') {
      Object.entries(filters).forEach(([key, value]) => {
        if (value && value !== '') {
          matchCondtions.push({ [key]: { $regex: value, $options: "i" } })
        }
      })
    }

    const match = {
      $match: {
        $and: matchCondtions.length > 0 ? matchCondtions : [{}]
      },
    };

    const fetchSources = await SourceModel.aggregate([
      lookupStage,
      group,
      match,
      { $sort: sort },
      { $skip: skip },
      { $limit: pageSize },
    ]);

    const total = await SourceModel.aggregate([
      lookupStage,
      group,
      match,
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

const checkScreenshotUrl = async (req, res, next) => {
  try {
    const url = req.body.screenshotUrl;

    if (!url) {
      return res.status(400).json({ message: "Screenshot URL is required" });
    }

    try {
      new URL(url);
    } catch (error) {
      return res.status(400).json({ message: "Invalid URL format" });
    }

    try {
      const response = await axios.get(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/100.0.4896.127 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.9',
          'Accept-Language': 'en-US,en;q=0.9',
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache',
          'Sec-Fetch-Dest': 'document',
          'Sec-Fetch-Mode': 'navigate',
          'Sec-Fetch-Site': 'none',
          'Sec-Fetch-User': '?1'
        },
        timeout: 10000,
        maxRedirects: 5,
        validateStatus: status => status < 500
      });

      if (response.status >= 200 && response.status < 400) {
        return res.status(200).json({
          message: `${url} check success`,
          status: response.status,
          isValid: true
        });
      } else {
        return res.status(200).json({
          message: `${url} returned status ${response.status}. It may still be screenshotable.`,
          status: response.status,
          isValid: response.status === 404 ? false : true,
          warning: `Server returned status: ${response.status}`
        });
      }
    } catch (error) {
      if (error.response && error.response.status === 403) {
        return res.status(200).json({
          message: `${url} returned 403 Forbidden. It may still be capturable with Puppeteer.`,
          status: 403,
          isValid: true,
          warning: "Site may have bot protection. Try capturing anyway."
        });
      }

      if (error.code === 'ECONNABORTED') {
        return res.status(200).json({
          message: `${url} timed out, but might still be accessible with Puppeteer.`,
          isValid: true,
          warning: "Connection timed out. Try capturing anyway."
        });
      }

      if (error.code === 'ENOTFOUND') {
        return res.status(400).json({
          message: "Domain not found. Please check the URL.",
          isValid: false
        });
      }

      return res.status(200).json({
        message: `Could not validate ${url}, but will attempt screenshot capture.`,
        error: error.message,
        isValid: true,
        warning: "URL validation failed but will attempt capture"
      });
    }
  } catch (error) {
    console.error("URL check error:", error);
    return res.status(200).json({
      message: "URL validation encountered an error, but you may proceed with screenshot capture",
      error: error.message,
      isValid: true,
      warning: "Validation error occurred"
    });
  }
};

const getDetails = async (req, res, next) => {
  try {
    const { id: source_id, captureType } = req.body;

    const source = await SourceModel.findById(source_id);

    if (!source) {
      return res.status(404).json({ message: "Source not found" });
    }

    const allScreenshots = await WebshotbuzzModal.find({ source_id });

    const latestScreenshots = allScreenshots
      .sort((a, b) => b._id.getTimestamp() - a._id.getTimestamp())
      .slice(0, 5);

    const total_urls = source.screenshot_urls?.length || 0;
    const total_screenshots = allScreenshots.length;

    let success_count = 0;
    let failure_count = 0;
    allScreenshots.forEach(s => {
      if (s.success === true) success_count++;
      else if (s.success === false) failure_count++;
    });

    const collections = await CollectionModel.find({ sources: source_id });

    const collectionData = collections.map(({ sources, ...rest }) => ({
      ...rest._doc,
      szSources: sources ? sources.length : 0,
    }));

    return res.status(200).json({
      source: {
        ...source.toObject(),
        total_urls,
        allScreenshots,
        total_screenshots,
        success_count,
        failure_count,
        latest_screenshots: latestScreenshots,
        collectionData,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: error.message });
  }
};


const deleteSources = async (req, res, next) => {
  try {
    const { sids } = req.body;

    if (!sids || !Array.isArray(sids) || sids.length === 0) {
      return res.status(400).json({ message: "An array of source IDs is required" });
    }

    const screenshots = await WebshotbuzzModal.find({ source_id: { $in: sids } });

    for (const shot of screenshots) {
      if (shot.path_reference) {
        try {
          await minioClient.removeObject(BUCKET_NAME, shot.path_reference);
          console.log(`Deleted from MinIO: ${shot.path_reference}`);
        } catch (err) {
          console.error(`Failed to delete from MinIO: ${shot.path_reference}`, err.message);
        }
      }
    }

    await WebshotbuzzModal.deleteMany({ source_id: { $in: sids } });

    const sources = await SourceModel.find({ _id: { $in: sids } });

    if (sources.length !== sids.length) {
      const foundIds = sources.map(source => source.id);
      const missingIds = sids.filter(sid => !foundIds.includes(sid));
      return res.status(404).json({ message: `Source(s) not found for IDs: ${missingIds.join(', ')}` });
    }

    await SourceModel.deleteMany({ _id: { $in: sids } });

    await CollectionModel.updateMany(
      { sources: { $in: sids } },
      { $pull: { sources: { $in: sids } } }
    );

    return res.status(200).json({
      message: "Sources deleted successfully!",
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getSources,
  getAdvancedSources,
  createSource,
  updateSource,
  // getCSVData,
  getDetails,
  checkScreenshotUrl,
  deleteSources
};
