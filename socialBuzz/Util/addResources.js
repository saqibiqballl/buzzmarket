const fs = require('fs');
const { parse } = require('csv-parse');
const useDebug = require('debug');
const Resources = require('../Models/resource');
const UserModel = require('../Models/user');
const path = require('path');
const pdf = require('pdf-parse')
const axios = require('axios').default;
const extractor = require('unfluff');
const cheerio = require('cheerio');
const debug = useDebug('api');
var tr = require('textrank');
const AhoCorasick = require('aho-corasick-node');
const { ALL_TOPICS } = require('./constants.js');

// Assembles Aho Corasick automatons for optimized substring search. (for searching topic keywords in resources)
async function assembleAutomatons() {
  const alltopics = await ALL_TOPICS();
  const automatons = {};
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



async function getTopics(post) {
  const automatons = await assembleAutomatons();
  const topics = Object.keys(automatons);
  const matchedTopics = [];

  // The string fields to search through
  const searchables = [
    post.content,
    // TODO add other fields!
    // FB: raw > imageText, raw >
    // IG: raw > imageText
    // Tw: if possible, the post being replied to or retweeted
  ];

  for (let i = 0; i < topics.length; i += 1) {
    const topic = topics[i];
    const automaton = automatons[topic];
    for (let j = 0; j < searchables.length; j += 1) {
      const string = searchables[j].toLowerCase(); // error here: "TypeError: Cannot read property 'toLowerCase' of undefined"
      const hits = automaton.match(string);
      if (hits.length > 0 && hits[0] !== '') matchedTopics.push(topic);
    }
  }

  return matchedTopics;
};


exports.handleResourceRequest = async (body) => {
  var {
    authoredAt,
    fetchedAt,
    author,
    name,
    url,
    type,
    topics,
    imageurl,
  } = JSON.parse(body.body);
  const { userId, orgId } = body;
  if (typeof url != 'string') {
    return { status: 400 };
  }

  const org = await UserModel.findById(orgId);
  if (!org) {
    return { status: 401 };
  }

  var html = null;
  var language = 'en';
  var content;
  var desc;
  try {
    if (type == 'website' && url) {
      // May need https://www.npmjs.com/package/after-load to load JS heavy apps, but let's see if we can get by with just axios :)
      const response = await axios.get(url);
      if (response.status === 200) {
        html = response.data;

        // Can add language versatility, extractor(html, language) where language is language's two letter code
        const data = extractor(html);

        // Fill in blank/other fields of resource data object with unfluff extractor
        desc = data.description
        if (data.author) {
          var extracted_author = data.author.toString()
        }
        author = author || extracted_author
        name = name || data.title
        authoredAt = data.date || authoredAt
        language = data.language || 'en'


        // Using cheerio to extract the main text (through p, h1...)
        const $ = cheerio.load(html);
        // This just adds some spaces between html elements
        $("*").each(function (index) {
          $(this).prepend(' ');
          $(this).append(' ');
        });
        var scraped_text = $('p, h1, h2, h3, h4, h5').text().replace(/\s{2,}/g, ' ').trim();
        // Inside main tags
        // var scraped_text = $('p, h1, h2, h3, h4, h5').text().replace(/\s{2,}/g, ' ').trim();
        content = scraped_text;
        // OPTIONAL PROCESSING W/ CHEERIO IF WANTED IN FUTURE
        /* Collect the "href" and "title" of each link and add them to an array */
        // const linkObjects = $('a');
        // const links = [];
        // linkObjects.each((index, element) => {
        //   links.push({
        //     text: $(element).text(), // get the text
        //     href: $(element).attr('href'), // get the href attribute
        //   });
        // });

        /* Get images from page */
        const images = $('img').map(function () { return $(this).attr('src'); })
        imageurl = images[0];
        var isValid = function (string) {
          let urlCheck
          try {
            urlCheck = new URL(string);
          } catch (_) {
            return false;
          }
          return urlCheck.protocol === "http:" || urlCheck.protocol === "https:";
        }
        if (!isValid(imageurl)) {
          var absURL = new URL(url);
          var newUrl = url.split(absURL.pathname);
          imageurl = newUrl[0] + imageurl;
        }

      } else {
        return { status: 400, res: "Invalid URL" }
      }
    }
  } catch (err) {
    return { status: 400, res: "Invalid URL likely" }
  }

  if (type === 'pdf' && url) {
    try {
      const response = await axios({
        method: 'GET',
        url: url,
        responseType: 'arraybuffer',
        headers: {
          'Content-Type': 'application/pdf',
          'Accept': 'application/pdf'
        }
      });

      if (response.status === 200) {
        const pdfPath = path.join(path.resolve('../assets'), 'resources', `${name}.pdf`);

        // Write the PDF file
        fs.writeFileSync(pdfPath, response.data);

        // Read and parse the PDF
        const dataBuffer = fs.readFileSync(pdfPath);
        const pdfData = await pdf(dataBuffer);
        content = pdfData.text;

        // Generate summary
        const textRank = new tr.TextRank(content);
        desc = textRank.summarizedArticle;
      }
    } catch (err) {
      debug(`Error processing PDF: ${err.message}`);
      return { status: 400, res: "Error processing PDF" };
    }
  }


  if (type === 'image' && url) {
    try {
      const response = await axios({
        method: 'GET',
        url: url,
        responseType: 'arraybuffer',
        headers: {
          'Content-Type': 'image/*',
          'Accept': 'image/*'
        }
      });

      if (response.status === 200) {
        // Get file extension from URL or default to .jpg
        const fileExtension = path.extname(url) || '.jpg';
        const imagePath = path.join(
          path.resolve('../assets'),
          'resources',
          `${name}${fileExtension}`
        );

        // Ensure directory exists
        const dir = path.dirname(imagePath);
        if (!fs.existsSync(dir)) {
          fs.mkdirSync(dir, { recursive: true });
        }

        // Write the image file
        fs.writeFileSync(imagePath, response.data);
      }
    } catch (err) {
      debug(`Error downloading image: ${err.message}`);
      // Continue execution even if image download fails
    }
  }

  if (!topics && content) {
    topics = await getTopics({ content: content });
  }

  try {
    if (!url || !name || !type || !author) {
      return { status: 500 }
    }
    const resour = await Resources.create({
      authoredAt,
      fetchedAt,
      author,
      userId,
      name,
      desc,
      url,
      type,
      topics,
      content,
      raw: html,
      language,
      imageurl
    });
    return { status: 200, resource: resour };
  } catch (err) {
    debug(`${err}`);
    return { status: 500 };
  }
}






