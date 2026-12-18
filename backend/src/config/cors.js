const allowedOrigins = new Set(
    (process.env.CLIENT_URLS || "http://localhost:5173,http://127.0.0.1:5173,https://connectify-gray-pi.vercel.app")
        .split(",")
        .map((origin) => origin.trim())
        .filter(Boolean)
);

const isPrivateIpv4 = (hostname) =>
    /^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(hostname) ||
    /^192\.168\.\d{1,3}\.\d{1,3}$/.test(hostname) ||
    /^172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}$/.test(hostname);

const isLanFrontendOrigin = (origin) => {
    try {
        const { hostname, port } = new URL(origin);
        return port === "5173" && isPrivateIpv4(hostname);
    } catch {
        return false;
    }
};

module.exports = {
    origin(origin, callback) {
        callback(
            null,
            !origin || allowedOrigins.has(origin) || isLanFrontendOrigin(origin)
        );
    },
    credentials: true
};
