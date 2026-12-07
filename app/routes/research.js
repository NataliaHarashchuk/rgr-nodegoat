const {
    environmentalScripts
} = require("../../config/config");

const QUOTE_BASE_URL = "https://finance.yahoo.com/quote/";
const SYMBOL_RE = /^[A-Za-z0-9.^=-]{1,12}$/;

function ResearchHandler() {
    "use strict";

    this.displayResearch = (req, res) => {
        const { symbol } = req.query;

        if (symbol) {
            if (typeof symbol !== "string" || !SYMBOL_RE.test(symbol)) {
                return res.status(400).render("research", {
                    researchError: "Invalid stock symbol",
                    environmentalScripts
                });
            }
            // Браузер переходить на сторінку сам: сервер не робить вихідних запитів
            return res.redirect(QUOTE_BASE_URL + encodeURIComponent(symbol));
        }

        return res.render("research", {
            environmentalScripts
        });
    };

}

module.exports = ResearchHandler;
