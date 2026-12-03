// Default Expo Metro config. Kept explicit so it's easy to extend later (e.g. for extra asset types).
const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

module.exports = config;
