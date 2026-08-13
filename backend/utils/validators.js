const validUrl = require('valid-url');

const isValidUrl = (url) => Boolean(validUrl.isWebUri(url));

// Alias rule: 3-20 chars, letters, numbers, hyphens, underscores only
const ALIAS_REGEX = /^[a-zA-Z0-9_-]{3,20}$/;

const isValidAlias = (alias) => ALIAS_REGEX.test(alias);

module.exports = { isValidUrl, isValidAlias };
