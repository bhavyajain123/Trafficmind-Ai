
import multer from "multer";

const storage = multer.memoryStorage();

const allowedTypes = [
    "video/mp4",
    "video/x-msvideo",
    "video/quicktime",
    "video/x-matroska"
];

const fileFilter = (req, file, cb) => {
    if (!allowedTypes.includes(file.mimetype)) {
        return cb(
            new Error("Only MP4, AVI, MOV and MKV videos are allowed")
        );
    }

    cb(null, true);
};

const videoUpload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 100 * 1024 * 1024
    }
});

export default videoUpload;
