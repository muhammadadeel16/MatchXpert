const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Experience = sequelize.define(
  "Experience",
  {
    company: {
      type: DataTypes.STRING,
      // allowNull: false,
    },
    jobTitle: {
      type: DataTypes.STRING,
      // allowNull: false,
    },
    startDate: {
      type: DataTypes.DATE,
    },
    endDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    location: {
      type: DataTypes.STRING,
    },
    description: {
      type: DataTypes.TEXT,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = Experience;
