
const { defineConfig } = require("drizzle-kit");

module.exports = defineConfig({
    dialect: "sqlite",
    driver: "expo",

    schema: [
        "./src/database/schemas/*.js",
        "!./src/database/schemas/defaults.js"
    ],
    out: "./src/database/migrations"
});
