const AllocationsDAO = require("../data/allocations-dao").AllocationsDAO;
const {
    environmentalScripts
} = require("../../config/config");

function AllocationsHandler(db) {
    "use strict";

    const allocationsDAO = new AllocationsDAO(db);

    this.displayAllocations = (req, res, next) => {
        const {
            userId
        } = req.session;
        const {
            threshold
        } = req.query;

        const hasThreshold = threshold !== undefined && threshold !== "";
        if (hasThreshold && !(typeof threshold === "string" && /^\d{1,2}$/.test(threshold))) {
            return res.status(400).render("allocations", {
                userId,
                allocations: [],
                thresholdError: "Threshold must be a whole number from 0 to 99",
                environmentalScripts
            });
        }

        allocationsDAO.getByUserIdAndThreshold(userId, threshold, (err, allocations) => {
            if (err) return next(err);
            return res.render("allocations", {
                userId,
                allocations,
                environmentalScripts
            });
        });
    };
}

module.exports = AllocationsHandler;
