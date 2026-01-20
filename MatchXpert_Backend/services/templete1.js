const puppeteer = require("puppeteer");
const path = require("path");
const fs = require("fs");

exports.generateCV = async (userData) => {
  // Safeguard against undefined user data fields
  const skills = Array.isArray(userData.Skills) ? userData.Skills : [];
  const education = Array.isArray(userData.Education)
    ? userData.Education.sort(
        (a, b) => new Date(b.endDate) - new Date(a.endDate)
      ).slice(0, 2)
    : [];
  const experiences = Array.isArray(userData.Experiences)
    ? userData.Experiences
    : [];

  // Wrap your HTML in a template literal
  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Dynamic CV</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    /* Prevent overflow of content */
    body {
      margin: 0;
      padding: 0;
    }
    .cv-container {
      max-width: 3xl;
      margin: 0 auto;
      background-color: white;
      padding: 2rem;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
      border-radius: 10px;
    }
  </style>
</head>
<body class="bg-gray-100 text-gray-800">
  <div class="cv-container">

    <!-- Header Section -->   
    <div class="text-center pb-6">
      <!-- Name in the center -->
      <h1 class="text-2xl font-bold ">${userData.firstName || "N/A"} ${userData.lastName || "N/A"}</h1>

      <!-- Contact information with blue dots -->
      <div class="flex justify-center items-center mt-2 space-x-4">
        <p>${userData.userInfo?.phoneNumber || "N/A"}</p>
        <span class="w-2 h-2 bg-blue-600 rounded-full"></span>
        <a href="mailto:${userData.email || "#"}" class="">
          ${userData.email || "N/A"}
        </a>
        <span class="w-2 h-2 bg-blue-600 rounded-full"></span>
        <p>${userData.userInfo?.Address || "N/A"}</p>
      </div>
    </div>

    <!-- Professional Summary Section --> 
    <div class="mt-6">
      <h2 class="text-lg font-bold pb-2">Professional Summary</h2>
      <p class="mt-2">${userData.userInfo?.AboutMe || "No details available."}</p>
    </div>

    <!-- Skills Section --> 
    <div class="mt-6">
      <h2 class="text-lg font-bold pb-2">Skills</h2>
      <div class="grid grid-cols-2 gap-x-8 gap-y-4 mt-2">
        ${skills.length > 0
          ? skills
              .map(
                (skill) =>
                  `<div class="flex items-center">
                    <span>• ${skill.skillName || "N/A"}</span>
                  </div>`
              )
              .join("")
          : "<p>No skills listed.</p>"}
      </div>
    </div>

    <!-- Work History Section -->
    <div class="mt-6">
      <h2 class="text-lg font-bold pb-2">Work History</h2>
      <div class="mt-2">
        ${experiences.length > 0
          ? experiences
              .map((exp) => {
                const startDate = exp.startDate
                  ? new Date(exp.startDate).toLocaleString("default", {
                      month: "short",
                      year: "numeric",
                    })
                  : "N/A";
                const endDate = exp.endDate
                  ? new Date(exp.endDate).toLocaleString("default", {
                      month: "short",
                      year: "numeric",
                    })
                  : "Present";

                return `
                <div class="mb-6"> <!-- Adjusted bottom margin -->
                  <div class="flex justify-between items-center">
                    <div class="text-sm text-gray-600">
                      <p>${startDate} - ${endDate}</p>
                    </div>
                    <div class="flex items-center">
                      <p class="font-bold">${exp.jobTitle || "N/A"}</p>
                      <span class="mx-2">|</span> <!-- Separator -->
                      <p class="text-sm">${exp.company || "N/A"}</p>
                    </div>
                  </div>

                  <div class="mt-1 text-sm text-gray-600">
                    <p>${exp.location || "N/A"}</p>
                  </div>

                  <div class="mt-2 text-sm text-gray-600">
                    <p>${exp.description || "No description provided."}</p>
                  </div>
                </div>
                `;
              })
              .join("")
          : "<p>No work history listed.</p>"}
      </div>
    </div>

    <!-- Education Section -->
    <div class="mt-6">
      <h2 class="text-xl font-bold pb-4">Education</h2>
      <div class="mt-2">
        ${education.length > 0
          ? education
              .map(
                (edu) => `
                <div class="mb-4">
                  <div class="flex justify-between items-center space-x-4">
                    <div class="flex flex-col text-sm text-gray-600">
                      <p>${edu.startDate && edu.endDate
                        ? `${new Date(edu.startDate).toLocaleString("default", {
                            month: "short",
                            year: "numeric",
                          })} - ${new Date(edu.endDate).toLocaleString("default", {
                            month: "short",
                            year: "numeric",
                          })}`
                        : edu.startDate
                        ? `${new Date(edu.startDate).toLocaleString("default", {
                            month: "short",
                            year: "numeric",
                          })} - Present`
                        : "N/A"}</p>
                    </div>
                    <div class="flex flex-col items-center text-sm">
                      <p class="font-bold">${edu.degree || "N/A"}</p>
                    </div>
                  </div>

                  <div class="flex justify-between items-center text-sm text-gray-600">
                    <p class="text-left">${edu.location || "N/A"}</p>
                    <p class="text-right">${edu.institution || "N/A"}</p>
                  </div>
                </div>`
              )
              .join("")
          : "<p>No education listed.</p>"}
      </div>
    </div>

  </div>
</body>
</html>
`;

  // Puppeteer logic to generate PDF
  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();
  console.log("Setting page content...");
  await page.setContent(html, { waitUntil: "networkidle0" });
  console.log("Generating PDF...");
  const pdfBuffer = await page.pdf({ format: "A4", printBackground: true });
  console.log("PDF generated");
  await browser.close();

  return pdfBuffer;
};

