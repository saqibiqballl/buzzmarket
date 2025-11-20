const CollectionModel = require('../../Models/Collection'); 

// Create a new collection
const createCollection = async (req, res, next) => {
    try {
        const { name, description, sources } = req.body;

        const newCollection = {
            name,
            description,
            sources
        };

        const addedCollection = await CollectionModel.create(newCollection);

        return res.status(200).json({ success: true ,  message: "Collection Created", collection: addedCollection });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false ,  message: error.message });
    }
};

// Delete a collection
const deleteCollection = async (req, res, next) => {
    try {
        const { Cid } = req.params;

        const collection = await CollectionModel.findByIdAndDelete(Cid);
        if(!collection){
            return res.status(404).json({ success: false , message: "No such Collection Found" });
        }

        return res.status(200).json({ success: true , message: "Collection Deleted" });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false , message: error.message });
    }
};

// Update a collection
const updateCollection = async (req, res, next) => {
    try {
        const { Cid } = req.params;
        const updates = req.body;

        const updatedCollection = await CollectionModel.findByIdAndUpdate(Cid, updates, { new: true });

        return res.status(200).json({ success: true ,  message: "Collection Updated", collection: updatedCollection });
    } catch (error) {
        console.error(error);
        return res.status(500).json({success: false ,  message: error.message });
    }
};

// Fetch all collections
const getCollections = async (req, res, next) => {
    try {
        const allCollections = await CollectionModel.find();

        return res.status(200).json({ message: "Collections Fetched Successfully", collections: allCollections });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: error.message });
    }
};

// Fetch a single collection by ID
const getOneCollection = async (req, res, next) => {
    try {
        const { Cid } = req.params;
        
        const collection = await CollectionModel.findById(Cid);

        if (!collection) {
            return res.status(404).json({ message: "Collection Not Found" });
        }

        return res.status(200).json({ message: "Collection Fetched Successfully", collection : collection });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createCollection,
    deleteCollection,
    updateCollection,
    getCollections,
    getOneCollection
};

