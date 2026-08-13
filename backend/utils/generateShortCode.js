const { nanoid } = require('nanoid');

/**
 * Generates a URL-safe short code.
 * Default length of 7 gives a huge keyspace while staying short.
 */
const generateShortCode = (length = 7) => nanoid(length);

module.exports = generateShortCode;
