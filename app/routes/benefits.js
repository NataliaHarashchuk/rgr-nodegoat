const {
    BenefitsDAO
} = require("../data/benefits-dao");
const {
    environmentalScripts
} = require("../../config/config");
const { asString } = require("../utils/security");

function BenefitsHandler(db) {
    "use strict";

    const benefitsDAO = new BenefitsDAO(db);

    this.displayBenefits = (req, res, next) => {

        benefitsDAO.getAllNonAdminUsers((error, users) => {

            if (error) return next(error);

            return res.render("benefits", {
                users,
                user: {
                    isAdmin: true
                },
                environmentalScripts
            });
        });
    };

    this.updateBenefits = (req, res, next) => {
        const {
            userId,
            benefitStartDate
        } = req.body;

        const isValid = /^\d{1,10}$/.test(asString(userId)) && /^\d{4}-\d{2}-\d{2}$/.test(asString(benefitStartDate));
        if (!isValid) {
            return benefitsDAO.getAllNonAdminUsers((error, users) => {
                if (error) return next(error);
                return res.status(400).render("benefits", {
                    users,
                    user: {
                        isAdmin: true
                    },
                    data: {
                        updateError: "Invalid user or date"
                    },
                    environmentalScripts
                });
            });
        }

        benefitsDAO.updateBenefits(userId, benefitStartDate, (error) => {

            if (error) return next(error);

            benefitsDAO.getAllNonAdminUsers((error, users) => {
                if (error) return next(error);

                const data = {
                    users,
                    user: {
                        isAdmin: true
                    },
                    updateSuccess: true,
                    environmentalScripts
                };

                return res.render("benefits", data);
            });
        });
    };
}

module.exports = BenefitsHandler;
