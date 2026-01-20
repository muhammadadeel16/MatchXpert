const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const userInfo = sequelize.define(
  "userInfo",
  {
    profileUrl: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    phoneNumber: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    Address: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    Position: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    AboutMe: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    desiredJobTitle: {
      type: DataTypes.STRING,
      allowNull: false, // Enforce consistency between frontend and backend
    },

    desiredJobLocation: {
      type: DataTypes.STRING,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = userInfo;
