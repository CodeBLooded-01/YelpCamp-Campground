# YelpCamp

**Discover campgrounds. Share experiences. Find your next outdoor escape.**

YelpCamp is a full-stack campground discovery and review application built with Node.js, Express, MongoDB, and EJS. Visitors can explore campground listings, view locations on interactive maps, and read community reviews. Registered users can create listings, upload photos, and share reviews.

> **Portfolio project:** This application is provided for learning and demonstration. Bring your own MongoDB, Mapbox, and Cloudinary credentials. It has not been security-audited for production use.

## Features

- Browse campground cards and detailed campground pages.
- Register, log in, and log out using Passport local authentication.
- Create, edit, and delete campground listings with ownership checks.
- Upload and manage campground photos using Multer and Cloudinary.
- Explore campground locations using Mapbox geocoding, individual maps, and clustered maps.
- Add and delete campground reviews.
- Validate submitted data with Joi and sanitize user-provided HTML.
- Use MongoDB-backed sessions, Helmet security headers, flash messages, and MongoDB query sanitization.

## Technology

| Layer | Stack |
| --- | --- |
| Runtime | Node.js |
| Server | Express 4 |
| Views | EJS, ejs-mate |
| Database | MongoDB, Mongoose |
| Authentication | Passport, passport-local, passport-local-mongoose |
| Maps | Mapbox GL JS, Mapbox SDK |
| Image uploads | Cloudinary, Multer |
| Validation | Joi, sanitize-html |
| Security and sessions | Helmet, express-mongo-sanitize, express-session, connect-mongo |

## Project Structure

- cloudinary/ — Cloudinary client and upload storage
- controllers/ — campground, review, and user request handlers
- models/ — Mongoose models
- public/ — browser JavaScript and stylesheets
- routes/ — Express route definitions
- seeds/ — optional sample campground data generator
- tests/ — validation tests
- utils/ — async wrapper and custom error class
- views/ — EJS pages, layouts, and reusable partials
- app.js — Express application entry point
- middleware.js — authentication, ownership, and validation middleware
- schemas.js — Joi request schemas

## Getting Started

### Requirements

- Node.js 18 or later and npm
- MongoDB local instance or MongoDB Atlas database
- Mapbox access token
- Cloudinary account

### Install

Clone the repository:

    git clone https://github.com/CodeBLooded-01/YelpCamp-Campground.git
    cd YelpCamp-Campground

Install dependencies:

    npm ci

Create your local environment file:

    cp .env.example .env

On Windows PowerShell:

    Copy-Item .env.example .env

Update the values in .env with your own configuration:

| Variable | Purpose |
| --- | --- |
| PORT | Local HTTP port; defaults to 3000 |
| NODE_ENV | Use development locally and production when deployed |
| DB_URL | MongoDB connection string |
| SECRET | Long, random secret used to sign session cookies |
| MAPBOX_TOKEN | Mapbox token used for geocoding and browser maps |
| CLOUDINARY_CLOUD_NAME | Cloudinary cloud name |
| CLOUDINARY_KEY | Cloudinary API key |
| CLOUDINARY_SECRET | Cloudinary API secret |
| SEED_USER_ID | Optional MongoDB user ID used by the sample data seeder |

Keep .env private. Never commit real credentials. Use a Mapbox public token with appropriate URL restrictions; Cloudinary credentials and the session secret must remain private.

Make sure MongoDB is running, then start the app:

    npm start

Open http://localhost:3000.

## Optional Sample Data

First register a user in the application and obtain that user's MongoDB _id. Set SEED_USER_ID in .env, then run:

    npm run seed

The seed script refuses to add duplicate sample records when campground records already exist. To intentionally clear the campground collection before seeding, set CONFIRM_SEED_RESET=YES and pass the reset flag:

    CONFIRM_SEED_RESET=YES npm run seed -- --reset

**Warning:** The reset option deletes all campground documents in the database selected by DB_URL. Never use it against a database containing data you need.

The sample location list in seeds/cities.js is intentionally small and can be extended for your own demo.

## Development Commands

| Command | Description |
| --- | --- |
| npm start | Start the Express application |
| npm test | Run the automated validation tests |
| npm run check | Run Node.js syntax checks |
| npm run seed | Insert sample campground records into an empty campground collection |

## Security Notes

- A session secret is required at startup; the application does not fall back to a hardcoded secret.
- Do not commit .env files, database dumps, private keys, or service credentials.
- Configure a restricted Mapbox token for browser-side map features.
- For deployment, use HTTPS, set NODE_ENV=production, and configure the trusted proxy for your hosting platform.
- Review and update dependencies before deployment. This project uses an older Express/Mongoose dependency set and has not undergone a production security audit.

## Roadmap Ideas

- Add route and controller integration tests.
- Introduce pagination and campground filtering.
- Improve account recovery and profile management.
- Add accessibility checks and a dependency/security review.

---

**Author:** Manan Sankhla  
**License:** ISC
