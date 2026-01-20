import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import Navbar from "./Navbar";
import logo from "../assets/logo.png";

import profileImage from "../assets/Profile.png";
import cvGenerationImage from "../assets/cvgenerate.png";
import cvAnalysisImage from "../assets/cvanalysisimg.png";
import cvRewriteImage from "../assets/cvrewrite.png";

// Import company logos
import googleLogo from "../assets/google.png";
import spotifyLogo from "../assets/spotify.png";
import shopifyLogo from "../assets/shopify.png";
import netflixLogo from "../assets/netflex.png";
import airbnbLogo from "../assets/airbnb.png";
import amazonLogo from "../assets/amazon.png";
import microsoftLogo from "../assets/microsoft.png";
import metaLogo from "../assets/meta.png";
import adobeLogo from "../assets/adobe.png";
import linkedinLogo from "../assets/linkdin.png";
import twitterLogo from "../assets/apple.png";
import uberLogo from "../assets/uber.png";
import tlaLogo from "../assets/nike.png";
import loginLogo from "../assets/salesforce.png";

import {
  TiSocialFacebook,
  TiSocialTwitter,
  TiSocialLinkedin,
} from "react-icons/ti";
import { SlSocialInstagram } from "react-icons/sl";
import { HiOutlineCheckBadge } from "react-icons/hi2";
import {
  FaUpload,
  FaFileAlt,
  FaRegFileAlt,
  FaMagic,
  FaChartLine,
  FaCheck,
  FaBriefcase,
  FaFileContract,
  FaCommentDots,
  FaBullseye,
  FaHandshake,
  FaTasks,
  FaUser,
  FaBook,
  FaAward,
  FaCode,
  FaFolder,
  FaDownload,
  FaEdit,
  FaSearch,
  FaRobot,
  FaGoogle,
  FaSpotify,
  FaShopify,
  FaAirbnb,
  FaAmazon,
  FaMicrosoft,
  FaLinkedin,
  FaTwitter,
  FaUber,
  FaSignInAlt,
  FaTimes,
  FaChevronDown
} from "react-icons/fa";
import { SiNetflix, SiAdobe, SiMeta } from "react-icons/si";

function Home() {
  const navigate = useNavigate();
  const heroRef = useRef(null);

  // Animation effect for hero section
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const elements = entry.target.querySelectorAll('.hero-animate');
            elements.forEach((el, index) => {
              setTimeout(() => {
                el.classList.add('animate-slide-in');
              }, index * 300);
            });
          }
        });
      },
      { threshold: 0.3 }
    );

    if (heroRef.current) {
      observer.observe(heroRef.current);
    }

    return () => {
      if (heroRef.current) {
        observer.unobserve(heroRef.current);
      }
    };
  }, []);

  // Company logos data for Trusted By section
  const trustedCompanies = [
    {
      id: 1,
      logo: googleLogo,
    },
    {
      id: 2,
      logo: spotifyLogo,
    },
    {
      id: 3,
      logo: shopifyLogo,
    },
    {
      id: 4,
      logo: netflixLogo,
    },
    {
      id: 5,
      logo: airbnbLogo,
    },
    {
      id: 6,
      logo: amazonLogo,
    },
    {
      id: 7,
      logo: microsoftLogo,
    },
    {
      id: 8,
      logo: metaLogo,
    },
    {
      id: 9,
      logo: tlaLogo,
    },
    {
      id: 10,
      logo: adobeLogo,
    },
    {
      id: 11,
      logo: linkedinLogo,
    },
    {
      id: 12,
      logo: twitterLogo,
    },
    {
      id: 13,
      logo: loginLogo,
    },
    {
      id: 14,
      logo: uberLogo,
    }
  ];

  // Client wants: "Your path to secure a job offer" with actual process steps
  const functionalitySteps = [
    {
      step: "01",
      title: "Complete Your Professional Profile",
      image: profileImage,
      imageAlt: "Professional Profile Management Interface",
      rightDescription: "Build a complete profile in 6 sections or upload your resume to auto-fill your details with 95% accuracy and track your progress in real time.",
      features: [
        "Upload resume to auto-fill profile sections",
        "6 comprehensive sections for complete profile",
        "Real-time progress tracking",
      ],
      icon: FaUser,
      bgColor: "bg-gradient-to-br from-purple-600 to-indigo-600"
    },
    {
      step: "02",
      title: "Generate Professional Resumes with AI",
      image: cvGenerationImage,
      imageAlt: "Resume Generation with Multiple Templates",
      rightDescription: "Create polished resumes instantly using our 3 professional templates: Starter (Free), Executive (Premium), and Modern Professional (Premium). Export as PDF and toggle edit mode.",
      features: [
        "3 professional resume templates",
        "One-click PDF download",
        "Edit mode for quick adjustments",
      ],
      icon: FaFileAlt,
      bgColor: "bg-gradient-to-br from-indigo-600 to-purple-600"
    },
    {
      step: "03",
      title: "Analyze & Match Your Resume with Jobs",
      image: cvAnalysisImage,
      imageAlt: "Resume Analysis Dashboard",
      rightDescription: "Upload job descriptions and your resume to get detailed match analysis. Identify missing skills, keyword gaps, and receive actionable improvement suggestions with comprehensive match scores.",
      features: [
        "Detailed job match percentage",
        "Missing skills identification",
        "Keyword optimization tips",
        "ATS compatibility check"
      ],
      icon: FaChartLine,
      bgColor: "bg-gradient-to-br from-purple-700 to-indigo-700"
    },
    {
      step: "04",
      title: "AI-Powered Resume Rewriting",
      image: cvRewriteImage,
      imageAlt: "AI Resume Rewriting Interface",
      rightDescription: "Automatically rewrite your resume with AI to include missing skills from job descriptions. Get ATS-optimized versions that pass automated screenings with enhanced content and formatting.",
      features: [
        "Automatic skill integration",
        "ATS optimization",
        "Content enhancement",
        "Professional formatting"
      ],
      icon: FaRobot,
      bgColor: "bg-gradient-to-br from-indigo-700 to-purple-800"
    },
  ];

  // Data for the "Without/With MatchXpert" section
  const comparisonData = {
    without: [
      "Time-consuming to customize each resume and cover letter",
      "Uncertain about passing ATS filters",
      "Generic messages to recruiters and hiring managers",
      "Feeling anxious and underprepared for interviews",
      "Lack of confidence in negotiating salary and benefits",
      "Difficulty tracking application statuses and progress"
    ],
    with: [
      "Create customized resumes and cover letters within seconds",
      "Breeze through ATS filters with ease",
      "Send personalized messages to recruiters and hiring managers",
      "Feel confident and prepared for real interviews",
      "Negotiate your salary and benefits with clarity and assurance",
      "Keep track of your application statuses and progress effortlessly"
    ]
  };

  // FAQ state and data
  const [openFAQ, setOpenFAQ] = useState(null);

 // Replace the existing faqData array with this updated version
const faqData = [
  {
    question: "How does the professional profile builder work?",
    answer: "Our profile builder simplifies your setup in 6 comprehensive sections. Simply upload your existing resume, and our AI will auto-fill your profile with 95% accuracy. You can also build it manually section by section. Track your progress in real-time as you complete each part of your professional profile."
  },
  {
    question: "What resume templates are available and how do they work?",
    answer: "We offer 3 professional resume templates: Starter (Free), Executive (Premium), and Modern Professional (Premium). Each template is ATS-friendly and designed for different career levels. You can switch between templates with one click, edit content in real-time, and download your resume as a professionally formatted PDF instantly."
  },
  {
    question: "How accurate is the resume analysis and job matching?",
    answer: "Our AI-powered analysis provides detailed match scores by comparing your resume against job descriptions. It identifies missing skills, keyword gaps, and ATS compatibility issues. The system analyzes key elements like required skills, experience levels, and industry terminology to give you actionable insights for improvement."
  },
  {
    question: "What does the AI resume rewriting feature do?",
    answer: "The AI rewriting tool automatically enhances your resume by integrating missing keywords and skills from job descriptions. It optimizes your content for Applicant Tracking Systems (ATS) while maintaining your original experience and achievements. The rewritten versions are professionally formatted and designed to pass automated screenings."
  },
  {
    question: "How does the 4-step process save me time?",
    answer: "Traditional job searching requires hours of manual work: rewriting resumes for each application, analyzing job descriptions manually, and guessing what employers want. Our 4-step process automates these tasks, saving 10+ hours weekly. Upload once, generate multiple resumes, get instant analysis, and let AI handle the rewriting."
  },
  {
    question: "Is my data secure when I upload my resume?",
    answer: "Absolutely. We use enterprise-grade security with encryption for all uploaded documents. Your resume and personal information are stored securely and never shared with third parties. You maintain full control over your data and can delete it anytime from your dashboard."
  },
 
  {
    question: "Do I need technical skills to use MatchXpert?",
    answer: "No technical skills required! Our platform is designed for everyone. The interface is intuitive with guided steps, helpful tooltips, and visual progress tracking. Whether you're tech-savvy or just getting started, you can easily navigate through all 4 steps without any training."
  },
  {
    question: "How does the ATS optimization work?",
    answer: "Our system analyzes job descriptions to identify keywords and formatting requirements that ATS systems prioritize. The AI then optimizes your resume structure, keyword placement, and formatting to ensure it passes through automated screenings. We also check for common ATS pitfalls like complex formatting or missing sections."
  }
];


  // Pricing Plans Data
const pricingPlans = [
  {
    id: 1,
    name: "Basic",
    price: 0,
    description: "Perfect for getting started",
    paymentType: "Free Forever",
    popular: false,
    gradientBackground: "linear-gradient(135deg, rgba(64, 48, 187, 0.95) 0%, rgba(22, 1, 52, 0.95) 100%)",
    buttonBackground: "white",
    buttonColor: "#4030BB",
    buttonHoverBackground: "#f0f0f0",
    buttonHoverColor: "#160134",
    buttonText: "Get Started with Basic",
    note: "No credit card required",
    features: [
      "Basic Profile Builder",
      "1 Professional Resume Template",
      "Basic Resume Analysis",
      "PDF Download",
    
    ]
  },
  {
    id: 2,
    name: "Advanced",
    price: 10,
    description: "Perfect for serious job seekers",
    paymentType: "one-time payment",
    popular: true,
    gradientBackground: "linear-gradient(135deg, rgba(215, 53, 75, 0.95) 0%, rgba(42, 2, 2, 0.95) 100%)",
    buttonBackground: "white",
    buttonColor: "#D7354B",
    buttonHoverBackground: "#f0f0f0",
    buttonHoverColor: "#2A0202",
    buttonText: "Get Started with Advanced",
    note: "No hidden fees • 30-day money-back guarantee",
    features: [
      "Complete Profile Builder with Resume Import",
      "3 Professional Resume Templates",
      "Advanced Resume Analysis & Job Matching",
      "AI-Powered Resume Rewriting",
      "Priority Support & PDF Downloads",

    ]
  },
  {
    id: 3,
    name: "Premium",
    price: 20,
    description: "Perfect for career acceleration",
    paymentType: "one-time payment",
    popular: false,
    gradientBackground: "linear-gradient(135deg, rgba(134, 130, 173, 0.95) 0%, rgba(15, 10, 61, 0.95) 100%)",
    buttonBackground: "white",
    buttonColor: "#8682AD",
    buttonHoverBackground: "#f0f0f0",
    buttonHoverColor: "#0F0A3D",
    buttonText: "Get Started with Premium",
    note: "All features included • Priority support",
    features: [
      "Everything in Advanced, plus:",
      "Unlimited AI Resume Rewrites",
      "Advanced Job Matching Algorithm",
      "Personalized Career Coach Access",
      "Resume ATS Optimization Reports",
      "Exclusive Template Collection",
     
    ]
  }
];

  // Toggle function for FAQ items
  const toggleFAQ = (index) => {
    setOpenFAQ(openFAQ === index ? null : index);
  };

  // Glass effect style for boxes
  const glassEffectStyle = {
    background: "rgba(255, 255, 255, 0.08)",
    backdropFilter: "blur(20px)",
    border: "1px solid rgba(255, 255, 255, 0.18)",
    boxShadow: `
      0 8px 32px 0 rgba(31, 38, 135, 0.37),
      0 4px 12px 0 rgba(31, 38, 135, 0.15),
      inset 0 1px 0 rgba(255, 255, 255, 0.25),
      inset 0 -1px 0 rgba(0, 0, 0, 0.1)
    `,
  };

  return (
    <div className="min-h-screen w-full bg-white text-gray-800 overflow-x-hidden">
      {/* Navbar */}
      <div className="w-full">
        <Navbar />
      </div>

      {/* ==================== UPDATED HERO SECTION WITH ANIMATION ==================== */}
      <section
        ref={heroRef}
        className="flex flex-col text-left py-8 sm:py-12 md:py-20 px-4 sm:px-6 md:px-12 bg-gradient-to-b from-purple-800 to-indigo-900"
      >
        {/* Main Heading - Broken into three lines with animation */}
        <h1 className="text-2xl sm:text-3xl text-white md:text-3xl lg:text-4xl poppins-extrabold mb-4 md:mb-4">
          <span className="hero-animate block opacity-0 translate-x-[-100px] transition-all duration-700 ease-out">
            Unlock Your Job Offer — Build, Analyze & Optimize Your Resume with AI
          </span>
        </h1>

        {/* Description Text with animation */}
        <p className="text-sm sm:text-base md:text-lg lg:text-2xl text-white lato-semibold mb-8 md:mb-12 leading-relaxed">
          <span className="hero-animate inline opacity-0 translate-x-[-100px] transition-all duration-700 ease-out delay-300">
            Create your professional profile, generate ATS-friendly resumes, analyze job descriptions, and rewrite your resume with AI — all in one proven 4-step process designed to help you get hired faster.
          </span>
        </p>

        {/* Get Started Button with animation */}
        <button
          onClick={() => navigate("/login")}
          className="
            hero-animate
            inline-flex w-fit
            items-center justify-center
            py-3 px-8 sm:px-10 md:px-12
            text-white lato-bold
            rounded-[29px]
            text-base sm:text-lg md:text-xl
            shadow-lg hover:shadow-xl
            transition-all duration-700 ease-out delay-500
            transform hover:scale-105
            opacity-0 translate-x-[-100px]
            mb-0 md:mb-20

          "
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
        >
          Get Started
        </button>
      </section>

     <section className="py-4 md:py-20 px-4 bg-white">
  <div className="max-w-full mx-auto">

    {/* Heading */}
    <h2
      className="
        text-center 
        text-2xl sm:text-3xl md:text-4xl 
        poppins-bold 
        mb-8 md:mb-10   /* 👈 heading se first row ka gap zyada */
        px-4 
        leading-tight
      "
      style={{
        background: "linear-gradient(90deg, #D7354B 0%, #2A0202 100%)",
        WebkitBackgroundClip: "text",
        WebkitTextFillColor: "transparent",
        backgroundClip: "text",
      }}
    >
      Trusted by Job Seekers Hired at Top-Tier Firms
    </h2>

    {/* ================= FIRST ROW (Zyada Gap) ================= */}
    <div
      className="
        grid
        grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7
        gap-x-6 gap-y-4     /* 👈 upar wali line loose */
        justify-items-center
        mb-3               /* 👈 first & second row ka gap controlled */
      "
    >
      {trustedCompanies.slice(0, 7).map((company) => (
        <img
          key={company.id}
          src={company.logo}
          alt={company.name}
          className="w-24 h-24 md:w-28 md:h-28 object-contain"
        />
      ))}
    </div>

    {/* ================= REST ROWS (Chipkay Howay) ================= */}
    <div
      className="
        grid
        grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7
        gap-x-2 gap-y-1     /* 👈 neeche wali lines tight */
        justify-items-center
      "
    >
      {trustedCompanies.slice(7).map((company) => (
        <img
          key={company.id}
          src={company.logo}
          alt={company.name}
          className="w-26 h-26 md:w-26 md:h-24 object-contain"
        />
      ))}
    </div>

  </div>
</section>




      {/* ==================== UPDATED: YOUR PATH TO JOB OFFER SECTION ==================== */}
      <section className="relative w-full flex flex-col items-center justify-center overflow-hidden px-4 py-8 sm:py-12 md:py-10 bg-white">
        <div className="relative max-w-full w-full">
          {/* Heading - Updated with gradient color */}
          <h1 
            className="text-center text-2xl sm:text-3xl md:text-4xl poppins-bold mb-3 md:mb-4 lg:mb-6 px-4"
            style={{
              background: "linear-gradient(90deg, #D7354B 0%, #2A0202 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            Your Path to Secure a Job Offer
          </h1>

          <p className="max-w-3xl text-center text-sm sm:text-base md:text-lg text-gray-600 mb-12 mx-auto px-4">
            Follow our proven 4-step process to transform your job search with AI-powered tools
          </p>

          {/* Steps */}
          <div className="space-y-12 md:space-y-16">
            {functionalitySteps.map((step, index) => {
              const isOdd = index % 2 === 0;

              return (
                <div
                  key={index}
                  className={`flex flex-col lg:flex-row items-center gap-6 md:gap-8 w-full ${!isOdd ? "lg:flex-row-reverse" : ""}`}
                >
                  {/* IMAGE */}
                  <div className="lg:w-1/2 flex justify-center items-center">
                    <div
                      className="w-full p-2 md:p-4 rounded-2xl md:rounded-3xl overflow-hidden flex justify-center items-center"
                      style={glassEffectStyle}
                    >
                      <img
                        src={step.image}
                        alt={step.imageAlt}
                        className="w-full h-full object-contain rounded-xl"
                      />
                    </div>
                  </div>

                  {/* CONTENT */}
                  <div className="lg:w-1/2 flex flex-col justify-center">
                    <div 
                      className="w-full p-4 md:p-6 lg:p-8 rounded-2xl"
                      // style={glassEffectStyle}
                    >
                      {/* Step Number */}
                      <div
                        className="w-12 h-12 md:w-16 md:h-16 rounded-xl md:rounded-2xl flex items-center justify-center shadow-xl mb-4 md:mb-6"
                        style={{ 
                          background: "linear-gradient(90deg, #D7354B, #2A0202)",
                          boxShadow: "0 4px 15px rgba(215, 53, 75, 0.3)"
                        }}
                      >
                        <span className="text-white text-lg md:text-2xl font-bold">{step.step}</span>
                      </div>

                      <h3 className="text-gray-800 text-xl md:text-2xl lg:text-3xl font-bold mb-3 md:mb-4">
                        {step.title}
                      </h3>

                      <p className="text-gray-600 text-sm md:text-base mb-4 md:mb-6">
                        {step.rightDescription}
                      </p>

                      <ul className="space-y-2 mb-4 md:mb-6">
                        {step.features.map((feature, i) => (
                          <li key={i} className="flex items-start">
                            <HiOutlineCheckBadge size={14} className="text-green-500 mt-1 mr-2 flex-shrink-0" />
                            <span className="text-gray-700 text-xs md:text-sm">{feature}</span>
                          </li>
                        ))}
                      </ul>

                     
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom CTA */}
          <div className="text-center mt-12 md:mt-16">
            <button
              onClick={() => navigate("/login")}
              className="py-3 px-6 md:py-3 md:px-10 text-white rounded-full text-sm md:text-base transition hover:scale-105 shadow-lg"
              style={{ 
                background: "linear-gradient(90deg, #D7354B, #2A0202)",
                boxShadow: "0 4px 15px rgba(215, 53, 75, 0.3)"
              }}
            >
              Start Your 4-Step Journey Now
            </button>
          </div>
        </div>
      </section>

      {/* ==================== WHY MATCHXPERT WORKS SECTION ==================== */}
      <section className="w-full py-12 md:py-16 px-4 sm:px-6 md:px-8 bg-white">
        <div className="max-w-full mx-auto">
          {/* Heading - Updated with gradient color */}
          <h2 
            className="text-center text-2xl sm:text-3xl md:text-4xl poppins-bold mb-4 md:mb-6"
            style={{
              background: "linear-gradient(90deg, #D7354B 0%, #2A0202 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            Why MatchXpert Works
          </h2>
          
          <p className="text-center text-gray-600 text-sm sm:text-base md:text-lg lato-semibold mb-8 md:mb-12 max-w-3xl mx-auto px-4">
            A streamlined platform that transforms your job search with AI-powered tools in just 4 steps
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
            {/* Stat 1: Profile Completion */}
            <div 
              className="rounded-2xl p-6 md:p-8 text-center transition-all duration-300 hover:scale-105"
              style={glassEffectStyle}
            >
              <div className="flex justify-center mb-4">
                <div className="w-16 h-16 rounded-full flex items-center justify-center shadow-lg"
                  style={{ 
                    background: "linear-gradient(90deg, #D7354B, #2A0202)",
                    boxShadow: "0 4px 15px rgba(215, 53, 75, 0.3)"
                  }}>
                  <FaUser className="text-white text-2xl" />
                </div>
              </div>
              <h3 className="text-3xl md:text-4xl lg:text-5xl poppins-bold text-gray-800 mb-2">95%</h3>
              <p className="text-gray-600 text-sm md:text-base lato-medium">
                Resume auto-fill accuracy rate for completing your professional profile
              </p>
            </div>

            {/* Stat 2: Resume Templates */}
            <div 
              className="rounded-2xl p-6 md:p-8 text-center transition-all duration-300 hover:scale-105"
              style={glassEffectStyle}
            >
              <div className="flex justify-center mb-4">
                <div className="w-16 h-16 rounded-full flex items-center justify-center shadow-lg"
                  style={{ 
                    background: "linear-gradient(90deg, #4030BB, #160134)",
                    boxShadow: "0 4px 15px rgba(64, 48, 187, 0.3)"
                  }}>
                  <FaFileAlt className="text-white text-2xl" />
                </div>
              </div>
              <h3 className="text-3xl md:text-4xl lg:text-5xl poppins-bold text-gray-800 mb-2">3</h3>
              <p className="text-gray-600 text-sm md:text-base lato-medium">
                Professional resume templates with one-click PDF download and editing
              </p>
            </div>

            {/* Stat 3: Analysis Features */}
            <div 
              className="rounded-2xl p-6 md:p-8 text-center transition-all duration-300 hover:scale-105"
              style={glassEffectStyle}
            >
              <div className="flex justify-center mb-4">
                <div className="w-16 h-16 rounded-full flex items-center justify-center shadow-lg"
                  style={{ 
                    background: "linear-gradient(90deg, #D7354B, #2A0202)",
                    boxShadow: "0 4px 15px rgba(215, 53, 75, 0.3)"
                  }}>
                  <FaChartLine className="text-white text-2xl" />
                </div>
              </div>
              <h3 className="text-3xl md:text-4xl lg:text-5xl poppins-bold text-gray-800 mb-2">4</h3>
              <p className="text-gray-600 text-sm md:text-base lato-medium">
                Comprehensive analysis tools: match scores, skills gap, keywords, and ATS checks
              </p>
            </div>

            {/* Stat 4: AI Optimization */}
            <div 
              className="rounded-2xl p-6 md:p-8 text-center transition-all duration-300 hover:scale-105"
              style={glassEffectStyle}
            >
              <div className="flex justify-center mb-4">
                <div className="w-16 h-16 rounded-full flex items-center justify-center shadow-lg"
                  style={{ 
                    background: "linear-gradient(90deg, #4030BB, #160134)",
                    boxShadow: "0 4px 15px rgba(64, 48, 187, 0.3)"
                  }}>
                  <FaRobot className="text-white text-2xl" />
                </div>
              </div>
              <h3 className="text-3xl md:text-4xl lg:text-5xl poppins-bold text-gray-800 mb-2">100%</h3>
              <p className="text-gray-600 text-sm md:text-base lato-medium">
                ATS-optimized resume rewriting with automatic skill integration
              </p>
            </div>
          </div>

          {/* CTA Button - Centered */}
          <div className="text-center mt-10 md:mt-12">
            <button
              onClick={() => navigate("/login")}
              className="py-3 px-8 md:py-4 md:px-12 text-white rounded-full text-base md:text-lg transition hover:scale-105 font-bold shadow-lg"
              style={{
                background: "linear-gradient(90deg, #D7354B 0%, #2A0202 100%)",
                boxShadow: "0 4px 15px rgba(215, 53, 75, 0.3)"
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background =
                  "linear-gradient(90deg, #8682AD 0%, #0F0A3D 100%)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.background =
                  "linear-gradient(90deg, #D7354B 0%, #2A0202 100%)")
              }
            >
              Start Your 4-Step Journey Today
            </button>
          </div>
        </div>
      </section>

      {/* ==================== THE MATCHXPERT DIFFERENCE SECTION ==================== */}
      <section className="w-full py-12 md:py-20 px-4 sm:px-6 md:px-8 bg-white">
        <div className="max-w-full mx-auto">
          {/* Heading - Updated with gradient color */}
          <h2 
            className="text-center text-2xl sm:text-3xl md:text-4xl poppins-bold mb-4 md:mb-6"
            style={{
              background: "linear-gradient(90deg, #D7354B 0%, #2A0202 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            The MatchXpert Difference
          </h2>

          <p className="text-center text-gray-600 text-sm sm:text-base md:text-lg lato-semibold mb-8 md:mb-12 max-w-3xl mx-auto px-4">
            See how traditional job searching compares to our AI-powered approach
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 lg:gap-12">
            {/* Traditional Job Search - Pain Points */}
            <div 
              className="rounded-2xl p-6 md:p-8"
              style={glassEffectStyle}
            >
              <div className="flex items-center mb-6">
                <div className="w-10 h-10 rounded-full flex items-center justify-center mr-4 shadow-lg"
                  style={{ 
                    background: "linear-gradient(90deg, #D7354B, #2A0202)",
                    boxShadow: "0 4px 15px rgba(215, 53, 75, 0.3)"
                  }}>
                  <FaTimes className="text-white text-lg" />
                </div>
                <h3 className="text-gray-800 text-xl md:text-2xl poppins-bold">Without MatchXpert</h3>
              </div>

              <ul className="space-y-4">
                <li className="flex items-start">
                  <FaTimes className="text-red-500 mt-1 mr-3 flex-shrink-0" size={14} />
                  <span className="text-gray-700 text-sm md:text-base">Re-enter your information on every job site manually</span>
                </li>
                <li className="flex items-start">
                  <FaTimes className="text-red-500 mt-1 mr-3 flex-shrink-0" size={14} />
                  <span className="text-gray-700 text-sm md:text-base">Use generic resume templates that fail ATS scans</span>
                </li>
                <li className="flex items-start">
                  <FaTimes className="text-red-500 mt-1 mr-3 flex-shrink-0" size={14} />
                  <span className="text-gray-700 text-sm md:text-base">Apply to jobs without knowing your match percentage</span>
                </li>
                <li className="flex items-start">
                  <FaTimes className="text-red-500 mt-1 mr-3 flex-shrink-0" size={14} />
                  <span className="text-gray-700 text-sm md:text-base">Rewrite your resume from scratch for each application</span>
                </li>
                <li className="flex items-start">
                  <FaTimes className="text-red-500 mt-1 mr-3 flex-shrink-0" size={14} />
                  <span className="text-gray-700 text-sm md:text-base">Never learn why your applications get rejected</span>
                </li>
                <li className="flex items-start">
                  <FaTimes className="text-red-500 mt-1 mr-3 flex-shrink-0" size={14} />
                  <span className="text-gray-700 text-sm md:text-base">Spend hours every week with minimal results</span>
                </li>
              </ul>
            </div>

            {/* MatchXpert 4-Step Process - Solution */}
            <div 
              className="rounded-2xl p-6 md:p-8"
              style={glassEffectStyle}
            >
              <div className="flex items-center mb-6">
                <div className="w-10 h-10 rounded-full flex items-center justify-center mr-4 shadow-lg"
                  style={{ 
                    background: "linear-gradient(90deg, #4030BB, #160134)",
                    boxShadow: "0 4px 15px rgba(64, 48, 187, 0.3)"
                  }}>
                  <HiOutlineCheckBadge className="text-white text-xl" />
                </div>
                <h3 className="text-gray-800 text-xl md:text-2xl poppins-bold">With MatchXpert</h3>
              </div>

              <ul className="space-y-4">
                <li className="flex items-start">
                  <HiOutlineCheckBadge className="text-green-500 mt-1 mr-3 flex-shrink-0" size={16} />
                  <span className="text-gray-700 text-sm md:text-base">Upload your resume once - auto-fills 6 profile sections with 95% accuracy</span>
                </li>
                <li className="flex items-start">
                  <HiOutlineCheckBadge className="text-green-500 mt-1 mr-3 flex-shrink-0" size={16} />
                  <span className="text-gray-700 text-sm md:text-base">Generate professional resumes instantly from 3 ATS-friendly templates</span>
                </li>
                <li className="flex items-start">
                  <HiOutlineCheckBadge className="text-green-500 mt-1 mr-3 flex-shrink-0" size={16} />
                  <span className="text-gray-700 text-sm md:text-base">Get detailed match scores showing exactly how you fit each job</span>
                </li>
                <li className="flex items-start">
                  <HiOutlineCheckBadge className="text-green-500 mt-1 mr-3 flex-shrink-0" size={16} />
                  <span className="text-gray-700 text-sm md:text-base">AI automatically rewrites your resume with missing keywords for each job</span>
                </li>
                {/* <li className="flex items-start">
                  <HiOutlineCheckBadge className="text-green-500 mt-1 mr-3 flex-shrink-0" size={16} />
                  <span className="text-gray-700 text-sm md:text-base">Track all your applications in one place with real-time progress</span>
                </li> */}
                <li className="flex items-start">
                  <HiOutlineCheckBadge className="text-green-500 mt-1 mr-3 flex-shrink-0" size={16} />
                  <span className="text-gray-700 text-sm md:text-base">Save 10+ hours weekly with automated tools and one-click PDF exports</span>
                </li>
              </ul>
            </div>
          </div>

          {/* CTA Button */}
          <div className="text-center mt-10 md:mt-12">
            <button
              onClick={() => navigate("/login")}
              className="py-3 px-8 md:py-4 md:px-12 text-white rounded-full text-base md:text-lg transition hover:scale-105 font-bold shadow-lg"
              style={{
                background: "linear-gradient(90deg, #D7354B 0%, #2A0202 100%)",
                boxShadow: "0 4px 15px rgba(215, 53, 75, 0.3)"
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background =
                  "linear-gradient(90deg, #8682AD 0%, #0F0A3D 100%)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.background =
                  "linear-gradient(90deg, #D7354B 0%, #2A0202 100%)")
              }
            >
              Start Your AI-Powered Job Search
            </button>
          </div>
        </div>
      </section>

      {/* ==================== FREQUENTLY ASKED QUESTIONS ==================== */}
      <section className="w-full py-12 md:py-20 px-4 sm:px-6 md:px-8 bg-white">
        <div className="max-w-full mx-auto">
          <h2 className="text-center text-2xl sm:text-3xl md:text-4xl poppins-bold mb-4 md:mb-6"
            style={{
              background: "linear-gradient(90deg, #D7354B 0%, #2A0202 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}>
            Frequently Asked Questions
          </h2>

          <p className="text-center text-gray-600 text-sm sm:text-base md:text-lg lato-semibold mb-8 md:mb-12 max-w-2xl mx-auto px-4">
            Get answers to common questions about how MatchXpert can transform your job search journey.
          </p>

          <div className="space-y-4">
            {faqData.map((item, index) => (
              <div
                key={index}
                className="rounded-xl p-4 md:p-6 transition-all duration-300 cursor-pointer hover:shadow-lg"
                style={glassEffectStyle}
                onClick={() => toggleFAQ(index)}
              >
                <div className="flex justify-between items-center">
                  <div className="flex items-start flex-1">
                    <div className={`w-6 h-6 md:w-8 md:h-8 rounded-full flex items-center justify-center mr-3 md:mr-4 flex-shrink-0 transition-all duration-300 ${openFAQ === index ? 'rotate-180' : ''} shadow-lg`}
                      style={{
                        background: openFAQ === index 
                          ? "linear-gradient(90deg, #8682AD 0%, #0F0A3D 100%)"
                          : "linear-gradient(90deg, #D7354B 0%, #2A0202 100%)",
                        boxShadow: "0 4px 15px rgba(215, 53, 75, 0.3)"
                      }}>
                      <span className="text-white text-xs md:text-sm font-bold">{index + 1}</span>
                    </div>
                    <div className="flex-1">
                      <h3 className="text-gray-800 text-base md:text-lg lg:text-xl poppins-semibold mb-1">
                        {item.question}
                      </h3>
                      {openFAQ === index && (
                        <div className="mt-3 animate-fadeIn">
                          <p className="text-gray-600 text-sm md:text-base leading-relaxed">
                            {item.answer}
                          </p>
                          <div className="mt-4 pt-4 border-t border-gray-300">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate("/login");
                              }}
                              className="inline-flex items-center text-sm font-medium"
                              style={{
                                background: "linear-gradient(90deg, #D7354B 0%, #2A0202 100%)",
                                WebkitBackgroundClip: "text",
                                WebkitTextFillColor: "transparent",
                                backgroundClip: "text",
                              }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.background = "linear-gradient(90deg, #8682AD 0%, #0F0A3D 100%)";
                                e.currentTarget.style.WebkitBackgroundClip = "text";
                                e.currentTarget.style.backgroundClip = "text";
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.background = "linear-gradient(90deg, #D7354B 0%, #2A0202 100%)";
                                e.currentTarget.style.WebkitBackgroundClip = "text";
                                e.currentTarget.style.backgroundClip = "text";
                              }}
                            >
                              <span>Get started with this feature →</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="ml-4 flex-shrink-0">
                    <div className={`w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center transition-all duration-300 ${openFAQ === index ? 'rotate-180' : ''} shadow-lg`}
                      style={{
                        background: openFAQ === index 
                          ? "linear-gradient(90deg, #8682AD 0%, #0F0A3D 100%)"
                          : "linear-gradient(90deg, #D7354B 0%, #2A0202 100%)",
                        boxShadow: "0 4px 15px rgba(215, 53, 75, 0.3)"
                      }}>
                      <FaChevronDown className="w-4 h-4 md:w-5 md:h-5 text-white" />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
{/* ==================== FINAL SAME-HEIGHT PRICING SECTION ==================== */}
<section className="py-10  sm:py-14 md:py-20 px-4 bg-white overflow-visible">

  <h2
    className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl poppins-bold text-center mb-3"
    style={{
      background: "linear-gradient(90deg, #D7354B 0%, #2A0202 100%)",
      WebkitBackgroundClip: "text",
      WebkitTextFillColor: "transparent",
    }}
  >
    Choose Your Right Plan
  </h2>

  <p className="text-sm sm:text-base md:text-lg text-gray-600 text-center max-w-full mx-auto mb-8 md:mb-12">
    Start your 4-step journey to landing your dream job with our AI-powered tools.
  </p>

  {/* Grid */}
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 max-w-full mx-auto items-stretch overflow-visible">

    {/* BASIC PLAN */}
    <div
      className="relative flex flex-col h-full rounded-2xl transition-all duration-300 hover:-translate-y-2 overflow-visible"
      style={{
        background: "linear-gradient(135deg, rgba(64, 48, 187, 0.95) 0%, rgba(22, 1, 52, 0.95) 100%)",
        border: "1px solid rgba(255,255,255,0.25)",
        boxShadow: "0 10px 30px rgba(0,0,0,0.15)",
      }}
    >
      <div className="p-6 sm:p-8 flex flex-col h-full">
        {/* Header */}
        <div className="flex justify-between items-start gap-4 mb-6">
          <div>
            <h3 className="text-2xl sm:text-3xl poppins-bold text-white">Basic</h3>
            <p className="text-gray-200 text-sm sm:text-base mt-2">
              Perfect for getting started with your profile
            </p>
          </div>
          <div className="text-right">
            <p className="text-3xl sm:text-4xl poppins-bold text-white">$0</p>
            <p className="text-gray-200 text-xs sm:text-sm">Free Forever</p>
          </div>
        </div>

        {/* 4-Step Process Features */}
        <div className="mb-6">
          <h4 className="text-white text-lg font-semibold mb-3">Your 4-Step Journey:</h4>
          <div className="space-y-3">
            {/* Step 1 */}
            <div className="flex items-start">
              <div className="w-6 h-6 rounded-full flex items-center justify-center mr-3 flex-shrink-0 bg-purple-500">
                <span className="text-white text-xs font-bold">1</span>
              </div>
              <div>
                <p className="text-white text-sm font-medium">Basic Profile Builder</p>
                <p className="text-gray-300 text-xs">Manual profile creation without resume import</p>
              </div>
            </div>
            
            {/* Step 2 */}
            <div className="flex items-start">
              <div className="w-6 h-6 rounded-full flex items-center justify-center mr-3 flex-shrink-0 bg-purple-500">
                <span className="text-white text-xs font-bold">2</span>
              </div>
              <div>
                <p className="text-white text-sm font-medium">1 Resume Template (Starter)</p>
                <p className="text-gray-300 text-xs">Basic ATS-friendly template with PDF download</p>
              </div>
            </div>
            
            {/* Step 3 - Limited */}
            <div className="flex items-start">
              <div className="w-6 h-6 rounded-full flex items-center justify-center mr-3 flex-shrink-0 bg-purple-400">
                <span className="text-white text-xs font-bold">3</span>
              </div>
              <div>
                <p className="text-white text-sm font-medium">Basic Resume Analysis</p>
                <p className="text-gray-300 text-xs">Limited match score without detailed insights</p>
              </div>
            </div>
            
            {/* Step 4 - Not Included */}
            <div className="flex items-start opacity-60">
              <div className="w-6 h-6 rounded-full flex items-center justify-center mr-3 flex-shrink-0 bg-gray-500">
                <span className="text-white text-xs font-bold">4</span>
              </div>
              <div>
                <p className="text-white text-sm font-medium">AI Resume Rewriting</p>
                <p className="text-gray-300 text-xs">Not included in Basic plan</p>
              </div>
            </div>
          </div>
        </div>

        {/* CTA */}
        <button
          onClick={() => navigate("/login")}
          className="mt-auto w-full py-3 sm:py-4 rounded-full lato-bold text-base sm:text-lg transition hover:opacity-90 hover:shadow-xl bg-white text-[#4030BB]"
        >
          Get Started with Basic
        </button>
        <p className="text-center text-gray-300 text-xs sm:text-sm mt-4">
          No credit card required
        </p>
      </div>
    </div>

    {/* ADVANCED PLAN - MOST POPULAR */}
    <div
      className="relative flex flex-col h-full rounded-2xl transition-all duration-300 hover:-translate-y-2 overflow-visible lg:scale-105 lg:z-10"
      style={{
        background: "linear-gradient(135deg, rgba(215, 53, 75, 0.95) 0%, rgba(42, 2, 2, 0.95) 100%)",
        border: "1px solid rgba(255,255,255,0.25)",
        boxShadow: "0 20px 50px rgba(215,53,75,0.45)",
      }}
    >
      {/* MOST POPULAR BADGE */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
        <span className="bg-white text-[#D7354B] text-xs font-bold px-4 py-1 rounded-full shadow-xl">
          MOST POPULAR
        </span>
      </div>

      <div className="p-6 sm:p-8 flex flex-col h-full">
        {/* Header */}
        <div className="flex justify-between items-start gap-4 mb-6">
          <div>
            <h3 className="text-2xl sm:text-3xl poppins-bold text-white">Advanced</h3>
            <p className="text-gray-200 text-sm sm:text-base mt-2">
              Complete 4-step process with AI optimization
            </p>
          </div>
          <div className="text-right">
            <p className="text-3xl sm:text-4xl poppins-bold text-white">$10</p>
            <p className="text-gray-200 text-xs sm:text-sm">one-time payment</p>
          </div>
        </div>

        {/* 4-Step Process Features */}
        <div className="mb-6">
          <h4 className="text-white text-lg font-semibold mb-3">Complete 4-Step Journey:</h4>
          <div className="space-y-3">
            {/* Step 1 */}
            <div className="flex items-start">
              <div className="w-6 h-6 rounded-full flex items-center justify-center mr-3 flex-shrink-0 bg-red-500">
                <span className="text-white text-xs font-bold">1</span>
              </div>
              <div>
                <p className="text-white text-sm font-medium">Complete Profile Builder</p>
                <p className="text-gray-300 text-xs">Upload resume to auto-fill 6 sections with 95% accuracy</p>
              </div>
            </div>
            
            {/* Step 2 */}
            <div className="flex items-start">
              <div className="w-6 h-6 rounded-full flex items-center justify-center mr-3 flex-shrink-0 bg-red-500">
                <span className="text-white text-xs font-bold">2</span>
              </div>
              <div>
                <p className="text-white text-sm font-medium">3 Professional Resume Templates</p>
                <p className="text-gray-300 text-xs">Starter, Executive & Modern Professional with PDF export</p>
              </div>
            </div>
            
            {/* Step 3 */}
            <div className="flex items-start">
              <div className="w-6 h-6 rounded-full flex items-center justify-center mr-3 flex-shrink-0 bg-red-500">
                <span className="text-white text-xs font-bold">3</span>
              </div>
              <div>
                <p className="text-white text-sm font-medium">Advanced Resume Analysis</p>
                <p className="text-gray-300 text-xs">Detailed match scores, skills gap, keywords & ATS checks</p>
              </div>
            </div>
            
            {/* Step 4 */}
            <div className="flex items-start">
              <div className="w-6 h-6 rounded-full flex items-center justify-center mr-3 flex-shrink-0 bg-red-500">
                <span className="text-white text-xs font-bold">4</span>
              </div>
              <div>
                <p className="text-white text-sm font-medium">AI Resume Rewriting</p>
                <p className="text-gray-300 text-xs">Automatic skill integration & ATS optimization</p>
              </div>
            </div>
          </div>
        </div>

        {/* Additional Features */}
        {/* <div className="mt-4 pt-4 border-t border-gray-600">
          <p className="text-white text-sm font-medium mb-2">Also Includes:</p>
          <ul className="space-y-2">
            <li className="flex items-start">
              <HiOutlineCheckBadge size={16} className="text-green-300 mt-0.5 mr-2 flex-shrink-0" />
              <span className="text-gray-100 text-sm">Edit mode for quick adjustments</span>
            </li>
            <li className="flex items-start">
              <HiOutlineCheckBadge size={16} className="text-green-300 mt-0.5 mr-2 flex-shrink-0" />
              <span className="text-gray-100 text-sm">One-click template switching</span>
            </li>
            <li className="flex items-start">
              <HiOutlineCheckBadge size={16} className="text-green-300 mt-0.5 mr-2 flex-shrink-0" />
              <span className="text-gray-100 text-sm">Priority support</span>
            </li>
          </ul>
        </div> */}

        {/* CTA */}
        <button
          onClick={() => navigate("/login")}
          className="mt-auto w-full py-3 sm:py-4 rounded-full lato-bold text-base sm:text-lg transition hover:opacity-90 hover:shadow-xl bg-white text-[#D7354B]"
        >
          Get Started with Advanced
        </button>
        <p className="text-center text-gray-300 text-xs sm:text-sm mt-4">
        Transparent pricing • Risk-free experience
        </p>
      </div>
    </div>

    {/* PREMIUM PLAN */}
    <div
      className="relative flex flex-col h-full rounded-2xl transition-all duration-300 hover:-translate-y-2 overflow-visible"
      style={{
        background: "linear-gradient(135deg, rgba(134, 130, 173, 0.95) 0%, rgba(15, 10, 61, 0.95) 100%)",
        border: "1px solid rgba(255,255,255,0.25)",
        boxShadow: "0 10px 30px rgba(0,0,0,0.15)",
      }}
    >
      <div className="p-6 sm:p-8 flex flex-col h-full">
        {/* Header */}
        <div className="flex justify-between items-start gap-4 mb-6">
          <div>
            <h3 className="text-2xl sm:text-3xl poppins-bold text-white">Premium</h3>
            <p className="text-gray-200 text-sm sm:text-base mt-2">
              Maximum optimization for career acceleration
            </p>
          </div>
          <div className="text-right">
            <p className="text-3xl sm:text-4xl poppins-bold text-white">$20</p>
            <p className="text-gray-200 text-xs sm:text-sm">one-time payment</p>
          </div>
        </div>

        {/* 4-Step Process Features */}
        <div className="mb-6">
          <h4 className="text-white text-lg font-semibold mb-3">Enhanced 4-Step Journey:</h4>
          <div className="space-y-3">
            {/* Step 1 - Enhanced */}
            <div className="flex items-start">
              <div className="w-6 h-6 rounded-full flex items-center justify-center mr-3 flex-shrink-0 bg-purple-400">
                <span className="text-white text-xs font-bold">1</span>
              </div>
              <div>
                <p className="text-white text-sm font-medium">Premium Profile Builder</p>
                <p className="text-gray-300 text-xs">Enhanced auto-fill with 99% accuracy & progress analytics</p>
              </div>
            </div>
            
            {/* Step 2 - Enhanced */}
            <div className="flex items-start">
              <div className="w-6 h-6 rounded-full flex items-center justify-center mr-3 flex-shrink-0 bg-purple-400">
                <span className="text-white text-xs font-bold">2</span>
              </div>
              <div>
                <p className="text-white text-sm font-medium">3 Professional Resume Templates</p>
                <p className="text-gray-300 text-xs">Executive collection with advanced customization</p>
              </div>
            </div>
            
            {/* Step 3 - Enhanced */}
            <div className="flex items-start">
              <div className="w-6 h-6 rounded-full flex items-center justify-center mr-3 flex-shrink-0 bg-purple-400">
                <span className="text-white text-xs font-bold">3</span>
              </div>
              <div>
                <p className="text-white text-sm font-medium">Advanced Job Matching</p>
                <p className="text-gray-300 text-xs">Industry-specific analysis & competitor benchmarking</p>
              </div>
            </div>
            
            {/* Step 4 - Enhanced */}
            <div className="flex items-start">
              <div className="w-6 h-6 rounded-full flex items-center justify-center mr-3 flex-shrink-0 bg-purple-400">
                <span className="text-white text-xs font-bold">4</span>
              </div>
              <div>
                <p className="text-white text-sm font-medium">Unlimited AI Rewrites</p>
                <p className="text-gray-300 text-xs">Multi-version generation & ATS optimization reports</p>
              </div>
            </div>
          </div>
        </div>

        {/* Premium-Only Features */}
        {/* <div className="mt-4 pt-4 border-t border-gray-600">
          <p className="text-white text-sm font-medium mb-2">Premium Exclusive:</p>
          <ul className="space-y-2">
            <li className="flex items-start">
              <HiOutlineCheckBadge size={16} className="text-purple-300 mt-0.5 mr-2 flex-shrink-0" />
              <span className="text-gray-100 text-sm">Personalized Career Coach Access</span>
            </li>
            <li className="flex items-start">
              <HiOutlineCheckBadge size={16} className="text-purple-300 mt-0.5 mr-2 flex-shrink-0" />
              <span className="text-gray-100 text-sm">Resume ATS Optimization Reports</span>
            </li>
            <li className="flex items-start">
              <HiOutlineCheckBadge size={16} className="text-purple-300 mt-0.5 mr-2 flex-shrink-0" />
              <span className="text-gray-100 text-sm">Exclusive Template Collection</span>
            </li>
            <li className="flex items-start">
              <HiOutlineCheckBadge size={16} className="text-purple-300 mt-0.5 mr-2 flex-shrink-0" />
              <span className="text-gray-100 text-sm">Priority 24/7 Support</span>
            </li>
          </ul>
        </div> */}

        {/* CTA */}
        <button
          onClick={() => navigate("/login")}
          className="mt-auto w-full py-3 sm:py-4 rounded-full lato-bold text-base sm:text-lg transition hover:opacity-90 hover:shadow-xl bg-white text-[#8682AD]"
        >
          Get Started with Premium
        </button>
        <p className="text-center text-gray-300 text-xs sm:text-sm mt-4">
          All features included • Priority support
        </p>
      </div>
    </div>
  </div>
</section>


      {/* Footer Section */}
      <footer
         className="w-full py-8 sm:py-12 md:py-20"
  style={{
    background: "linear-gradient(to bottom, #2d3748, #000000, #8b0000)",
  }}
      >
       <div className="container mx-auto flex flex-col md:flex-row justify-around text-gray-300 px-4 space-y-6 sm:space-y-8 md:space-y-0">
          {/* Logo and Description */}
          <div className="flex flex-col items-center md:items-start">
            <img
              src={logo}
              alt="MatchXpert Logo"
              className="w-30 sm:w-28 md:w-36 lg:w-42 mb-3 sm:mb-4 md:mb-6"
              style={{
                filter:
                  "drop-shadow(0 4px 6px rgba(0, 0, 0, 0.5)) brightness(1.1) contrast(1.2)",
              }}
            />
            <p className="text-sm mb-2 sm:mb-3 md:mb-4 lato-bold text-center md:text-left">
              Career consultation
            </p>
            <p
              className="text-xs lato-bold text-center md:text-left mb-1"
              style={{ color: "#8F8989" }}
            >
              Created by companyname
            </p>

            <p
              className="text-xs lato-bold text-center md:text-left mt-1 sm:mt-2"
              style={{ color: "#8F8989" }}
            >
              © 2024 MatchXpert - All rights reserved.
            </p>
          </div>

          {/* Product Links */}
          <div className="flex flex-col items-center md:items-start">
            <h4 className="lato-bold mb-1 sm:mb-2" style={{ color: "#8F8989" }}>
              Product
            </h4>
            <ul className="space-y-1 sm:space-y-2">
              <li>
                <Link to="/" className="hover:text-white lato-bold text-sm sm:text-base">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white lato-bold text-sm sm:text-base">
                  Pricing
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white lato-bold text-sm sm:text-base">
                  Profile Builder
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white lato-bold text-sm sm:text-base">
                  Resume Generator
                </Link>
              </li>
            </ul>
          </div>

          {/* Company Links */}
          <div className="flex flex-col items-center md:items-start">
            <h4 className="lato-bold mb-1 sm:mb-2" style={{ color: "#8F8989" }}>
              Company
            </h4>
            <Link to="/" className="hover:text-white lato-bold text-sm sm:text-base">
              MatchXpert
            </Link>
          </div>

          {/* Legal Links */}
          <div className="flex flex-col items-center md:items-start">
            <h4 className="lato-bold mb-1 sm:mb-2" style={{ color: "#8F8989" }}>
              Legal
            </h4>
            <ul className="space-y-1 sm:space-y-2">
              <li>
                <Link to="/terms" className="hover:text-white lato-bold text-sm sm:text-base">
                  Terms & Conditions
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-white lato-bold text-sm sm:text-base">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/data-policy" className="hover:text-white lato-bold text-sm sm:text-base">
                  Google User Data Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </footer>

      {/* Add CSS for animation */}
      <style jsx>{`
        .animate-slide-in {
          opacity: 1 !important;
          transform: translateX(0) !important;
        }
        
        @media (max-width: 640px) {
          .hero-animate {
            transition-duration: 500ms !important;
          }
        }
      `}</style>
    </div>
  );
}

export default Home;