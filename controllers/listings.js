const Listing = require("../models/listing");
const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const mapToken = process.env.MAP_TOKEN;
const geoCodingClient = mbxGeocoding({ accessToken: mapToken });

module.exports.index = async (req, res) => {
    let query = req.query?.q || "";
    query = query.replace(/\+/g, " ").trim();

    let allListings

    if(query){
        allListings = await Listing.find({location: {$regex: query, $options: "i"}
        });
    } else {
        allListings = await Listing.find({})
    }

    // console.log("query:", query);
    // console.log("Listing found:", allListings);

    res.render("listings/index.ejs", { allListings });
}

module.exports.renderNewForm = (req, res) => {
    res.render("listings/new.ejs")
}

module.exports.showListing = (async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id).populate({
        path: "reviews", populate: {
            path: "author",
        },
    })
    .populate("owner");

    if (!listing) {
        req.flash("error", "Listing you requested for does not exixt!")
        return res.redirect("/listings");
    }
    res.render("listings/show.ejs", { listing });
});

module.exports.createListing = async (req, res, next) => {

    let response = await geoCodingClient.forwardGeocode({
        query: req.body.listing.location,
        limit: 1,
      })
        .send();
        console.log(response.body.features[0].geometry);
        
        

    let url = req.file.path;
    let filename = req.file.filename;
    console.log(url, "..", filename);
    const newListing = new Listing(req.body.listing);
    newListing.owner = req.user._id;
    newListing.image = {url, filename};
    // console.log(newListing);
    newListing.geometry = response.body.features[0].geometry;
    let savedListing = await newListing.save();
    console.log(savedListing);

    req.flash("success", "New Listing Created!");
    res.redirect("/listings");
}

module.exports.renderEditForm = async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id);
    if (!listing) {
        req.flash("error", "Listing you requested for does not exixt!")
        return res.redirect("/listings");
    }

    let originalImageUrl = listing.image.url.replace('/upload', '/upload/w_200');
    // originalImageUrl.replace("/upload", "/upload/h_200,w_300");
    res.render("listings/edit.ejs", { listing, originalImageUrl });
};

module.exports.updateListing = async (req, res) => {
    // if (!req.body.listing) {
    //     throw new ExpressError(400, "send valid data for listing")
    // }
    let { id } = req.params;
    let listing = await Listing.findByIdAndUpdate(id, { ...req.body.listing }, { new: true });

    if(typeof req.file !=="undefined"){
    let url = req.file.path;
    let filename = req.file.filename;
    listing.image = { url, filename };
    console.log(listing.image);
    await listing.save();
    }
    req.flash("success", "Listing Updated!");
    res.redirect(`/listings/${id}`);
};

module.exports.destroyListing = async (req, res) => {
    let { id } = req.params;
    let deletedListing = await Listing.findByIdAndDelete(id);
    console.log(deletedListing);
    req.flash("success", "Listing Deleted!");
    res.redirect("/listings");
};