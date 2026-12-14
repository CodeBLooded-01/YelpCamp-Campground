# YelpCamp Architecture Notes

This document explains the application's main request paths and the responsibility of each layer.

## High-Level Components

```text
Browser
  |
  | HTTP requests / EJS pages / browser-side Mapbox scripts
  v
Express application (app.js)
  |
  +--> Routes
  |      |
  |      +--> Authentication and ownership middleware
  |      +--> Joi request validation
  |      |
  |      v
  +--> Controllers
  |      |
  |      +--> Mongoose models ------> MongoDB
  |      |
  |      +--> Multer storage ------> Cloudinary
  |      |
  |      +--> Mapbox Geocoding ----> GeoJSON coordinates stored on campground
  |
  +--> EJS views and shared partials
```

## Request Lifecycle

1. Express parses the request and applies session, flash-message, security-header, and MongoDB query-sanitization middleware.
2. Passport restores the authenticated user from the session when one exists.
3. A route applies the relevant authentication and ownership checks.
4. Joi validates campground or review input before the controller writes data.
5. The controller coordinates database operations and any external service calls.
6. The controller redirects to a page and uses flash messages to report the outcome.
7. Asynchronous route handlers are wrapped so rejected promises reach the Express error handler.

## Main Data Relationships

- A user can author multiple campgrounds.
- A campground stores its author, images, GeoJSON point, and references to reviews.
- A review stores its author and belongs to a campground through the campground's review-reference array.
- Deleting a campground also removes its associated review documents through a Mongoose post-delete hook.

## External Services

### MongoDB

Stores users, campground records, reviews, and server-side sessions. The application connects before opening the HTTP listener.

### Cloudinary

Multer forwards campground image uploads to Cloudinary. The application stores the returned URL and public asset identifier on each campground.

### Mapbox

The server geocodes a campground's submitted location and stores the resulting GeoJSON point. Browser-side Mapbox GL renders individual campground maps and clustered markers.

## Authorization Boundaries

- Creating campgrounds and reviews requires an authenticated user.
- Editing or deleting a campground requires the current user to match its author.
- Deleting a review requires the current user to match the review author.
- Missing campground and review records are handled before ownership is checked.

## Validation and Error Handling

- Joi validates required campground fields, non-negative prices, and review ratings from one to five.
- The custom Joi string extension rejects HTML markup in user-provided title, location, description, and review text.
- Async handlers forward failures to the central Express error handler.
- Middleware that performs database lookups catches and forwards rejected promises.

## Test Strategy

The current automated tests use Node's built-in test runner. They cover the request schemas and critical ownership-middleware paths, including missing records and database errors.

The test suite is a starting point. Route-level integration tests with an isolated test database would provide stronger coverage of complete HTTP workflows.
