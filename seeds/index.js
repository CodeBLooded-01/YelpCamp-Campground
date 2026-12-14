require('dotenv').config();

const mongoose = require('mongoose');
const cities = require('./cities');
const { places, descriptors } = require('./seedHelpers');
const Campground = require('../models/campground');

const dbUrl = process.env.DB_URL || 'mongodb://127.0.0.1:27017/yelpcamp';
const authorId = process.env.SEED_USER_ID;
const shouldReset = process.argv.includes('--reset');

const sample = (items) => items[Math.floor(Math.random() * items.length)];

async function seedDB() {
    if (!mongoose.Types.ObjectId.isValid(authorId)) {
        throw new Error('Set SEED_USER_ID to the MongoDB _id of an existing user before seeding.');
    }

    if (shouldReset && process.env.CONFIRM_SEED_RESET !== 'YES') {
        throw new Error('Reset not confirmed. Set CONFIRM_SEED_RESET=YES as well as passing --reset.');
    }

    const existingCount = await Campground.countDocuments();
    if (existingCount > 0 && !shouldReset) {
        throw new Error(`The database already contains ${existingCount} campground(s). Refusing to add duplicate sample data. Use --reset with CONFIRM_SEED_RESET=YES only when you intend to delete them.`);
    }

    if (shouldReset) {
        await Campground.deleteMany({});
    }

    const sampleCampgrounds = [];
    for (let i = 0; i < 100; i++) {
        const city = sample(cities);
        sampleCampgrounds.push({
            author: authorId,
            location: `${city.city}, ${city.state}`,
            title: `${sample(descriptors)} ${sample(places)}`,
            description: 'A sample campground entry created by the YelpCamp seed script.',
            price: Math.floor(Math.random() * 20) + 10,
            geometry: {
                type: 'Point',
                coordinates: [city.longitude, city.latitude]
            },
            images: [
                {
                    url: 'https://res.cloudinary.com/douqbebwk/image/upload/v1600060601/YelpCamp/ahfnenvca4tha00h2ubt.png',
                    filename: 'YelpCamp/ahfnenvca4tha00h2ubt'
                },
                {
                    url: 'https://res.cloudinary.com/douqbebwk/image/upload/v1600060601/YelpCamp/ruyoaxgf72nzpi4y6cdi.png',
                    filename: 'YelpCamp/ruyoaxgf72nzpi4y6cdi'
                }
            ]
        });
    }

    await Campground.insertMany(sampleCampgrounds);
    console.log(`Inserted ${sampleCampgrounds.length} sample campground records.`);
}

async function main() {
    try {
        await mongoose.connect(dbUrl, {
            useNewUrlParser: true,
            useUnifiedTopology: true
        });
        console.log('Database connected');
        await seedDB();
    } catch (error) {
        console.error('Seeding failed:', error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.connection.close();
    }
}

main();
