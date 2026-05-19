const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

// Block Firebase temporary build directories that are cleaned up after install
config.resolver.blockList = [
  /.*_tmp_\d+.*/,
];

module.exports = config;
