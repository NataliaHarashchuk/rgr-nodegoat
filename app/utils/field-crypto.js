"use strict";

const crypto = require("crypto");
const { cryptoKey } = require("../../config/config");

const PREFIX = "enc:v1:";
const key = crypto.scryptSync(cryptoKey, "nodegoat-field-encryption-v1", 32);

const encrypt = (plainText) => {
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
    const cipherText = Buffer.concat([cipher.update(String(plainText), "utf8"), cipher.final()]);
    return PREFIX + [iv, cipher.getAuthTag(), cipherText].map((part) => part.toString("base64")).join(":");
};

// Значення без префікса повертаються без змін (записи, створені до шифрування).
const decrypt = (stored) => {
    if (typeof stored !== "string" || !stored.startsWith(PREFIX)) {
        return stored;
    }
    const [iv, tag, cipherText] = stored.slice(PREFIX.length).split(":").map((part) => Buffer.from(part, "base64"));
    const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv, { authTagLength: 16 });
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(cipherText), decipher.final()]).toString("utf8");
};

module.exports = { encrypt, decrypt };
