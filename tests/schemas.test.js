const test = require('node:test');
const assert = require('node:assert/strict');
const { campgroundSchema, reviewSchema } = require('../schemas');

test('accepts a valid campground payload', () => {
    const result = campgroundSchema.validate({
        campground: {
            title: 'Pine Ridge Camp',
            price: 35,
            location: 'Kota, Rajasthan',
            description: 'A quiet campground near the hills.'
        }
    });

    assert.equal(result.error, undefined);
});

test('rejects a campground title containing HTML', () => {
    const result = campgroundSchema.validate({
        campground: {
            title: '<script>alert(1)</script>',
            price: 35,
            location: 'Kota, Rajasthan',
            description: 'A quiet campground.'
        }
    });

    assert.ok(result.error);
});

test('accepts a valid review payload', () => {
    const result = reviewSchema.validate({
        review: { rating: 5, body: 'A lovely place to stay.' }
    });

    assert.equal(result.error, undefined);
});

test('rejects review ratings outside the 1-to-5 range', () => {
    const result = reviewSchema.validate({
        review: { rating: 6, body: 'A review with an invalid rating.' }
    });

    assert.ok(result.error);
});

test('rejects review body containing HTML', () => {
    const result = reviewSchema.validate({
        review: { rating: 4, body: '<img src=x onerror=alert(1)>' }
    });

    assert.ok(result.error);
});
