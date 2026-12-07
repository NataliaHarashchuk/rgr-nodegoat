const path = require("path");

const finalEnv = process.env.NODE_ENV || "development";

const allConf = require(path.resolve(__dirname + "/../config/env/all.js"));
const envConf = require(path.resolve(__dirname + "/../config/env/" + finalEnv.toLowerCase() + ".js")) || {};

const config = { ...allConf, ...envConf };

const missing = ["cookieSecret", "cryptoKey"].filter((name) => !config[name]);
if (missing.length) {
    throw new Error(`Missing required configuration: ${missing.join(", ")} (set COOKIE_SECRET and CRYPTO_KEY)`);
}

console.log(`Configuration loaded for environment: ${finalEnv}`);

module.exports = config;
