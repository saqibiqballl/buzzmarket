const Sentiment = require('sentiment');
const sentiment = new Sentiment();

module.exports = async function addEngagement(platform, rawPost, user) {
    let engagementRaw = 0;
    let engagementNormed = 0;
    let sentimentScore = 0;
    let sentimentComparative = 0;

    if (rawPost.text) {
        const analysis = sentiment.analyze(rawPost.text);
        sentimentScore = analysis.score;
        sentimentComparative = analysis.comparative;
    }

    switch (platform) {
        case 'twitter': {
            const {
                retweet_count,
                reply_count,
                like_count,
                quote_count,
                bookmark_count,
                impression_count
            } = rawPost.public_metrics;
            const followers_count = user?.public_metrics?.followers_count || 1;
            engagementRaw = quote_count + reply_count + retweet_count + like_count + bookmark_count + impression_count;
            engagementNormed = engagementRaw / followers_count;
            break;
        }

        default:
    }

    return {
        engagementRaw,
        engagementNormed,
        sentiment: {
            score: sentimentScore,
            comparative: sentimentComparative
        }
    };
};
