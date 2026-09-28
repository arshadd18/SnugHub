const Listing = require("../models/listings");
const Review = require("../models/reviews");
const ExpressError = require("../utils/ExpressError");
const { cloudinary } = require("../cloudconfig");

// ===================== INDEX =====================

module.exports.index = async (req, res) => {
    const query = (req.query.q || "").trim();
    const filter = query ? { $or: [
        { title: { $regex: query, $options: "i" } },
        { location: { $regex: query, $options: "i" } },
        { country: { $regex: query, $options: "i" } },
    ] } : {};
    const allListings = await Listing.find(filter).sort({ _id: -1 });
    res.render("listings/index.ejs", { allListings, query });
};

// ===================== NEW =====================

module.exports.renderNewForm = (req, res) => {
    res.render("listings/new.ejs");
};

// ===================== SHOW =====================

module.exports.showListing = async (req, res) => {
    const { id } = req.params;

    const listing = await Listing.findById(id)
        .populate({
            path: "reviews",
            populate: {
                path: "author",
            },
        })
        .populate("owner");

    if (!listing) {
        req.flash("error", "Listing you requested does not exist!");
        return res.redirect("/listings");
    }

    res.render("listings/show.ejs", { listing });
};

// ===================== CREATE =====================

module.exports.createListing = async (req, res) => {
    const newListing = new Listing(req.body.listing);

    newListing.owner = req.user._id;

    if (req.file) {
        newListing.image = {
            url: req.file.path,
            filename: req.file.filename,
        };
    }

    await newListing.save();

    req.flash("success", "New Listing Created!");
    res.redirect("/listings");
};

// ===================== EDIT =====================

module.exports.renderEditForm = async (req, res) => {
    const { id } = req.params;

    const listing = await Listing.findById(id);

    if (!listing) {
        req.flash("error", "Listing you requested does not exist!");
        return res.redirect("/listings");
    }

    res.render("listings/edit.ejs", { listing });
};

// ===================== UPDATE =====================

module.exports.updateListing = async (req, res) => {
    const { id } = req.params;

    let listing = await Listing.findByIdAndUpdate(
        id,
        { ...req.body.listing },
        {
            new: true,
            runValidators: true,
        }
    );

    if (!listing) {
        throw new ExpressError(404, "Listing not found!");
    }

    if (req.file) {
        // Delete previous Cloudinary image
        if (
            listing.image &&
            listing.image.filename &&
            listing.image.filename !== "listingimage"
        ) {
            await cloudinary.uploader.destroy(listing.image.filename);
        }

        // Save new Cloudinary image
        listing.image = {
            url: req.file.path,
            filename: req.file.filename,
        };

        await listing.save();
    }

    req.flash("success", "Listing Updated Successfully!");

    res.redirect(`/listings/${listing._id}`);
};

// ===================== DELETE =====================

module.exports.destroyListing = async (req, res) => {
    const { id } = req.params;

    const listing = await Listing.findById(id);

    if (!listing) {
        throw new ExpressError(404, "Listing not found!");
    }

    // Delete Cloudinary image
    if (
        listing.image &&
        listing.image.filename &&
        listing.image.filename !== "listingimage"
    ) {
        await cloudinary.uploader.destroy(listing.image.filename);
    }

    await Listing.findByIdAndDelete(id);
    await Review.deleteMany({ _id: { $in: listing.reviews } });

    req.flash("success", "Listing Deleted Successfully!");

    res.redirect("/listings");
};
