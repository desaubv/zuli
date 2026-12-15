const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

// Soporte para archivos WebAssembly
if (!config.resolver.assetExts.includes("wasm")) {
    config.resolver.assetExts.push("wasm");
}

// Soporte para migraciones SQL de Drizzle
if (!config.resolver.sourceExts.includes("sql")) {
    config.resolver.sourceExts.push("sql");
}

// Conserva aquí tu configuración de SharedArrayBuffer
const enhanceMiddleware = config.server.enhanceMiddleware;

config.server.enhanceMiddleware = (middleware, metroServer) => {
    const enhancedMiddleware = enhanceMiddleware
        ? enhanceMiddleware(middleware, metroServer)
        : middleware;

    return (req, res, next) => {
        res.setHeader(
            "Cross-Origin-Embedder-Policy",
            "credentialless"
        );

        res.setHeader(
            "Cross-Origin-Opener-Policy",
            "same-origin"
        );

        return enhancedMiddleware(req, res, next);
    };
};

module.exports = config;