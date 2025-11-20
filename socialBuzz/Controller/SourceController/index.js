const SourceModel = require('../../Models/Sources');

const CreateSources = async (req, res, next) => {
    try {
        const { source_id, domain, language, locale, categories } = req.body;

        const data = {
            source_id,
            domain,
            language,
            locale: locale || null,
            categories: categories || null,
        };

        // Await the result of the async function
        const AddSource = await SourceModel.create(data);

        // Send a combined response as JSON
        return res.status(200).json({ message: "Source Added", source: AddSource });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: error.message });
    }
};




const getSources = async(req,res,next) => {
        try {
            const fetchSources = await SourceModel.find()
            console.log("fetchSources", fetchSources)
            return res.status(200).json({ message: "Sources Successfully Fetched", source: fetchSources });
        } catch (error) {
            console.error(error)
            return res.status(500).json({ message: error.message });
        }
}

const getOneSource = async(req,res,next) => {
    try {
        const fetchedSource = await SourceModel.findById(req.params.sid)
        return res.status(200).json({ message: "Source Successfully Fetched", source: fetchedSource });
    } catch (error) {
        console.error(error)
        return res.status(500).json({ message: error.message });
    }
}

module.exports = {
    CreateSources,
    getSources,
    getOneSource
}