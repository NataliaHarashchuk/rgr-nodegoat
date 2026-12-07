const ProfileDAO = require("../data/profile-dao").ProfileDAO;
const { asString, BANK_ROUTING_RE } = require("../utils/security");
const {
    environmentalScripts
} = require("../../config/config");

const profileSearchUrl = (firstName) => `https://www.google.com/search?q=${encodeURIComponent(firstName || "")}`;

/* The ProfileHandler must be constructed with a connected db */
function ProfileHandler(db) {
    "use strict";

    const profile = new ProfileDAO(db);

    this.displayProfile = (req, res, next) => {
        const {
            userId
        } = req.session;

        profile.getByUserId(parseInt(userId), (err, doc) => {
            if (err) return next(err);
            doc.userId = userId;

            doc.firstNameSafeString = doc.firstName;
            doc.profileSearchUrl = profileSearchUrl(doc.firstName);

            return res.render("profile", {
                ...doc,
                environmentalScripts
            });
        });
    };

    this.handleProfileUpdate = (req, res, next) => {

        const firstName = asString(req.body.firstName);
        const lastName = asString(req.body.lastName);
        const ssn = asString(req.body.ssn);
        const dob = asString(req.body.dob);
        const address = asString(req.body.address);
        const bankAcc = asString(req.body.bankAcc);
        const bankRouting = asString(req.body.bankRouting);

        // Allow only numbers with a suffix of the letter #, for example: 'XXXXXX#'
        const testComplyWithRequirements = BANK_ROUTING_RE.test(bankRouting);
        // if the regex test fails we do not allow saving
        if (testComplyWithRequirements !== true) {
            const firstNameSafeString = firstName;
            return res.render("profile", {
                updateError: "Bank Routing number does not comply with requirements for format specified",
                firstNameSafeString,
                lastName,
                ssn,
                dob,
                address,
                bankAcc,
                bankRouting,
                environmentalScripts
            });
        }

        const {
            userId
        } = req.session;

        profile.updateUser(
            parseInt(userId),
            firstName,
            lastName,
            ssn,
            dob,
            address,
            bankAcc,
            bankRouting,
            (err, user) => {

                if (err) return next(err);

                user.updateSuccess = true;
                user.userId = userId;
                user.firstNameSafeString = user.firstName;
                user.profileSearchUrl = profileSearchUrl(user.firstName);

                return res.render("profile", {
                    ...user,
                    environmentalScripts
                });
            }
        );

    };

}

module.exports = ProfileHandler;
