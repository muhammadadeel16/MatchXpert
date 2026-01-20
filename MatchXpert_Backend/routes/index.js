const express = require("express");
const router = express.Router();
const userRoutes = require("./userRoutes");
const userInfoRoutes = require("./infoRoutes.js");
const cvRoutes = require("./cvRoutes");
const analysisRoutes = require("./cvAnalysis.js")
const unauthUserRoutes = require("./unauthUser.js");
const auth = require("../middleware/authMiddleware.js");
const stripe = require("./stripeRoutes.js");
const debugRoutes = require("./debugRoutes.js")

/* GET home page. */
router.get("/", function (req, res, next) {
  res.render("index", { title: "Express" });
});

router.use("/user", unauthUserRoutes);
router.use("/stripe",  stripe);
router.use("/debug", debugRoutes); // Debug routes for testing
router.use("/user", auth.authenticate("jwt", { session: false }), userRoutes);
router.use("/userinfo", auth.authenticate("jwt", { session: false }), userInfoRoutes);
router.use("/cv", auth.authenticate("jwt", { session: false }), cvRoutes);
// router.use("/analysis", auth.authenticate("jwt", { session: false }), analysisRoutes);
router.use("/analysis", analysisRoutes);


module.exports = router;
