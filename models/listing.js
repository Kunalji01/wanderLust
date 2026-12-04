const mongoose = require('mongoose');
const Schema = mongoose.Schema

const listingSchema = new Schema({
    title :{
        type : String,
    },
    description :{
        type : String,
    },
    image : {
        type :String,
        default : "https://unsplash.com/photos/wooden-balcony-overlooking-autumn-lake-c_ETvJjiDtU",
        set : (v)=> v ===""?"https://unsplash.com/photos/wooden-balcony-overlooking-autumn-lake-c_ETvJjiDtU" :v
    },
    price :{
        type : Number,
        required : true,
    },
    location :{
        type : String,
    },
    country :{
        type : String,
    },
    reviews : [{
        type  : Schema.Types.ObjectId,
        ref : "Review",
    }]
});

const Listing = new mongoose.model("Listing", listingSchema);

module.exports = Listing;