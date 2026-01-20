const express = require("express");
const router = express.Router();
const controller = require("../controllers/index");
// const upload = require("../services/multerConfig");

router.get("/getalldata", controller.User.getUserData);
router.get("/credits", controller.User.getUserCredits);
router.get("/first-time-visit", controller.User.checkFirstTimeVisit );
router.post("/complete-first-time-visit",controller.User.completeFirstTimeVisit );
// router.post('/upload-cv', upload.single('cv'), controller.User.uploadCVAndJobDescription);
// router.post('/upload-cv', upload.single('cv'), controller.User.uploadCVAndJobDescription);


module.exports = router;
