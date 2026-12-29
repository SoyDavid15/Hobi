const { getDefaultConfig } = require('expo/metro-config');

// Session-bearing requests go directly to the configured HTTPS origin.
module.exports = getDefaultConfig(__dirname);
