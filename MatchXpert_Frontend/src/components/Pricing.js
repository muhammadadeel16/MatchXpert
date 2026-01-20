import React, { useState } from "react";
import Navbar from "./Navbar"; // Ensure Navbar is imported correctly
import { HiOutlineCheckBadge } from "react-icons/hi2";
import logo from "../assets/logo.png";
import { useAPI } from "../contextAPI";

const Pricing = () => {
  const { PlanPrice } = useAPI(); // Assuming PlanPrice contains the plan name, price, and features

  const [loading, setLoading] = useState(false); // State for loader

  const handleSubscription = async () => {
    try {
      setLoading(true); // Start loading
      const result = await PlanPrice(); // Trigger subscription
      if (result.url) {
        window.location.href = result.url; // Redirect to Stripe Checkout
      } else {
        alert("Failed to get subscription URL. Please try again.");
      }
    } catch (error) {
      console.error("Subscription failed:", error);
      alert("An error occurred during subscription.");
    } finally {
      setLoading(false); // Stop loading after the process
    }
  };

  return (
    <div className="h-screen flex flex-col">
      <Navbar /> {/* Navbar placed right above the Pricing section */}
      <section className="flex flex-col items-center justify-center flex-grow pt-16 px-4 sm:px-8 md:px-16 lg:px-20 xl:px-24 bg-gradient-to-b from-red-400 to-indigo-900">
        {/* Professional Plan */}
        <div
          className="p-8 sm:p-10 rounded-2xl shadow-lg w-full max-w-xs sm:max-w-md md:max-w-lg lg:max-w-sm xl:max-w-md relative mb-20 md:mt-0" // Added margin-top for mobile and tablet
          style={{
            background:
              "linear-gradient(180deg, #4030BB 0.26%, #999999 180.61%)",
          }}
        >
          {/* Logo (Left-Aligned) */}
          <img
            src={logo}
            alt="MatchXpert Logo"
            className="absolute top-6 left-6 h-12 w-12"
          />

          {/* Plan Name and Price */}
          <div className="flex justify-between items-center mb-4 mt-12">
            <h3 className="text-2xl text-white font-semibold">
              {PlanPrice?.name || "Professional"}
            </h3>
            <p className="text-4xl text-green-500 font-semibold">
              ${PlanPrice?.price || 20}
            </p>
          </div>

          {/* Plan Description */}
          <p className="text-lg font-semibold text-gray-300 text-center mb-8">
            {PlanPrice?.description ||
              "Unlock premium features and elevate your job search."}
          </p>

          {/* Features List */}
          <ul className="list-none font-semibold space-y-4 text-gray-300 text-lg mb-8">
            {(
              PlanPrice?.features || [
                "Instant Feedback",
                "Unlimited Resume Downloads",
                "Premium Templates",
                "High-Level Resume Score",
                "Download in PDF Format",
              ]
            ).map((feature, index) => (
              <li className="flex items-center" key={index}>
                <HiOutlineCheckBadge size={20} />
                <span className="ml-3">{feature}</span>
              </li>
            ))}
          </ul>

          {/* Subscribe Button */}
          <div className="flex justify-center">
            <button
              type="submit"
              className="py-2 px-12 text-white font-bold rounded-[29px] transition duration-200 transform hover:scale-105 flex items-center justify-center"
              style={{
                background: "linear-gradient(90deg, #D7354B 0%, #2A0202 100%)",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background =
                  "linear-gradient(90deg, #8682AD 0%, #0F0A3D 100%)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.background =
                  "linear-gradient(90deg, #D7354B 0%, #2A0202 100%)")
              }
              onClick={handleSubscription}
              disabled={loading} // Disable button when loading
            >
              {loading ? (
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-white rounded-full animate-bounce"></div>
                  <div className="w-3 h-3 bg-white rounded-full animate-bounce delay-150"></div>
                  <div className="w-3 h-3 bg-white rounded-full animate-bounce delay-300"></div>
                </div>
              ) : (
                `Subscribe for ${PlanPrice?.subscribePrice || 20}`
              )}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Pricing;
