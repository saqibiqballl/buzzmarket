const axios = require('axios');
const mongoose = require("mongoose");
const Category = require('../Models/Categories');

module.exports.initCategoriesAndSubCategories = async function initCategoriesAndSubCategories() {
    const MongoClient = mongoose.connection.client;
    const database = MongoClient.db('marketradar');
    const categoriesCollection = database.collection("categories");
    try {
        const response = await axios.get('https://mediadir.eventassay.com/api/v1/featured_categories');
        const data = response.data.data;

        await Category.deleteMany({});

        const categories = data.map(item => ({
            category: item.category,
            subCategories: item.subcategories.map(sub => sub.subcategory)
        }));

        await Category.insertMany(categories);
        await categoriesCollection.insertMany(categories);
        console.log('Categories initialized successfully.');

    } catch (err) {
        console.error('Error initializing categories:', err.message);
    }
}