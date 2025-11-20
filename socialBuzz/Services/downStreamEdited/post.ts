class SocialMediaPost {
  authoredAt;

  fetchedAt;

  author;

  url;

  platform;

  platformID;

  keywords;

  topics;

  sentiment;

  content;

  raw;

  tags;

  fetchSettingId;

  constructor(options) {
    this.authoredAt = options.authoredAt;
    this.fetchedAt = options.fetchedAt;
    this.author = options.author;
    this.url = options.url;
    this.platform = options.platform;
    this.platformID = options.platformID;
    this.keywords = options.keywords || [];
    this.topics = options.topics || [];
    this.content = options.content;
    this.raw = options.raw;
    this.sentiment = options.sentiment || 0;
    this.fetchSettingId = options.fetchSettingId || null;
  }

  getTimestamp() {
    return this.authoredAt;
  }
}

module.exports = { SocialMediaPost };
