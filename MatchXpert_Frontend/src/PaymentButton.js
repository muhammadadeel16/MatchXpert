// PaymentButton.js
import React from "react";
import axios from "axios";

const PaymentButton = () => {
  const handlePayment = async () => {
    try {
      const response = await axios.post("http://localhost:3001/stripe/create-checkout-session", {
        amount: 20, // Replace with the actual amount
        currency: "usd",
        successUrl: "http://localhost:3000/payment-success",
        cancelUrl: "http://localhost:3000/payment-cancel",
      });

      if (response.data.url) {
        window.location.href = response.data.url; // Redirect to Stripe
      }
    } catch (error) {
      console.error("Error during payment:", error);
    }
  };

  return (
    <button
      onClick={handlePayment}
      className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
    >
      Pay Now
    </button>
  );
};

export default PaymentButton;
