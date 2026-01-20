var User = require("./userModel");
var userInfo = require("./userInfo");
var Education = require("./education");
var Experience = require("./experience");
var Projects = require("./projects");
var Skills = require("./skills");
var Certifications = require("./Certifications");
var Payment = require("./payment");
var sequelize = require("../config/db");

// User has one PersonalInformation
User.hasOne(userInfo);
userInfo.belongsTo(User);

// User has many Education
User.hasMany(Education);
Education.belongsTo(User);

// User has many Experience
User.hasMany(Experience);
Experience.belongsTo(User);

// User has many Projects
User.hasMany(Projects);
Projects.belongsTo(User);

// User has many Skills
User.hasMany(Skills);
Skills.belongsTo(User);

// User has many Certifications
User.hasMany(Certifications);
Certifications.belongsTo(User);

// User has many Payments
User.hasMany(Payment);
Payment.belongsTo(User);

const model = {
  User,
  userInfo,
  Education,
  Experience,
  Projects,
  Skills,
  Certifications,
  Payment,
  sequelize,
};

module.exports = model;
