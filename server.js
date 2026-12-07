"use strict";

const express = require("express");
const favicon = require("serve-favicon");
const bodyParser = require("body-parser");
const session = require("express-session");
const csrf = require("csurf");
const consolidate = require("consolidate"); // Templating library adapter for Express
const swig = require("swig");
const helmet = require("helmet");
const MongoClient = require("mongodb").MongoClient; // Driver for connecting to MongoDB
const fs = require("fs");
const http = require("http");
const https = require("https");
const { marked } = require("marked");
const sanitizeHtml = require("sanitize-html");
const app = express(); // Web framework to handle routing requests
const routes = require("./app/routes");
const { port, db: dbUri, cookieSecret, cookieSecure, tlsKeyPath, tlsCertPath } = require("./config/config");

const tlsEnabled = Boolean(tlsKeyPath && tlsCertPath);

MongoClient.connect(dbUri, { useUnifiedTopology: true }, (err, client) => {
    if (err) {
        console.log("Error: DB: connect");
        console.log(err);
        process.exit(1);
    }
    console.log(`Connected to the database`);
    const db = client.db();

    app.use(helmet({
        contentSecurityPolicy: {
            directives: {
                defaultSrc: ["'self'"],
                scriptSrc: ["'self'"],
                styleSrc: ["'self'", "'unsafe-inline'"],
                imgSrc: ["'self'", "data:"],
                // Стенд працює по HTTP на 127.0.0.1, HTTPS вмикається змінними TLS_*
                upgradeInsecureRequests: tlsEnabled ? [] : null
            }
        },
        strictTransportSecurity: tlsEnabled
    }));

    app.use(favicon(__dirname + "/app/assets/favicon.ico"));

    app.use(express.static(`${__dirname}/app/assets`));

    app.use((req, res, next) => {
        res.set("Cache-Control", "no-store");
        next();
    });

    app.use(bodyParser.urlencoded({
        extended: false
    }));

    app.use(session({
        name: "sessionId",
        secret: cookieSecret,
        saveUninitialized: false,
        resave: false,
        cookie: {
            httpOnly: true,
            sameSite: "lax",
            secure: cookieSecure,
            path: "/",
            maxAge: 30 * 60 * 1000
        }
    }));

    app.use(csrf());
    app.use((req, res, next) => {
        res.locals.csrftoken = req.csrfToken();
        next();
    });

    // Register templating engine
    app.engine(".html", consolidate.swig);
    app.set("view engine", "html");
    app.set("views", `${__dirname}/app/views`);

    swig.setDefaults({
        autoescape: true
    });

    app.locals.marked = (text) => sanitizeHtml(marked.parse(String(text)));

    // Application routes
    routes(app, db);

    const onListening = () => console.log(`Express server listening on port ${port}`);

    if (tlsEnabled) {
        https.createServer({
            key: fs.readFileSync(tlsKeyPath),
            cert: fs.readFileSync(tlsCertPath)
        }, app).listen(port, onListening);
    } else {
        http.createServer(app).listen(port, onListening);
    }
});
