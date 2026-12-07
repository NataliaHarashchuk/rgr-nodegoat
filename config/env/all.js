// default app configuration
const port = process.env.PORT || 4000;
let db = process.env.MONGODB_URI || "mongodb://localhost:27017/nodegoat";

module.exports = {
    port,
    db,
    cookieSecret: process.env.COOKIE_SECRET,
    cryptoKey: process.env.CRYPTO_KEY,
    cookieSecure: process.env.COOKIE_SECURE === "true",
    tlsKeyPath: process.env.TLS_KEY_PATH,
    tlsCertPath: process.env.TLS_CERT_PATH,
    hostName: "localhost",
    environmentalScripts: []
};

