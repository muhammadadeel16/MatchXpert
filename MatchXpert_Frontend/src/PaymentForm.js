// PaymentForm.js
import React from "react";
import PaymentButton from "./PaymentButton";

const PaymentForm = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <h1 className="text-2xl font-bold mb-4">Complete Your Payment</h1>
      <p className="mb-4">Click the button below to proceed with the payment.</p>
      <PaymentButton />
    </div>
  );
};

export default PaymentForm;
