/**
 * Constant values used across several parts of the dashboard.
 */
const fs = require('fs');
const util = require('util');
const ConstantModel = require('../Models/Constant/index');

// A list of keywords passed to social media API's in order
const readFileAsync = util.promisify(fs.readFile);



const filePath = "Util/constants.json"


const getData = async () => {
  try {
    var keywords = []
    var topics = {}
    var fetchSettingId = ""

    const constants = await ConstantModel.findOne({ id: 1 });
    let jsonData = JSON.stringify({});
    if (constants == undefined) {
      jsonData = JSON.parse(await readFileAsync(filePath, 'utf8'));
    } else {
      jsonData = JSON.parse(constants.data);
    }

    // // Modify the JSON data
    topics = jsonData.topics;
    keywords = jsonData.keywords;
    fetchSettingId = jsonData.fetchSettingId;
    start_time = jsonData.start_time;
    end_time = jsonData.end_time;
    return { topics, keywords, fetchSettingId, };
  } catch (parseErr) {
    console.error('Error parsing the JSON data:', parseErr);
    return { topics, keywords, fetchSettingId, start_time, end_time };
  }

}


exports.ALL_TOPICS = async () => {
  const { topics } = await getData();
  return topics;
}


const lngISO = [
  { code: 'en', name: 'English' },
  { code: 'de', name: 'German' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'it', name: 'Italian' },
  { code: 'pt', name: 'Portuguese' },
  { code: 'ru', name: 'Russian' },
  { code: 'zh', name: 'Chinese' },
  { code: 'ja', name: 'Japanese' },
  { code: 'ko', name: 'Korean' },
  { code: 'ar', name: 'Arabic' },
  { code: 'hi', name: 'Hindi' },
  { code: 'bn', name: 'Bengali' },
  { code: 'ur', name: 'Urdu' },
  { code: 'tr', name: 'Turkish' },
  { code: 'nl', name: 'Dutch' },
  { code: 'sv', name: 'Swedish' },
  { code: 'fi', name: 'Finnish' },
  { code: 'no', name: 'Norwegian' },
  { code: 'da', name: 'Danish' },
  { code: 'pl', name: 'Polish' },
  { code: 'cs', name: 'Czech' },
  { code: 'el', name: 'Greek' },
  { code: 'he', name: 'Hebrew' },
  { code: 'th', name: 'Thai' },
  { code: 'vi', name: 'Vietnamese' },
  { code: 'id', name: 'Indonesian' },
  { code: 'ro', name: 'Romanian' },
  { code: 'hu', name: 'Hungarian' },
  { code: 'uk', name: 'Ukrainian' }
];


const lngISOCodes = lngISO.map((ele) => {
  return ele.code;
});

const socialBuzzPlatforms = {
  Twitter: 'twitter',
}

module.exports = {
  lngISOCodes,
  socialBuzzPlatforms
};