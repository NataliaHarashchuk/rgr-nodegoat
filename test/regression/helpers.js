"use strict";

const path = require("path");
const { MongoClient } = require("mongodb");

const BASE_URL = process.env.BASE_URL || "http://localhost:4000";
const APP_ROOT = process.env.APP_ROOT || path.resolve(__dirname, "../..");
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/nodegoat";

class Client {
    constructor() {
        this.cookies = new Map();
    }

    async request(method, url, fields) {
        const headers = {};
        if (this.cookies.size) {
            headers.cookie = [...this.cookies].map(([k, v]) => `${k}=${v}`).join("; ");
        }
        let body;
        if (fields) {
            headers["content-type"] = "application/x-www-form-urlencoded";
            body = new URLSearchParams(fields).toString();
        }
        const res = await fetch(BASE_URL + url, { method, headers, body, redirect: "manual" });
        const setCookie = res.headers.getSetCookie();
        for (const line of setCookie) {
            const pair = line.split(";")[0];
            const eq = pair.indexOf("=");
            this.cookies.set(pair.slice(0, eq), pair.slice(eq + 1));
        }
        return { status: res.status, headers: res.headers, setCookie, text: await res.text() };
    }

    get(url) {
        return this.request("GET", url);
    }

    post(url, fields) {
        return this.request("POST", url, fields);
    }

    async token(page) {
        const { text } = await this.get(page);
        const match = text.match(/name="_csrf" value="([^"]*)"/);
        return match ? match[1] : "";
    }

    async submit(page, url, fields) {
        return this.post(url, { ...fields, _csrf: await this.token(page) });
    }

    login(userName, password) {
        return this.submit("/login", "/login", { userName, password });
    }
}

const loggedIn = async (userName, password) => {
    const client = new Client();
    await client.login(userName, password);
    return client;
};

const withDb = async (fn) => {
    const client = await MongoClient.connect(MONGODB_URI, { useUnifiedTopology: true });
    try {
        return await fn(client.db());
    } finally {
        await client.close();
    }
};

module.exports = { Client, loggedIn, withDb, APP_ROOT };
