// const puppeteer = require("puppeteer");
// const path = require("path");
// const fs = require("fs");

// exports.generateCV = async (userData) => {
//   // Read the CSS file and inline it
//   const cssPath = path.join(__dirname, "../services/index.css");
//   const cssContent = fs.readFileSync(cssPath, "utf8");

//   // Safeguard against undefined user data fields
//   const skills = Array.isArray(userData.Skills) ? userData.Skills : [];
//   const education = Array.isArray(userData.Education)
//     ? userData.Education.sort(
//         (a, b) => new Date(b.endDate) - new Date(a.endDate)
//       ).slice(0, 2)
//     : [];
//   const experiences = Array.isArray(userData.Experiences)
//     ? userData.Experiences
//     : [];
//   const certifications = Array.isArray(userData.Certifications)
//     ? userData.Certifications.sort(
//         (a, b) => new Date(b.dateIssued) - new Date(a.dateIssued)
//       ).slice(0, 2)
//     : [];
//   const projects = Array.isArray(userData.Projects) ? userData.Projects : [];

//   // Create HTML for CV, inlining the CSS content
//   const html = `
//   <!DOCTYPE html>
//   <html>
//   <head>
//       <style>
//         ${cssContent}
//         /* Additional styles to adjust layout */
//         .leftPanel {
//             background-color: #5F6578;
//             padding: 10px; /* Adjusted padding for tighter layout */
//             overflow: hidden; /* Prevent overflow */
//             height: 100%; /* Ensure it takes the full height */
//             max-height: 100vh; /* Set max height to avoid overflow */
//             display: flex;
//             flex-direction: column;
//         }
//         .rightPanel {
//             background-color: white; /* White background for right panel */
//             padding: 10px; /* Adjusted padding for right panel */
//         }
//         .item {
//             margin-bottom: 10px; /* Reduced spacing between sections */
//         }
//         h2 {
//             margin-bottom: 5px; /* Tighten space under headers */
//             font-weight: bold; /* Bold headings */
//         }
//         .smallText p {
//             margin: 3px 0; /* Reduced margin for paragraphs */
//             font-weight: 1200; /* Increased visibility for left panel content */
//             opacity: 1.9; /* Increased opacity for text in left panel */
//         }
//         .degree {
//             font-weight: 600; /* Degree name slightly less bold */
//         }
//         .institution {
//             font-weight: 500; /* Institution name less bold than degree */
//         }
//         .date {
//             font-weight: 400; /* Date less bold */
//         }
//         .bottomLineSeparator {
//             border-bottom: 1px solid white; /* White separator line style */
//             padding-bottom: 10px; /* Space below the line */
//             margin-bottom: 10px; /* Space after the section */
//         }
//         .skill {
//             white-space: nowrap; /* Prevent line breaks in skills */
//             overflow: hidden; /* Prevent overflow */
//             text-overflow: ellipsis; /* Add ellipsis for overflow */
//         }
//       </style>
//       <link href="https://maxcdn.bootstrapcdn.com/font-awesome/4.2.0/css/font-awesome.min.css" rel="stylesheet">
//       <link rel="preconnect" href="https://fonts.googleapis.com">
//       <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
//       <link href="https://fonts.googleapis.com/css2?family=Archivo+Narrow&family=Julius+Sans+One&family=Open+Sans&family=Source+Sans+Pro&display=swap" rel="stylesheet">
//   </head>
//   <body>
//     <page size="A2">
//       <div class="container" style="display: flex; flex-direction: row; width: 100%; height: 100%;">
//         <div class="leftPanel" style="width: 30%; padding: 0.7cm; overflow-y: auto; max-height: 100vh;">
//           <img src="${
//             userData.userInfo?.profileUrl || "public/avatar.jpg"
//           }" alt="User Avatar" style="width: 4cm; height: 4cm; margin-bottom: 0.7cm; border-radius: 50%; border: 0.15cm solid white; object-fit: cover; object-position: 50% 50%;"/>

//           <div class="details" style="width: 100%; display: flex; flex-direction: column;">
//             <div class="item bottomLineSeparator">
//               <h2>CONTACT</h2>
//               <div class="smallText">
//                 <p><i class="fa fa-phone contactIcon" aria-hidden="true"></i> ${
//                   userData.userInfo?.phoneNumber || "N/A"
//                 }</p>
//                 <p><i class="fa fa-envelope contactIcon" aria-hidden="true"></i> <a href="mailto:${
//                   userData.email || "#"
//                 }">${userData.email || "N/A"}</a></p>
//                 <p><i class="fa fa-map-marker contactIcon" aria-hidden="true"></i> ${
//                   userData.userInfo?.Address || "N/A"
//                 }</p>
//               </div>
//             </div>

//             <div class="item bottomLineSeparator">
//               <h2>EDUCATION</h2>
//               <div class="smallText">
//                 ${
//                   education.length > 0
//                     ? education
//                         .map(
//                           (edu) => `
//                 <p class="degree">${edu.degree || "N/A"}</p>
//                 <p class="institution">${edu.institution || "N/A"}</p>
//                 <p class="date">${
//                   edu.startDate
//                     ? new Date(edu.startDate).toLocaleString("default", {
//                         month: "long",
//                         year: "numeric",
//                       })
//                     : "N/A"
//                 } - ${
//                             edu.endDate
//                               ? new Date(edu.endDate).toLocaleString(
//                                   "default",
//                                   { month: "long", year: "numeric" }
//                                 )
//                               : "Present"
//                           }</p>`
//                         )
//                         .join("")
//                     : "<p>No education listed.</p>"
//                 }
//               </div>
//             </div>

//             <div class="item bottomLineSeparator">
//               <h2>CERTIFICATIONS</h2>
//               <div class="smallText">
//                 ${
//                   certifications.length > 0
//                     ? certifications
//                         .map(
//                           (cert) => `
//                 <p class="degree">${cert.title || "N/A"}</p>
//                 <p class="institution">${cert.issuer || "N/A"}</p>
//                 <p class="date">${
//                   cert.dateIssued
//                     ? new Date(cert.dateIssued).toLocaleString("default", {
//                         month: "long",
//                         year: "numeric",
//                       })
//                     : "N/A"
//                 }</p>`
//                         )
//                         .join("")
//                     : "<p>No certifications listed.</p>"
//                 }
//               </div>
//             </div>

//             <div class="item">
//               <h2>SKILLS</h2>
//               <div class="smallText">
//                 ${
//                   skills.length > 0
//                     ? skills
//                         .map(
//                           (skill) => `
//                 <div class="skill">
//                     <span>${skill.skillName || "N/A"}</span>
//                 </div>`
//                         )
//                         .join("")
//                     : "<p>No skills listed.</p>"
//                 }
//               </div>
//             </div>
//           </div>
//         </div>

//         <div class="rightPanel" style="width: 70%; padding: 0.7cm;">
//           <div>
//            <h1>${userData.firstName || "N/A"} ${userData.lastName || "N/A"}</h1>
//             <p>${userData.userInfo?.desiredJobTitle || ""}</p>
//           </div>

//           <div class="aboutMe">
//             <h2>About Me</h2>
//             <p>${userData.userInfo?.AboutMe || "No details available."}</p>
//           </div>

//  <div class="workExperience">
//   <h2>WORK EXPERIENCE</h2>
//   ${
//     experiences.length > 0
//       ? experiences
//           .map((exp) => {
//             // Parse the dates
//             const startDate = exp.startDate ? new Date(exp.startDate) : null;
//             const endDate = exp.endDate ? new Date(exp.endDate) : null;

//             // Format dates or show "N/A" or "Present" if invalid
//             const formattedStartDate =
//               startDate && !isNaN(startDate)
//                 ? startDate.toLocaleString("default", {
//                     month: "short",
//                     year: "numeric",
//                   })
//                 : "N/A";

//             const formattedEndDate =
//               endDate && !isNaN(endDate)
//                 ? endDate.toLocaleString("default", {
//                     month: "short",
//                     year: "numeric",
//                   })
//                 : "Present";

//             return `
//               <div class="experienceItem">
//                 <div class="experienceHeader" style="display: flex; justify-content: space-between;">
//                   <p class="bolded">${exp.jobTitle || "N/A"}</p>
//                   <p class="date">${formattedStartDate} - ${formattedEndDate}</p>
//                 </div>
//                 <p class="company-location">
//                   <span>${exp.company || "N/A"}</span> | <span>${
//               exp.location || "N/A"
//             }</span>
//                 </p>
//                 <p class="description">${exp.description || ""}</p>
//               </div>`;
//           })
//           .join("")
//       : "<p>No work experience listed.</p>"
//   }
// </div>

//           <!-- Projects Section -->
// <div class="projects">
//   <h2>PROJECTS</h2>
//   ${
//     projects.length > 0
//       ? projects
//           .map(
//             (project) => `
//   <div class="projectItem">
//     <div class="flex-space-between">
//       <p class="bolded">${project.project_name || "N/A"}</p>
//       <p class="date">${
//         project.start_date
//           ? new Date(project.start_date).toLocaleString("default", {
//               month: "long",
//               year: "numeric",
//             })
//           : "N/A"
//       } - ${
//               project.end_date
//                 ? new Date(project.end_date).toLocaleString("default", {
//                     month: "long",
//                     year: "numeric",
//                   })
//                 : "Present"
//             }</p>
//     </div>
//     <p>${project.description || ""}</p>
//   </div>`
//           )
//           .join("")
//       : "<p>No projects listed.</p>"
//   }
// </div>

//         </div>
//       </div>
//     </page>
//   </body>
//   </html>
//   `;

//   const browser = await puppeteer.launch({ headless: true });
//   const page = await browser.newPage();
//   console.log("Setting page content...");
//   await page.setContent(html, { waitUntil: "networkidle0" });
//   console.log("Generating PDF...");
//   const pdfBuffer = await page.pdf({ format: "A4", printBackground: true });
//   console.log("PDF generated");
//   await browser.close();

//   return pdfBuffer;
// };
