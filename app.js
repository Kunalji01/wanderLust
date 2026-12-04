const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const Listing = require("./models/listing.js");
const methodOverride = require('method-override');
const ejsMate = require("ejs-mate");
const wrapAsync = require("./utils/wrapAsync.js");
const ExpressError = require("./utils/ExpressError.js");
const {listingSchema, reviewSchema} = require("./schema.js");
const Review = require('./models/review.js');


const app = express();

app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.engine("ejs", ejsMate);
app.use(express.static(path.join(__dirname, "public")));

main().then(() => {
    console.log("success");
}).catch((err) => {
    console.log(err);
});

async function main() {
    await mongoose.connect('mongodb://127.0.0.1:27017/wanderlust');
}
app.get("/", (req, res) => {
    res.send("working");
});

const validateListing = (req,res,next)=>{
    let {error} = listingSchema.validate(req.body);
    
    if(error){
        throw new ExpressError(400,error)
    }else{
        next();
    }
}
const validateReview = (req,res,next)=>{
    let {error} = reviewSchema.validate(req.body);
    
    if(error){
        throw new ExpressError(400,error)
    }else{
        next();
    }
}

// app.get("/testSample", async(req,res)=>{
//     let sampleData = new Listing({
//         title : "My new Villa",
//         description : "By the beach",
//         price : 1000,
//         location :"Calanguate,Goa",
//         country : "India",
//     });

//     await sampleData.save();
//     console.log("saved data");
//     res.send("data saved");
// });


// index route

app.get("/listings",  wrapAsync(async (req, res) => {
    let allListing = await Listing.find();
    res.render("listings/index.ejs", { allListing });

}));
// new route

app.get("/listings/new", (req, res) => {
    res.render("listings/new.ejs");
})

// show route

app.get("/listings/:id",  wrapAsync(async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id).populate("reviews");
    // console.log(listing);

    res.render("listings/show.ejs", { listing });
}));



// create route 
app.post("/listings",validateListing, wrapAsync(async (req, res, next) => {
    
    let listing = req.body;
    await Listing.insertMany(listing);
    res.redirect("/listings")
    
}));

// edit route 

app.get("/listings/:id/edit", wrapAsync(async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id);
    res.render("listings/edit.ejs", { listing });
}));

// update route 

app.put("/listings/:id",validateListing, wrapAsync(async (req, res) => {
    let { id } = req.params;
    let listing = req.body;
    await Listing.findByIdAndUpdate(id, listing);
    res.redirect(`/listings/${id}`);
}));

// delete route 

app.delete("/listings/:id",  wrapAsync(async (req, res) => {
    let { id } = req.params;
    await Listing.findByIdAndDelete(id);
    res.redirect("/listings");
}));

// Review

app.post("/listings/:id/review",validateReview , wrapAsync(async(req,res)=>{
    let {id} = req.params;
    let listing = await Listing.findById(id);
    let newReview = new Review(req.body.review)

    listing.reviews.push(newReview);

    await newReview.save();
    await listing.save();
    
    res.redirect(`/listings/${id}`)


}))

// delete review

app.delete("/listings/:id/reviews/:reviewID", wrapAsync(async(req,res)=>{
    let {id, reviewID} = req.params;

    await Listing.findByIdAndUpdate(id,{$pull : {reviews : reviewID}});
    await Review.findByIdAndDelete(reviewID);

    res.redirect(`/listings/${id}`)
}))

app.all("/{*splat}",(req,res,next)=>{
    next(new ExpressError(404,"Page Not Found!"));
});

app.use((err, req, res, next) => {
    let {statusCode = 500,message = "Something went wrong"} = err;
    res.status(statusCode).render("error.ejs",{message});
})

app.listen(8080, () => {
    console.log("Listening");
})