var User = require("./userController");
var userInfo = require('./infoController');
var cv = require('./cvController');
var analysis = require('./cvAnalysis')


var controller = {
  User,
  userInfo,
  cv,
  analysis,
  
};

module.exports = controller;
