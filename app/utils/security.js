"use strict";

const asString = (value) => (typeof value === "string" ? value : "");

const sanitizeForLog = (value) => String(value).replace(/[\p{Cc}\p{Zl}\p{Zp}]/gu, "_");

const BANK_ROUTING_RE = /^[0-9]{1,20}#$/;

const isSafeRedirect = (url, allowedUrls) => {
    if (typeof url !== "string") {
        return false;
    }
    return allowedUrls.has(url) || /^\/(?![/\\])/.test(url);
};

const parsePercent = (value) => (typeof value === "string" && /^\d{1,3}$/.test(value) ? Number(value) : NaN);

module.exports = { asString, sanitizeForLog, BANK_ROUTING_RE, isSafeRedirect, parsePercent };
