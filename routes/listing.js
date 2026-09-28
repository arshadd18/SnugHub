const express = require("express");
const router = express.Router();

const wrapAsync = require("../utils/wrapAsync");
const ExpressError = require("../utils/ExpressError");
const { listingSchema } = require("../schema");
const listingController = require("../controllers/listings");
const { isLoggedIn, isOwner } = require("../middleware");

const multer = require("multer");
const { storage } = require("../cloudconfig");
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

const validateListing = (req, res, next) => {
    const { error } = listingSchema.validate(req.body);

    if (error) {
        let errMsg = error.details.map((el) => el.message).join(", ");
        throw new ExpressError(400, errMsg);
    }

    next();
};

// INDEX
router.get(
    "/",
    wrapAsync(listingController.index)
);

// NEW
router.get(
    "/new",
    isLoggedIn,
    listingController.renderNewForm
);

// SHOW
router.get(
    "/:id",
    wrapAsync(listingController.showListing)
);

// CREATE
router.post(
    "/",
    isLoggedIn,
    upload.single("listing[image]"),
    validateListing,
    wrapAsync(listingController.createListing)
);

// EDIT
router.get(
    "/:id/edit",
    isLoggedIn,
    isOwner,
    wrapAsync(listingController.renderEditForm)
);

// UPDATE
router.put(
    "/:id",
    isLoggedIn,
    isOwner,
    upload.single("listing[image]"),
    validateListing,
    wrapAsync(listingController.updateListing)
);

// DELETE
router.delete(
    "/:id",
    isLoggedIn,
    isOwner,
    wrapAsync(listingController.destroyListing)
);

module.exports = router;
