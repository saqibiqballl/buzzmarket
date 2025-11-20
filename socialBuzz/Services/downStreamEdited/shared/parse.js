const { SocialMediaPost } = require("../post.ts");
const { socialBuzzPlatforms } = require("../../../Util/constants");
const addEngagement = require("../hooks/engagement");
const natural = require("natural");
const nlp = require("compromise");
const lda = require("lda");
const AhoCorasick = require('aho-corasick-node');

/**
 * Parse a raw Twitter post into a SocialMediaPost.
 */

async function assembleAutomatons(alltopics) {
  var automatons = {};
  const topics = alltopics.map((ele) => { return Object.keys(ele)[0] });
  for (let i = 0; i < topics.length; i += 1) {
    const topic = topics[i];
    const keywords = alltopics[i][topic];
    const builder = AhoCorasick.builder();
    keywords.forEach((k) => builder.add(k.toLowerCase()));
    const automaton = builder.build();
    automatons[topic] = automaton;
  }
  return automatons;
}


async function parse(rawPost, uniqueincludes, projectId, projectTopics, projectKeywords) {
  let places = [];
  let media = [];

  // console.log('Parsing raw post:', rawPost);

  const user = uniqueincludes.users.find(
    (u) => u.id.toString() === rawPost.author_id.toString()
  );

  if (rawPost?.attachments?.media_keys) {
    media = uniqueincludes.media.filter((m) =>
      rawPost.attachments.media_keys.includes(m.media_key)
    );
  }

  if (rawPost?.geo?.place_id) {
    const place = uniqueincludes.places?.find(
      (p) => p.id.toString() === rawPost.geo.place_id.toString()
    );
    if (place) {
      places = [place];
    }
  }

  const now = new Date();
  const author = user ? user.username : null;
  const authoredAt = new Date(rawPost.created_at);
  const url = `https://twitter.com/${author}/status/${rawPost.id}`;

  // <------keywords extraction------->
  const matchedKeywords = [];
  projectKeywords.map((value) => {
    if (value.split(" ").length > 1) {
      let count = 0;
      value.split(" ").map((val) => {
        if (rawPost.text.toLowerCase().indexOf(val.toLowerCase()) !== -1) {
          count++;
        }
      });
      if (count > 1) {
        matchedKeywords.push(value);
      }
    } else {
      if (rawPost.text.includes(value)) {
        matchedKeywords.push(value);
      }
    }
  });

  // var keywords = rawPost?.keywords ?? [];
  // if (!Array.isArray(rawPost.keywords) || rawPost.keywords.length === 0) {
  //   const doc = nlp(rawPost.text);
  //   const hashtags = rawPost.text.match(/#[\w]+/g) || [];
  //   const nouns = doc.nouns().out('array');
  //   const verbs = doc.verbs().out('array');
  //   keywords = [...new Set([...hashtags, ...nouns, ...verbs])];
  // }

  // <------ topics extraction using AhoCorasick ------>
  const automatons = await assembleAutomatons(projectTopics);
  const topics = Object.keys(automatons);
  const matchedTopics = [];
  const searchables = [
    rawPost.text
  ];
  for (let i = 0; i < topics?.length; i += 1) {
    const topic = topics[i] || "";
    const automaton = automatons[topic];
    for (let j = 0; j < searchables?.length; j += 1) {
      const string = searchables[j].toLowerCase();
      const hits = automaton.match(string);
      if (hits.length > 0 && hits[0] !== '') matchedTopics.push(topic);
    }
  }

  // var topics = rawPost?.topics ?? [];
  // if (!Array.isArray(rawPost.topics) || rawPost.topics.length === 0) {
  //   const cleanedText = rawPost.text.replace(/#[\w]+/g, '');
  //   const document = cleanedText.match(/[^\.!\?]+[\.!\?]+/g) || [cleanedText];
  //   const ldaTopics = lda(document, 1, 5);
  //   topics = ldaTopics.length > 0 ? ldaTopics[0].map(t => t.term) : [];
  // }

  const { engagementRaw, engagementNormed, sentiment } = await addEngagement(socialBuzzPlatforms.Twitter, rawPost, user)

  return new SocialMediaPost({
    authoredAt,
    fetchedAt: now,
    author,
    content: rawPost.text,
    url,
    platform: socialBuzzPlatforms.Twitter,
    platformID: rawPost.id,
    keywords: matchedKeywords,
    topics: matchedTopics,
    engagementRaw,
    engagementNormed,
    sentiment: sentiment.score,
    fetchSettingId: projectId,
    raw: {
      post: rawPost,
      user,
      media,
      places
    },
  });
}

module.exports = parse;

