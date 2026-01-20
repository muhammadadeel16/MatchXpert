const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Payment = sequelize.define(
  "Payment",
  {
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "Users",
        key: "id",
      },
    },

    stripeSessionId: {
      type: DataTypes.STRING,
      allowNull: true,
      unique: true,
    },
    stripePaymentIntentId: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    currency: {
      type: DataTypes.STRING,
      defaultValue: "usd",
    },
    credits: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM("pending", "completed", "failed", "refunded"),
      defaultValue: "pending",
    },
    priceId: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: "Stripe Price ID",
    },
    productId: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: "Stripe Product ID",
    },
    metadata: {
      type: DataTypes.JSON,
      allowNull: true,
    },
  },
  {
    timestamps: true,
    indexes: [
      {
        fields: ["userId"],
      },
      {
        fields: ["stripeSessionId"],
      },
      {
        fields: ["status"],
      },
    ],
  }
);

module.exports = Payment;
