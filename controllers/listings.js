




const Listing = require("../models/listing");

// MAPBOX GEOCODING CODE
const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");

const mapToken = process.env.MAP_TOKEN;

const geocodingClient = mbxGeocoding({
    accessToken: mapToken
});


// INDEX ROUTE + SEARCH FUNCTIONALITY
module.exports.index = async (req, res) => {

    let { search } = req.query;

    let filter = {};

    if (search && search.trim() !== "") {

        let searchRegex = new RegExp(
            search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
            "i"
        );

        filter = {
            $or: [
                { title: searchRegex },
                { location: searchRegex },
                { country: searchRegex }
            ]
        };
    }

    const allListings = await Listing.find(filter);

    res.render("listings/index.ejs", {
        allListings,
        search
    });
};


// NEW ROUTE
module.exports.renderNewForm = (req, res) => {
    console.log(req.user);
    res.render("listings/new.ejs");
};


// SHOW ROUTE
module.exports.showListing = async (req, res) => {

    let { id } = req.params;

    const listing = await Listing.findById(id)
        .populate({
            path: "reviews",
            populate: {
                path: "author",
            },
        })
        .populate("owner");

    if (!listing) {
        req.flash("error", "Listing you requested for does not exist!");
        return res.redirect("/listings");
    }

    console.log(listing);

    res.render("listings/show.ejs", { listing });
};


// CREATE ROUTE
module.exports.createListing = async (req, res, next) => {

    if (!req.file) {
        req.flash("error", "Please upload a listing image!");
        return res.redirect("/listings/new");
    }

    // GEOCODING CODE
    let response = await geocodingClient
        .forwardGeocode({
            query: req.body.listing.location,
            limit: 1,
        })
        .send();

    if (!response.body.features.length) {
        req.flash("error", "Please enter a valid location!");
        return res.redirect("/listings/new");
    }

    // IMAGE CODE
    let url = req.file.path;
    let filename = req.file.filename;

    console.log(url, "..", filename);

    const newListing = new Listing(req.body.listing);

    newListing.owner = req.user._id;
    newListing.image = { url, filename };

    // GEOMETRY CODE
    newListing.geometry = response.body.features[0].geometry;

    // SAVE LISTING
    let savedListing = await newListing.save();

    console.log(savedListing);

    req.flash("success", "New Listing Created!");
    res.redirect("/listings");
};


// EDIT FORM ROUTE
module.exports.renderEditform = async (req, res) => {

    let { id } = req.params;

    const listing = await Listing.findById(id);

    if (!listing) {
        req.flash("error", "Listing you requested for does not exist!");
        return res.redirect("/listings");
    }

    let originalImageUrl = listing.image.url;

    originalImageUrl = originalImageUrl.replace(
        "/upload",
        "/upload/h_300,w_250"
    );

    res.render("listings/edit.ejs", {
        listing,
        originalImageUrl
    });
};


// UPDATE ROUTE
module.exports.updateListing = async (req, res) => {

    let { id } = req.params;

    let listing = await Listing.findByIdAndUpdate(
        id,
        { ...req.body.listing }
    );

    if (typeof req.file !== "undefined") {

        let url = req.file.path;
        let filename = req.file.filename;

        listing.image = { url, filename };

        await listing.save();
    }

    req.flash("success", "Listing Updated!");

    res.redirect(`/listings/${id}`);
};


// DELETE ROUTE
module.exports.destroyListing = async (req, res) => {

    let { id } = req.params;

    let deletedListing = await Listing.findByIdAndDelete(id);

    console.log(deletedListing);

    req.flash("success", "Listing Deleted!");

    res.redirect("/listings");
};
