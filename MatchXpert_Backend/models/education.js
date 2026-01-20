const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Education = sequelize.define(
  "Education",
  {
  
    institution: {
      type: DataTypes.STRING,
    },
    grade: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    degree: {
      type: DataTypes.STRING,
    },
    fieldOfStudy: {
      type: DataTypes.STRING,
    },
    startDate: {
      type: DataTypes.DATE,
    },
    endDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = Education;
