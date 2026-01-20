const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Certifications = sequelize.define("Certifications", {
  title: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  issuer: {
    type: DataTypes.STRING,
    allowNull: false, 
  },
  dateIssued: {
    type: DataTypes.DATE,
    allowNull: true,
  },
});

module.exports = Certifications;
