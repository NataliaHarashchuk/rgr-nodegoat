// Error handling middleware
const { sanitizeForLog } = require("../utils/security");

const errorHandler = (err, req, res, next) => {

    "use strict";

    if (err.code === "EBADCSRFTOKEN") {
        res.status(403);
        return res.render("error-template", {
            message: "The form has expired. Please reload the page and try again."
        });
    }

    console.error(sanitizeForLog(err.stack || err));
    res.status(500);
    return res.render("error-template", {
        message: "Something went wrong. Please try again later."
    });
};

module.exports = { errorHandler };
