
async function isVideoInEnglish(text) {
    const { franc } = await import('franc');
    const langCode3 = franc(text);

    try {
        if (langCode3 === 'eng') {
            return true;
        } else {
            return false;
        }
    } catch (error) {
        console.error('Error detecting language:', error.message);
        return false;
    }
}

module.exports = {
    isVideoInEnglish
};
