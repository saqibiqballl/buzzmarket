const analysis_content_Model = require('../../Models/Analysis_Content/index')
const analysis_Keywords_Model = require('../../Models/Analysis_Keywords/index')

const getAnalysisContent = async (req, res, next) => {
    try {
        
        const analysis_content = await analysis_content_Model.find().limit(10)
          

        return res.status(200).json({ 
            success: true,
            message: "content for analysis Fetched Successfully", 
            analysis_content: analysis_content 
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ 
            success: false,
            message: error.message });
    }

}

const filterAnalysisContent = async (req, res, next) => {
    try {
        const { sources, years, pub_countries, pub_states, media_types } = req.body;

        const filters = {};

        if (sources.length > 0) filters.source = { $in: sources };
        if (years.length > 0) filters.year = { $in: years };
        if (pub_countries.length > 0) filters.pub_country = { $in: pub_countries };
        if (pub_states.length > 0) filters.pub_state = { $in: pub_states };
        if (media_types.length > 0) filters.media_type = { $in: media_types };

        const analysis_content = await analysis_content_Model.find(filters);

        return res.status(200).json({ 
            success: true,
            message: "Filtered content for analysis fetched successfully", 
            analysis_content: analysis_content 
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
             message: error.message });
    }
}

const filterAnalysisKeyword = async (req, res, next) => {
    try {
        const { sources, years, pub_countries, pub_states, media_types } = req.body;

        const filters = {};

        if (sources.length > 0) filters.source = { $in: sources };
        if (years.length > 0) filters.year = { $in: years };
        if (pub_countries.length > 0) filters.pub_country = { $in: pub_countries };
        if (pub_states.length > 0) filters.pub_state = { $in: pub_states };
        if (media_types.length > 0) filters.media_type = { $in: media_types };

        const analysis_keywords = await analysis_Keywords_Model.find(filters);

        return res.status(200).json({ 
            success: true,
            message: "Filtered Keywords for analysis fetched successfully", 
            analysis_content: analysis_keywords 
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ 
            success: false,
            message: error.message });
    }
}


const getAnalysiskeywords = async (req, res, next) => {
    try {
        
        const analysis_keywords = await analysis_Keywords_Model.find().limit(2)
          

        return res.status(200).json({ 
            success: true,
            message: "keywords for analysis Fetched Successfully", 
            analysis_keywords: analysis_keywords 
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({  
            success: false,
            message: error.message });

    }

}

const getCountriesAndStates = async (req, res, next) => {
    try {
        
        const countries_and_states = await analysis_content_Model.aggregate([
            {
                $group: {
                    _id: "$pub_country",
                    states: { $addToSet: "$pub_state" }
                }
            },
            {
                $project: {
                    _id: 0,
                    country: "$_id",
                    states: 1
                }
            }
        ]);
          

        return res.status(200).json({ 
            success: true,
            message: "Fetched Successfully", 
            countries_and_states: countries_and_states 
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
             message: error.message });
    }

}

module.exports = {
    getAnalysisContent,
    getAnalysiskeywords,
    getCountriesAndStates,
    filterAnalysisContent,
    filterAnalysisKeyword
};