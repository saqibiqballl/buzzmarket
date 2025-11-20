const {
    Schema,
    model
} = require("mongoose");

const SourceUpdation = new Schema({
   source : {
    type : String
   },
   postsPerWeek : {
    type : Number
   }
});

const SourceUpdationModal = model("PostPerWeek", SourceUpdation );  
module.exports = SourceUpdationModal;
