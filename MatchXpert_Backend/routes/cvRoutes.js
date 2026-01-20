const express = require("express");
const router = express.Router();
const controller = require("../controllers/index");


// Generate CV  and credit deduction is set in this API call
router.post("/generate-cv", controller.cv.createCV);    // changed from get to post for getting cv type
//hjjjjjj
module.exports = router;
            