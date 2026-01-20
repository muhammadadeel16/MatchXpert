const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Skills = sequelize.define("Skills", {
  skillName: {
    type: DataTypes.STRING,
    allowNull: false,
  },
});

module.exports = Skills;
