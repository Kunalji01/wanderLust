const express = require('express');
const router = express.Router({mergeParams : true});
const Review = require('../models/review.js');
const {reviewSchema} = require("../schema.js");
const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const Listing = require("../models/listing.js");


const validateReview = (req,res,next)=>{
    let {error} = reviewSchema.validate(req.body);
    
    if(error){
        throw new ExpressError(400,error)
    }else{
        next();
    }
}


// Review

router.post("/",validateReview , wrapAsync(async(req,res)=>{
    let {id} = req.params;
    let listing = await Listing.findById(id);
    let newReview = new Review(req.body.review)

    listing.reviews.push(newReview);

    await newReview.save();
    await listing.save();
    req.flash("success","Review Added successfully");
    
    res.redirect(`/listings/${id}`)


}))

// delete review

router.delete("/:reviewID", wrapAsync(async(req,res)=>{
    let {id, reviewID} = req.params;

    await Listing.findByIdAndUpdate(id,{$pull : {reviews : reviewID}});
    await Review.findByIdAndDelete(reviewID);
    req.flash("success","Review deleted successfully");

    res.redirect(`/listings/${id}`)
}))
module.exports = router;