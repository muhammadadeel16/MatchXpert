const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const User = sequelize.define(
  "User",
  {
    firstName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    lastName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true,
      },
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    isEmailConfirmed: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },

    isFirstTime: {
      type: DataTypes.TINYINT,
      defaultValue: 0, // New users are marked as first-time by default
    },
    
    role: {
      type: DataTypes.STRING,
      defaultValue: "user",
      validate: {
        isIn: [["user", "admin"]],
      },
    },
    credits: {
      type: DataTypes.INTEGER,
      defaultValue: 0, // Default credits for new users
      allowNull: false,
      validate: {
        min: 0, // Credits cannot be negative
      },
    }
  },
  {
    timestamps: true,
  }
);

module.exports = User;
