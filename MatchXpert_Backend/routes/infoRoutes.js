const express = require("express");
const router = express.Router();
const controller = require("../controllers/index");
const upload = require("../services/multerConfig");


// // userInfo routes 
router.post('/userInfo', upload.single('image') , controller.userInfo.createUserInfo)
router.put("/UpdateUserInfo",  controller.userInfo.createOrUpdateUserInfo);
router.post("/upload-profile-image", upload.single("image"), controller.userInfo.uploadProfileImage);

// User Education Routes
router.post("/education", controller.userInfo.createEducation);
router.put("/UpdateEducation", controller.userInfo.createOrUpdateEducation);
router.delete("/deleteEducation/:id", controller.userInfo.deleteEducation);


// User Skill Routes
router.post("/skills", controller.userInfo.createSkill);
router.put("/UpdateSkills", controller.userInfo.createOrUpdateSkill);
router.delete("/deleteSkill/:id", controller.userInfo.deleteSkill);

//User Experience Routes
router.post("/experience", controller.userInfo.createExperience);
router.put("/UpdateExperience", controller.userInfo.createOrUpdateExperience);
router.delete("/experience/:id", controller.userInfo.deleteExperience);


// User Certificate Routes
router.post("/certificates", controller.userInfo.createCertification);
router.put("/updateCertificates", controller.userInfo.createOrUpdateCertification);
router.delete("/certification/:id", controller.userInfo.deleteCertification);



// User Project Routes
router.post("/projects", controller.userInfo.createProject);
router.put("/UpdateProjects", controller.userInfo.createOrUpdateProject);
router.delete("/projects/:id", controller.userInfo.deleteProject);


// Get All USER data
router.get("/getuseralldata",  controller.userInfo.getAllUserData);


module.exports = router;
