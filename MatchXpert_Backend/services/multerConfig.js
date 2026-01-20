// const multer = require('multer');

// // Configure Multer for file uploads (memory storage for now)
// const storage = multer.memoryStorage(); // Or you can use disk storage
// const upload = multer({ storage: storage });

// module.exports = upload;

// const multer = require("multer");

// // Memory storage (you send buffer to GPT)
// const storage = multer.memoryStorage();

// // Allowed types: PDF + images
// const allowedMimeTypes = ["application/pdf", "image/jpeg", "image/jpg", "image/png"];

// const fileFilter = (req, file, cb) => {
//     if (!allowedMimeTypes.includes(file.mimetype)) {
//         return cb(new Error("Only PDF or image files (jpg, jpeg, png) are allowed"), false);
//     }
//     cb(null, true);
// };

// // Optional: limit file size (e.g. 10 MB)
// const upload = multer({
//     storage,
//     fileFilter,
//     limits: {
//         fileSize: 10 * 1024 * 1024, // 10 MB
//     },
// });

// module.exports = upload;
const multer = require("multer");

// Memory storage (you send buffer to GPT)
const storage = multer.memoryStorage();

// Allowed types: PDF + images + MS Office files
const allowedMimeTypes = [
    "application/pdf",
    "image/jpeg", 
    "image/jpg",
    "image/png",
    // MS Office files
    "application/msword", // .doc
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document", // .docx
    "application/vnd.ms-powerpoint", // .ppt
    "application/vnd.openxmlformats-officedocument.presentationml.presentation" // .pptx
];

const fileFilter = (req, file, cb) => {
    if (!allowedMimeTypes.includes(file.mimetype)) {
        return cb(new Error("Only PDF, image (jpg, jpeg, png), Word (.doc, .docx), or PowerPoint (.ppt, .pptx) files are allowed"), false);
    }
    cb(null, true);
};

// Optional: limit file size (e.g. 10 MB)
const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 10 * 1024 * 1024, // 10 MB
    },
});

module.exports = upload;