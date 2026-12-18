const multer = require("multer");

const storage = multer.memoryStorage();

const chatUpload = multer({
    storage: storage,

    limits: {
        fileSize: 25 * 1024 * 1024
    },

    fileFilter: (req, file, cb) => {

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
            "image/gif",
            "video/mp4",
            "video/webm",
            "video/quicktime"
        ];

        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error("Only JPG, PNG, WEBP, GIF and MP4, WEBM, MOV files are allowed!"));
        }

    }
});

module.exports = chatUpload;