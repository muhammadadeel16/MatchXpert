// // src/components/RegisterPage.js
// import React, { useState, useRef, useEffect } from "react";
// import { useForm } from "react-hook-form";
// import { useAPI } from "../contextAPI";
// import Navbar from "./Navbar";
// import { useNavigate, Link } from "react-router-dom";
// import { toast, ToastContainer } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css";
// import { AiFillEye, AiFillEyeInvisible } from "react-icons/ai";

// const RegisterPage = () => {
//   const { register: registerApi, verifyOTP } = useAPI();
//   const navigate = useNavigate();
//   const [isOtpSent, setIsOtpSent] = useState(false);
//   const [email, setEmail] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [showPassword, setShowPassword] = useState(false);
//   const [showConfirmPassword, setShowConfirmPassword] = useState(false);
//   const [otp, setOtp] = useState(["", "", "", "", "", ""]);

//   const otpRefs = useRef([]);

//   const {
//     register,
//     handleSubmit,
//     formState: { errors },
//     reset,
//     watch,
//   } = useForm();

//   // Enhanced function to extract error message from backend responses
//   const getErrorMessage = (error, context = "registration") => {
//     console.log(`${context} Error Object:`, error);
    
//     // Handle network errors
//     if (error?.code === 'ECONNABORTED' || error?.message === 'Network Error') {
//       return "Network error. Please check your internet connection.";
//     }
    
//     // Check for axios error structure
//     if (error?.response?.data) {
//       const responseData = error.response.data;
      
//       // Check for backend error structure from your code
//       if (responseData.error) {
//         // Handle specific error messages for registration
//         if (context === "registration") {
//           if (responseData.error.includes("User already exists") || 
//               responseData.error.includes("already registered") ||
//               responseData.error.includes("email exists")) {
//             return "This email is already registered. Please try logging in or use a different email.";
//           }
//           if (responseData.error.includes("Password must be at least 6 characters long")) {
//             return "Password must be at least 6 characters long.";
//           }
//           if (responseData.error.includes("Email format is invalid")) {
//             return "Please enter a valid email address.";
//           }
//           if (responseData.error.includes("Email and password are required")) {
//             return "Email and password are required fields.";
//           }
//         }
        
//         // Handle specific error messages for OTP verification
//         if (context === "otp") {
//           if (responseData.error.includes("OTP expired or not found")) {
//             return "OTP has expired. Please request a new OTP.";
//           }
//           if (responseData.error.includes("Invalid OTP")) {
//             return "Invalid OTP. Please check the code and try again.";
//           }
//           if (responseData.error.includes("Email and OTP are required")) {
//             return "Email and OTP are required for verification.";
//           }
//         }
        
//         return responseData.error;
//       }
      
//       // Check for message field
//       if (responseData.message) {
//         return responseData.message;
//       }
      
//       // If response.data is a string
//       if (typeof responseData === 'string') {
//         return responseData;
//       }
//     }
    
//     // Check for error message directly
//     if (error?.message) {
//       return error.message;
//     }
    
//     return `${context === "otp" ? "OTP verification" : "Registration"} failed. Please try again.`;
//   };

//   const onRegisterSubmit = async (data) => {
//     setLoading(true);
//     try {
//       if (data.password !== data.confirmPassword) {
//         toast.error("Passwords do not match.");
//         setLoading(false);
//         return;
//       }

//       const response = await registerApi({
//         firstName: data.firstName,
//         lastName: data.lastName,
//         email: data.email,
//         password: data.password,
//       });

//       setEmail(data.email);
//       setIsOtpSent(true);
//       toast.success(
//         "Registration successful! Please enter the OTP sent to your email."
//       );

//       reset();
//     } catch (error) {
//       console.error("Registration failed: ", error);
      
//       // Extract and display error message with registration context
//       const errorMessage = getErrorMessage(error, "registration");
      
//       // Additional error handling based on status codes
//       if (error?.response?.status === 400) {
//         const errorData = error.response.data;
//         if (errorData.error && errorData.error.includes("User already exists")) {
//           toast.error("This email is already registered. Please try logging in or use a different email.");
//         } else if (errorData.error) {
//           toast.error(errorData.error);
//         } else {
//           toast.error("Invalid registration data. Please check your information.");
//         }
//       } else if (error?.response?.status === 500) {
//         toast.error("Server error. Please try again later.");
//       } else {
//         toast.error(errorMessage);
//       }
//     } finally {
//       setLoading(false);
//     }
//   };

//   const onOtpSubmit = async (e) => {
//     if (e) e.preventDefault(); // Prevent default form submission
    
//     setLoading(true);
//     try {
//       const otpCode = otp.join("");
      
//       // Check if OTP is complete
//       if (otpCode.length !== 6) {
//         toast.error("Please enter the complete 6-digit OTP.");
//         setLoading(false);
//         return;
//       }

//       const response = await verifyOTP({ email, otp: otpCode });
//       toast.success("OTP verified successfully!");
//       setTimeout(() => navigate("/login"), 1500);
//     } catch (error) {
//       console.error("OTP verification failed: ", error);
      
//       // Extract and display error message with OTP context
//       const errorMessage = getErrorMessage(error, "otp");
      
//       if (error?.response?.status === 400) {
//         const errorData = error.response.data;
//         if (errorData.error && errorData.error.includes("Invalid OTP")) {
//           toast.error("Invalid OTP. Please check the code and try again.");
//         } else if (errorData.error && errorData.error.includes("OTP expired")) {
//           toast.error("OTP has expired. Please request a new OTP.");
//         } else if (errorData.error) {
//           toast.error(errorData.error);
//         } else {
//           toast.error("Invalid OTP. Please try again.");
//         }
//       } else if (error?.response?.status === 500) {
//         toast.error("Server error. Please try again later.");
//       } else {
//         toast.error(errorMessage);
//       }
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleOtpChange = (value, index) => {
//     // Only allow numbers
//     if (value && !/^\d+$/.test(value)) {
//       return;
//     }

//     const newOtp = [...otp];
//     newOtp[index] = value;
//     setOtp(newOtp);

//     // Auto-focus to the next box
//     if (value && index < otpRefs.current.length - 1) {
//       otpRefs.current[index + 1].focus();
//     }
    
//     // Auto-submit if all OTP fields are filled
//     const updatedOtp = [...newOtp];
//     if (updatedOtp.every(digit => digit !== "") && index === otpRefs.current.length - 1) {
//       // Optionally auto-submit when last digit is entered
//       // Uncomment below if you want auto-submit on last digit
//       // onOtpSubmit();
//     }
//   };

//   const handleOtpKeyDown = (e, index) => {
//     // Handle backspace
//     if (e.key === "Backspace" && !otp[index] && index > 0) {
//       otpRefs.current[index - 1].focus();
//     }
    
//     // Handle Enter key press
//     if (e.key === "Enter") {
//       e.preventDefault();
//       onOtpSubmit();
//     }
//   };

//   // Auto-focus first OTP input when OTP form appears
//   useEffect(() => {
//     if (isOtpSent && otpRefs.current[0]) {
//       otpRefs.current[0].focus();
//     }
//   }, [isOtpSent]);

//   const password = watch("password");

//   return (
//     <div className="min-h-screen flex flex-col bg-gradient-to-b from-purple-800 to-indigo-900">
//       {/* Navbar */}
//       <Navbar />
      
//       {/* Loader Overlay */}
//       {loading && (
//         <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
//           <div className="bg-white p-6 rounded-lg shadow-lg flex flex-col items-center">
//             <div className="loader ease-linear rounded-full border-4 border-t-4 border-gray-200 h-12 w-12 mb-4"></div>
//             <p className="text-gray-700">
//               {isOtpSent ? "Verifying OTP..." : "Registering..."}
//             </p>
//           </div>
//         </div>
//       )}
      
//       <div className="flex-grow flex items-center justify-center px-4 py-8">
//         <div className="bg-white p-6 sm:p-8 md:p-10 rounded-lg shadow-lg w-full max-w-sm sm:max-w-md mx-4">
//           <h2 className="text-2xl sm:text-3xl text-center text-gray-800 font-bold mb-6 sm:mb-8">
//             {isOtpSent ? "Verify OTP" : "Register Now!"}
//           </h2>

//           {/* Registration Form */}
//           {!isOtpSent && (
//             <form
//               onSubmit={handleSubmit(onRegisterSubmit)}
//               className="space-y-4 sm:space-y-5"
//               autoComplete="off"
//             >
//               <div className="flex flex-col sm:flex-row sm:space-x-4 space-y-4 sm:space-y-0">
//                 <div className="w-full sm:w-1/2">
//                   <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
//                     First Name
//                   </label>
//                   <input
//                     type="text"
//                     placeholder="First Name"
//                     className="w-full px-3 sm:px-4 py-2 border rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-600 text-sm sm:text-base"
//                     {...register("firstName", {
//                       required: "First Name is required",
//                       minLength: {
//                         value: 2,
//                         message: "First Name must be at least 2 characters"
//                       }
//                     })}
//                     disabled={loading}
//                   />
//                   {errors.firstName && (
//                     <p className="text-red-500 text-xs sm:text-sm mt-1">
//                       {errors.firstName.message}
//                     </p>
//                   )}
//                 </div>

//                 <div className="w-full sm:w-1/2">
//                   <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
//                     Last Name
//                   </label>
//                   <input
//                     type="text"
//                     placeholder="Last Name"
//                     className="w-full px-3 sm:px-4 py-2 border rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-600 text-sm sm:text-base"
//                     {...register("lastName", {
//                       required: "Last Name is required",
//                       minLength: {
//                         value: 2,
//                         message: "Last Name must be at least 2 characters"
//                       }
//                     })}
//                     disabled={loading}
//                   />
//                   {errors.lastName && (
//                     <p className="text-red-500 text-xs sm:text-sm mt-1">
//                       {errors.lastName.message}
//                     </p>
//                   )}
//                 </div>
//               </div>

//               <div>
//                 <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
//                   Email
//                 </label>
//                 <input
//                   type="email"
//                   placeholder="Email"
//                   className="w-full px-3 sm:px-4 py-2 border rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-600 text-sm sm:text-base"
//                   {...register("email", { 
//                     required: "Email is required",
//                     pattern: {
//                       value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
//                       message: "Please enter a valid email address"
//                     }
//                   })}
//                   disabled={loading}
//                   autoComplete="username"
//                 />
//                 {errors.email && (
//                   <p className="text-red-500 text-xs sm:text-sm mt-1">
//                     {errors.email.message}
//                   </p>
//                 )}
//               </div>

//               <div className="relative">
//                 <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
//                   Password
//                 </label>
//                 <input
//                   type={showPassword ? "text" : "password"}
//                   placeholder="Password"
//                   className="w-full px-3 sm:px-4 py-2 pr-12 border rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-600 text-sm sm:text-base"
//                   {...register("password", {
//                     required: "Password is required",
//                     minLength: {
//                       value: 6,
//                       message: "Password must be at least 6 characters long",
//                     }
//                   })}
//                   disabled={loading}
//                   autoComplete="new-password"
//                 />
//                 <button
//                   type="button"
//                   className="absolute right-3 top-[50%] transform translate-y-[-15%] text-gray-500 hover:text-gray-700 focus:outline-none"
//                   onClick={() => setShowPassword(!showPassword)}
//                   disabled={loading}
//                 >
//                   {showPassword ? (
//                     <AiFillEyeInvisible size={20} className="sm:w-6 sm:h-6" />
//                   ) : (
//                     <AiFillEye size={20} className="sm:w-6 sm:h-6" />
//                   )}
//                 </button>
//                 {errors.password && (
//                   <p className="text-red-500 text-xs sm:text-sm mt-1">
//                     {errors.password.message}
//                     </p>
//                 )}
//               </div>

//               <div className="relative">
//                 <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
//                   Confirm Password
//                 </label>
//                 <input
//                   type={showConfirmPassword ? "text" : "password"}
//                   placeholder="Confirm Password"
//                   className="w-full px-3 sm:px-4 py-2 pr-12 border rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-600 text-sm sm:text-base"
//                   {...register("confirmPassword", {
//                     required: "Confirm Password is required",
//                     validate: value => 
//                       value === password || "Passwords do not match"
//                   })}
//                   disabled={loading}
//                   autoComplete="new-password"
//                 />
//                 <button
//                   type="button"
//                   className="absolute right-3 top-[50%] transform translate-y-[-15%] text-gray-500 hover:text-gray-700 focus:outline-none"
//                   onClick={() => setShowConfirmPassword(!showConfirmPassword)}
//                   disabled={loading}
//                 >
//                   {showConfirmPassword ? (
//                     <AiFillEyeInvisible size={20} className="sm:w-6 sm:h-6" />
//                   ) : (
//                     <AiFillEye size={20} className="sm:w-6 sm:h-6" />
//                   )}
//                 </button>
//                 {errors.confirmPassword && (
//                   <p className="text-red-500 text-xs sm:text-sm mt-1">
//                     {errors.confirmPassword.message}
//                   </p>
//                 )}
//               </div>

//               <button
//                 type="submit"
//                 className={`w-full py-2 sm:py-3 text-white font-semibold rounded-lg transition duration-200 ${
//                   loading ? "opacity-50 cursor-not-allowed" : "transform hover:scale-105"
//                 } text-sm sm:text-base`}
//                 style={{
//                   background: "linear-gradient(90deg, #D7354B 0%, #2A0202 100%)",
//                 }}
//                 disabled={loading}
//               >
//                 {loading ? (
//                   <span className="flex items-center justify-center">
//                     <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
//                       <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
//                       <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
//                     </svg>
//                     Registering...
//                   </span>
//                 ) : (
//                   "Register"
//                 )}
//               </button>
//             </form>
//           )}

//           {/* OTP Form */}
//           {isOtpSent && (
//             <form onSubmit={onOtpSubmit} className="space-y-4 sm:space-y-6">
//               <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
//                 Enter OTP
//               </label>
//               <div className="flex justify-center space-x-2">
//                 {otp.map((value, index) => (
//                   <input
//                     key={index}
//                     ref={(el) => (otpRefs.current[index] = el)}
//                     type="text"
//                     maxLength={1}
//                     value={value}
//                     onChange={(e) => handleOtpChange(e.target.value, index)}
//                     onKeyDown={(e) => handleOtpKeyDown(e, index)}
//                     className="w-10 h-10 sm:w-12 sm:h-12 text-center text-xl sm:text-2xl font-semibold border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
//                     disabled={loading}
//                     autoComplete="off"
//                   />
//                 ))}
//               </div>
//               <button
//                 type="submit"
//                 className={`w-full py-2 sm:py-3 text-white font-semibold rounded-lg transition duration-200 ${
//                   loading ? "opacity-50 cursor-not-allowed" : "transform hover:scale-105"
//                 } text-sm sm:text-base`}
//                 style={{
//                   background: "linear-gradient(90deg, #D7354B 0%, #2A0202 100%)",
//                 }}
//                 disabled={loading}
//               >
//                 {loading ? (
//                   <span className="flex items-center justify-center">
//                     <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
//                       <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
//                       <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
//                     </svg>
//                     Verifying...
//                   </span>
//                 ) : (
//                   "Verify OTP"
//                 )}
//               </button>
//             </form>
//           )}

//           {/* Login Link */}
//           <p className="text-center font-bold mt-6 sm:mt-8 text-xs sm:text-sm text-gray-500">
//             Already have an account?{" "}
//             <Link to="/login" className="text-red-500 font-bold hover:underline">
//               Login
//             </Link>
//           </p>
//         </div>
//       </div>

//       {/* Toast Container for popup notifications */}
//       <ToastContainer
//         position="top-right"
//         autoClose={5000}
//         hideProgressBar={false}
//         newestOnTop={false}
//         closeOnClick
//         rtl={false}
//         pauseOnFocusLoss
//         draggable
//         pauseOnHover
//         theme="light"
//         style={{
//           fontSize: '14px',
//         }}
//       />

//       {/* Add CSS for loader */}
//       <style jsx>{`
//         .loader {
//           border-top-color: #D7354B;
//           -webkit-animation: spinner 1.5s linear infinite;
//           animation: spinner 1.5s linear infinite;
//         }
//         @-webkit-keyframes spinner {
//           0% { -webkit-transform: rotate(0deg); }
//           100% { -webkit-transform: rotate(360deg); }
//         }
//         @keyframes spinner {
//           0% { transform: rotate(0deg); }
//           100% { transform: rotate(360deg); }
//         }
//       `}</style>
//     </div>
//   );
// };

// export default RegisterPage;


// src/components/RegisterPage.js
import React, { useState, useRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useAPI } from "../contextAPI";
import Navbar from "./Navbar";
import { useNavigate, Link } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { AiFillEye, AiFillEyeInvisible } from "react-icons/ai";

const RegisterPage = () => {
  const { register: registerApi, verifyOTP } = useAPI();
  const navigate = useNavigate();
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);

  const otpRefs = useRef([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm();

  // Enhanced function to extract error message from backend responses
  const getErrorMessage = (error, context = "registration") => {
    console.log(`${context} Error Object:`, error);
    
    // Handle network errors
    if (error?.code === 'ECONNABORTED' || error?.message === 'Network Error') {
      return "Network error. Please check your internet connection.";
    }
    
    // Check for axios error structure
    if (error?.response?.data) {
      const responseData = error.response.data;
      
      // Check for backend error structure from your code
      if (responseData.error) {
        // Handle specific error messages for registration
        if (context === "registration") {
          if (responseData.error.includes("User already exists") || 
              responseData.error.includes("already registered") ||
              responseData.error.includes("email exists")) {
            return "This email is already registered. Please try logging in or use a different email.";
          }
          if (responseData.error.includes("Password must be at least 6 characters long")) {
            return "Password must be at least 6 characters long.";
          }
          if (responseData.error.includes("Email format is invalid")) {
            return "Please enter a valid email address.";
          }
          if (responseData.error.includes("Email and password are required")) {
            return "Email and password are required fields.";
          }
        }
        
        // Handle specific error messages for OTP verification
        if (context === "otp") {
          if (responseData.error.includes("OTP expired or not found")) {
            return "OTP has expired. Please request a new OTP.";
          }
          if (responseData.error.includes("Invalid OTP")) {
            return "Invalid OTP. Please check the code and try again.";
          }
          if (responseData.error.includes("Email and OTP are required")) {
            return "Email and OTP are required for verification.";
          }
        }
        
        return responseData.error;
      }
      
      // Check for message field
      if (responseData.message) {
        return responseData.message;
      }
      
      // If response.data is a string
      if (typeof responseData === 'string') {
        return responseData;
      }
    }
    
    // Check for error message directly
    if (error?.message) {
      return error.message;
    }
    
    return `${context === "otp" ? "OTP verification" : "Registration"} failed. Please try again.`;
  };

  const onRegisterSubmit = async (data) => {
    setLoading(true);
    try {
      if (data.password !== data.confirmPassword) {
        toast.error("Passwords do not match.");
        setLoading(false);
        return;
      }

      const response = await registerApi({
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        password: data.password,
      });

      setEmail(data.email);
      setIsOtpSent(true);
      toast.success(
        "Registration successful! Please enter the OTP sent to your email."
      );

      reset();
    } catch (error) {
      console.error("Registration failed: ", error);
      
      // Extract and display error message with registration context
      const errorMessage = getErrorMessage(error, "registration");
      
      // Additional error handling based on status codes
      if (error?.response?.status === 400) {
        const errorData = error.response.data;
        if (errorData.error && errorData.error.includes("User already exists")) {
          toast.error("This email is already registered. Please try logging in or use a different email.");
        } else if (errorData.error) {
          toast.error(errorData.error);
        } else {
          toast.error("Invalid registration data. Please check your information.");
        }
      } else if (error?.response?.status === 500) {
        toast.error("Server error. Please try again later.");
      } else {
        toast.error(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  const onOtpSubmit = async (e) => {
    if (e) e.preventDefault(); // Prevent default form submission
    
    setLoading(true);
    try {
      const otpCode = otp.join("");
      
      // Check if OTP is complete
      if (otpCode.length !== 6) {
        toast.error("Please enter the complete 6-digit OTP.");
        setLoading(false);
        return;
      }

      const response = await verifyOTP({ email, otp: otpCode });
      toast.success("OTP verified successfully!");
      setTimeout(() => navigate("/login"), 1500);
    } catch (error) {
      console.error("OTP verification failed: ", error);
      
      // Extract and display error message with OTP context
      const errorMessage = getErrorMessage(error, "otp");
      
      if (error?.response?.status === 400) {
        const errorData = error.response.data;
        if (errorData.error && errorData.error.includes("Invalid OTP")) {
          toast.error("Invalid OTP. Please check the code and try again.");
        } else if (errorData.error && errorData.error.includes("OTP expired")) {
          toast.error("OTP has expired. Please request a new OTP.");
        } else if (errorData.error) {
          toast.error(errorData.error);
        } else {
          toast.error("Invalid OTP. Please try again.");
        }
      } else if (error?.response?.status === 500) {
        toast.error("Server error. Please try again later.");
      } else {
        toast.error(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (value, index) => {
    // Only allow numbers
    if (value && !/^\d+$/.test(value)) {
      return;
    }

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus to the next box
    if (value && index < otpRefs.current.length - 1) {
      otpRefs.current[index + 1].focus();
    }
    
    // Auto-submit if all OTP fields are filled
    const updatedOtp = [...newOtp];
    if (updatedOtp.every(digit => digit !== "") && index === otpRefs.current.length - 1) {
      // Optionally auto-submit when last digit is entered
      // Uncomment below if you want auto-submit on last digit
      // onOtpSubmit();
    }
  };

  const handleOtpKeyDown = (e, index) => {
    // Handle backspace
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpRefs.current[index - 1].focus();
    }
    
    // Handle Enter key press
    if (e.key === "Enter") {
      e.preventDefault();
      onOtpSubmit();
    }
  };

  // Auto-focus first OTP input when OTP form appears
  useEffect(() => {
    if (isOtpSent && otpRefs.current[0]) {
      otpRefs.current[0].focus();
    }
  }, [isOtpSent]);

  const password = watch("password");

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-purple-800 to-indigo-900">
      {/* Navbar */}
      <Navbar />
      
      <div className="flex-grow flex items-center justify-center px-4 py-8">
        <div className="bg-white p-6 sm:p-8 md:p-10 rounded-lg shadow-lg w-full max-w-sm sm:max-w-md mx-4">
          <h2 className="text-2xl sm:text-3xl text-center text-gray-800 font-bold mb-6 sm:mb-8">
            {isOtpSent ? "Verify OTP" : "Register Now!"}
          </h2>

          {/* Registration Form */}
          {!isOtpSent && (
            <form
              onSubmit={handleSubmit(onRegisterSubmit)}
              className="space-y-4 sm:space-y-5"
              autoComplete="off"
            >
              <div className="flex flex-col sm:flex-row sm:space-x-4 space-y-4 sm:space-y-0">
                <div className="w-full sm:w-1/2">
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                    First Name
                  </label>
                  <input
                    type="text"
                    placeholder="First Name"
                    className="w-full px-3 sm:px-4 py-2 border rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-600 text-sm sm:text-base"
                    {...register("firstName", {
                      required: "First Name is required",
                      minLength: {
                        value: 2,
                        message: "First Name must be at least 2 characters"
                      }
                    })}
                    disabled={loading}
                  />
                  {errors.firstName && (
                    <p className="text-red-500 text-xs sm:text-sm mt-1">
                      {errors.firstName.message}
                    </p>
                  )}
                </div>

                <div className="w-full sm:w-1/2">
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                    Last Name
                  </label>
                  <input
                    type="text"
                    placeholder="Last Name"
                    className="w-full px-3 sm:px-4 py-2 border rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-600 text-sm sm:text-base"
                    {...register("lastName", {
                      required: "Last Name is required",
                      minLength: {
                        value: 2,
                        message: "Last Name must be at least 2 characters"
                      }
                    })}
                    disabled={loading}
                  />
                  {errors.lastName && (
                    <p className="text-red-500 text-xs sm:text-sm mt-1">
                      {errors.lastName.message}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  placeholder="Email"
                  className="w-full px-3 sm:px-4 py-2 border rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-600 text-sm sm:text-base"
                  {...register("email", { 
                    required: "Email is required",
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: "Please enter a valid email address"
                    }
                  })}
                  disabled={loading}
                  autoComplete="username"
                />
                {errors.email && (
                  <p className="text-red-500 text-xs sm:text-sm mt-1">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div className="relative">
                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                  Password
                </label>
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  className="w-full px-3 sm:px-4 py-2 pr-12 border rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-600 text-sm sm:text-base"
                  {...register("password", {
                    required: "Password is required",
                    minLength: {
                      value: 6,
                      message: "Password must be at least 6 characters long",
                    }
                  })}
                  disabled={loading}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="absolute right-3 top-[50%] transform translate-y-[-15%] text-gray-500 hover:text-gray-700 focus:outline-none"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={loading}
                >
                  {showPassword ? (
                    <AiFillEyeInvisible size={20} className="sm:w-6 sm:h-6" />
                  ) : (
                    <AiFillEye size={20} className="sm:w-6 sm:h-6" />
                  )}
                </button>
                {errors.password && (
                  <p className="text-red-500 text-xs sm:text-sm mt-1">
                    {errors.password.message}
                    </p>
                )}
              </div>

              <div className="relative">
                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                  Confirm Password
                </label>
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm Password"
                  className="w-full px-3 sm:px-4 py-2 pr-12 border rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-600 text-sm sm:text-base"
                  {...register("confirmPassword", {
                    required: "Confirm Password is required",
                    validate: value => 
                      value === password || "Passwords do not match"
                  })}
                  disabled={loading}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="absolute right-3 top-[50%] transform translate-y-[-15%] text-gray-500 hover:text-gray-700 focus:outline-none"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  disabled={loading}
                >
                  {showConfirmPassword ? (
                    <AiFillEyeInvisible size={20} className="sm:w-6 sm:h-6" />
                  ) : (
                    <AiFillEye size={20} className="sm:w-6 sm:h-6" />
                  )}
                </button>
                {errors.confirmPassword && (
                  <p className="text-red-500 text-xs sm:text-sm mt-1">
                    {errors.confirmPassword.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                className={`w-full py-2 sm:py-3 text-white font-semibold rounded-lg transition duration-200 ${
                  loading ? "opacity-50 cursor-not-allowed" : "transform hover:scale-105"
                } text-sm sm:text-base`}
                style={{
                  background: "linear-gradient(90deg, #D7354B 0%, #2A0202 100%)",
                }}
                disabled={loading}
              >
                {loading ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Registering...
                  </span>
                ) : (
                  "Register"
                )}
              </button>
            </form>
          )}

          {/* OTP Form */}
          {isOtpSent && (
            <form onSubmit={onOtpSubmit} className="space-y-4 sm:space-y-6">
              <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                Enter OTP
              </label>
              <div className="flex justify-center space-x-2">
                {otp.map((value, index) => (
                  <input
                    key={index}
                    ref={(el) => (otpRefs.current[index] = el)}
                    type="text"
                    maxLength={1}
                    value={value}
                    onChange={(e) => handleOtpChange(e.target.value, index)}
                    onKeyDown={(e) => handleOtpKeyDown(e, index)}
                    className="w-10 h-10 sm:w-12 sm:h-12 text-center text-xl sm:text-2xl font-semibold border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    disabled={loading}
                    autoComplete="off"
                  />
                ))}
              </div>
              <button
                type="submit"
                className={`w-full py-2 sm:py-3 text-white font-semibold rounded-lg transition duration-200 ${
                  loading ? "opacity-50 cursor-not-allowed" : "transform hover:scale-105"
                } text-sm sm:text-base`}
                style={{
                  background: "linear-gradient(90deg, #D7354B 0%, #2A0202 100%)",
                }}
                disabled={loading}
              >
                {loading ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Verifying...
                  </span>
                ) : (
                  "Verify OTP"
                )}
              </button>
            </form>
          )}

          {/* Login Link */}
          <p className="text-center font-bold mt-6 sm:mt-8 text-xs sm:text-sm text-gray-500">
            Already have an account?{" "}
            <Link to="/login" className="text-red-500 font-bold hover:underline">
              Login
            </Link>
          </p>
        </div>
      </div>

      {/* Toast Container for popup notifications */}
      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
        style={{
          fontSize: '14px',
        }}
      />
    </div>
  );
};

export default RegisterPage;