const Campground = require('../models/campground');
const ExpressError = require('../utils/ExpressError');
const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");
const mapBoxToken = process.env.MAPBOX_TOKEN;
const geocoder = mbxGeocoding({ accessToken: mapBoxToken });
const { cloudinary } = require("../cloudinary");

module.exports.index = async (req, res) => {
    const campgrounds = await Campground.find({}).populate('popupText');
    res.render('campgrounds/index', { campgrounds });
};

module.exports.renderNewForm = (req, res) => {
    res.render('campgrounds/new');
};

module.exports.createCampground = async (req, res) => {
    const geoData = await geocoder.forwardGeocode({
        query: req.body.campground.location,
        limit: 1
    }).send();

    const locationFeature = geoData.body.features[0];
    if (!locationFeature) {
        throw new ExpressError('We could not find that location. Please try a more specific place.', 400);
    }

    const campground = new Campground(req.body.campground);
    campground.geometry = locationFeature.geometry;
    campground.images = req.files.map((file) => ({
        url: file.path,
        filename: file.filename
    }));
    campground.author = req.user._id;

    await campground.save();
    req.flash('success', 'Successfully created a new campground!');
    res.redirect(`/campgrounds/${campground._id}`);
};

module.exports.showCampground = async (req, res) => {
    const campground = await Campground.findById(req.params.id).populate({
        path: 'reviews',
        populate: {
            path: 'author'
        }
    }).populate('author');

    if (!campground) {
        req.flash('error', 'Cannot find that campground!');
        return res.redirect('/campgrounds');
    }

    res.render('campgrounds/show', { campground });
};

module.exports.renderEditForm = async (req, res) => {
    const campground = await Campground.findById(req.params.id);
    if (!campground) {
        req.flash('error', 'Cannot find that campground!');
        return res.redirect('/campgrounds');
    }

    res.render('campgrounds/edit', { campground });
};

module.exports.updateCampground = async (req, res) => {
    const campground = await Campground.findById(req.params.id);
    if (!campground) {
        req.flash('error', 'Cannot find that campground!');
        return res.redirect('/campgrounds');
    }

    const geoData = await geocoder.forwardGeocode({
        query: req.body.campground.location,
        limit: 1
    }).send();

    const locationFeature = geoData.body.features[0];
    if (!locationFeature) {
        throw new ExpressError('We could not find that location. Please try a more specific place.', 400);
    }

    campground.set(req.body.campground);
    campground.geometry = locationFeature.geometry;

    const newImages = req.files.map((file) => ({
        url: file.path,
        filename: file.filename
    }));
    campground.images.push(...newImages);

    const imagesToDelete = req.body.deleteImages || [];
    if (imagesToDelete.length > 0) {
        await Promise.all(imagesToDelete.map((filename) => cloudinary.uploader.destroy(filename)));
        campground.images = campground.images.filter(
            (image) => !imagesToDelete.includes(image.filename)
        );
    }

    await campground.save();
    req.flash('success', 'Successfully updated campground!');
    res.redirect(`/campgrounds/${campground._id}`);
};

module.exports.deleteCampground = async (req, res) => {
    await Campground.findByIdAndDelete(req.params.id);
    req.flash('success', 'Successfully deleted campground');
    res.redirect('/campgrounds');
};
