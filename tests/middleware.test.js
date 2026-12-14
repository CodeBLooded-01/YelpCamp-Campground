const test = require('node:test');
const assert = require('node:assert/strict');
const Campground = require('../models/campground');
const Review = require('../models/review');
const { isAuthor, isReviewAuthor } = require('../middleware');

test('isAuthor redirects safely when the campground no longer exists', async (t) => {
    t.mock.method(Campground, 'findById', async () => null);

    let flashMessage;
    let redirectPath;
    let nextCalled = false;

    const req = {
        params: { id: 'missing-campground' },
        flash: (type, message) => { flashMessage = { type, message }; }
    };
    const res = {
        redirect: (path) => { redirectPath = path; }
    };

    await isAuthor(req, res, () => { nextCalled = true; });

    assert.deepEqual(flashMessage, { type: 'error', message: 'Campground not found.' });
    assert.equal(redirectPath, '/campgrounds');
    assert.equal(nextCalled, false);
});

test('isAuthor allows the campground owner to continue', async (t) => {
    t.mock.method(Campground, 'findById', async () => ({
        author: { equals: (userId) => userId === 'user-123' }
    }));

    let nextCalled = false;
    const req = {
        params: { id: 'campground-123' },
        user: { _id: 'user-123' },
        flash: () => {}
    };
    const res = { redirect: () => assert.fail('Owner should not be redirected') };

    await isAuthor(req, res, () => { nextCalled = true; });
    assert.equal(nextCalled, true);
});

test('isReviewAuthor handles a deleted review without throwing', async (t) => {
    t.mock.method(Review, 'findById', async () => null);

    let flashMessage;
    let redirectPath;
    let nextCalled = false;
    const req = {
        params: { id: 'campground-123', reviewId: 'deleted-review' },
        flash: (type, message) => { flashMessage = { type, message }; }
    };
    const res = { redirect: (path) => { redirectPath = path; } };

    await isReviewAuthor(req, res, () => { nextCalled = true; });

    assert.deepEqual(flashMessage, { type: 'error', message: 'Review not found.' });
    assert.equal(redirectPath, '/campgrounds/campground-123');
    assert.equal(nextCalled, false);
});

test('isAuthor forwards database errors to Express error handling', async (t) => {
    const databaseError = new Error('Database unavailable');
    t.mock.method(Campground, 'findById', async () => { throw databaseError; });

    let receivedError;
    const req = {
        params: { id: 'campground-123' },
        flash: () => {}
    };
    const res = { redirect: () => assert.fail('Expected error to be forwarded') };

    await isAuthor(req, res, (error) => { receivedError = error; });
    assert.equal(receivedError, databaseError);
});
