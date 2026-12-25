const express = require('express');
const router = express.Router();
const {listingSchema} = require("../schema.js");
const wrapAsync = require("../utils/wrapAsync.js");
const Listing = require("../models/listing.js");
const ExpressError = require("../utils/ExpressError.js");
const {isLoggedIn} = require("../middleware.js");


const validateListing = (req,res,next)=>{
    let {error} = listingSchema.validate(req.body);
    
    if(error){
        throw new ExpressError(400,error)
    }else{
        next();
    }
}


// index route

router.get("/",  wrapAsync(async (req, res) => {
    let allListing = await Listing.find();
    res.render("listings/index.ejs", { allListing });

}));
// new route

router.get("/new",isLoggedIn, (req, res) => {
    
    res.render("listings/new.ejs");
})

// show route

router.get("/:id",  wrapAsync(async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id).populate("reviews");
    // console.log(listing);
    if(!listing){
        req.flash("error","Listing does not exist");
        res.redirect("/listings");
    }
    else res.render("listings/show.ejs", { listing });
}));



// create route 
router.post("/",validateListing,isLoggedIn, wrapAsync(async (req, res, next) => {
    
    let listing = req.body;
    await Listing.insertMany(listing);
    req.flash("success","New Listing added Succcessfully");
    res.redirect("/listings")
    
}));

// edit route 

router.get("/:id/edit",isLoggedIn, wrapAsync(async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id);
    if(!listing){
        req.flash("error","Listing does not exist");
        res.redirect("/listings");
    }
    else res.render("listings/edit.ejs", { listing });
}));

// update route 

router.put("/:id",validateListing,isLoggedIn, wrapAsync(async (req, res) => {
    let { id } = req.params;
    let listing = req.body;
    await Listing.findByIdAndUpdate(id, listing);
    req.flash("success","Updated Succcessfully");   
    res.redirect(`/listings/${id}`);
}));

// delete route 

router.delete("/:id",isLoggedIn,  wrapAsync(async (req, res) => {
    let { id } = req.params;
    await Listing.findByIdAndDelete(id);
    req.flash("success","Listing deleted Succcessfully");

    res.redirect("/listings");
}));

module.exports = router;