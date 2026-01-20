const pdfParse = require("pdf-parse");

// Function to extract structured data from CV
const extractCVContent = async (pdfBuffer) => {
  const data = await pdfParse(pdfBuffer);
  const cvText = data.text;

  const cvContent = {
    name: extractName(cvText),
    contact: {
      email: extractEmail(cvText),
      phoneNumber: extractPhoneNumber(cvText),
      address: extractAddress(cvText),
    },
    education: extractEducation(cvText),
    certifications: extractCertifications(cvText),
    skills: extractSkills(cvText),
    about: extractAbout(cvText),
    experience: extractExperience(cvText),
    projects: extractProjects(cvText),
  };

  return cvContent;
};

// Helper function to extract the name from CV
const extractName = (cvText) => {
    // Split text into lines and clean it up
    const lines = cvText.split("\n").map((line) => line.trim()).filter(Boolean);
  
    // Check the first few lines for potential names
    for (let i = 0; i < Math.min(5, lines.length); i++) {
      const line = lines[i];
  
      // Strict regex for names: capitalized words, no numbers, minimal special characters
      const nameRegex = /^[A-Z][a-zA-Z]+(?: [A-Z][a-zA-Z]+)*$/;
  
      if (nameRegex.test(line)) {
        const nameParts = line.split(" ");
        const firstName = nameParts[0] || "N/A";
        const lastName = nameParts.length > 1 ? nameParts.slice(1).join(" ") : "N/A";
        return { firstName, lastName };
      }
    }
  
    return { firstName: "N/A", lastName: "N/A" }; // Fallback if no name is found
  };
  
  

// Helper function to extract email from CV
const extractEmail = (cvText) => {
  const emailRegex = /[\w.-]+@[\w.-]+\.[a-zA-Z]{2,7}/;
  const match = cvText.match(emailRegex);
  return match ? match[0] : "Email not found";
};

// Helper function to extract phone number from CV
const extractPhoneNumber = (cvText) => {
  const phoneRegex = /\b\d{10,12}\b/;  // Matches phone numbers (with 10 to 12 digits)
  const match = cvText.match(phoneRegex);
  return match ? match[0] : "Phone not found";
};

// Helper function to extract address from CV
const extractAddress = (cvText) => {
    // Look for common address keywords
    const addressRegex = /(Address|Location|Residence)[:\s]*([\w\s,]+)/i;
    const match = cvText.match(addressRegex);
  
    // Fallback: Look for lines that look like addresses (multiple words, commas)
    if (!match) {
      const addressFallback = cvText
        .split("\n")
        .map((line) => line.trim())
        .find((line) => line.includes(",") && line.split(" ").length > 2);
  
      return addressFallback || "Address not found";
    }
  
    return match[2].trim();
  };
  
  

// Helper function to extract education details from CV
const extractEducation = (cvText) => {
  const educationRegex = /EDUCATION.*?([A-Za-z\s]+(?: [A-Za-z]+)*)\s*(?:\d{4}-\d{4}|\d{4})/g;
  const matches = [...cvText.matchAll(educationRegex)];
  return matches.map(match => ({
    degree: match[1].trim(),
    institution: "Not Available",  // You can extract institution similarly if available
    duration: "Not Available",  // Extract dates if available
  }));
};

// Helper function to extract certifications from CV
const extractCertifications = (cvText) => {
  const certRegex = /(?:Certification|Course)\s*[:\s]*([A-Za-z\s]+)\s*by\s*([A-Za-z\s]+)/g;
  const matches = [...cvText.matchAll(certRegex)];
  return matches.map(match => ({
    name: match[1].trim(),
    institution: match[2].trim(),
    date: "TBD",  // You can extract date if available
  }));
};

// Helper function to extract skills from CV
const extractSkills = (cvText) => {
  const skillsRegex = /\b(HTML|CSS|JavaScript|Node\.JS|Express\.JS|MongoDB\.JS|MYSQL|React\.JS|GIT|AWS)\b/g;
  const matches = [...cvText.matchAll(skillsRegex)];
  return matches.map(match => match[0]);
};

// Helper function to extract about section from CV
const extractAbout = (cvText) => {
  const aboutRegex = /About\s*Me\s*([\s\S]*?)(WORK EXPERIENCE|EDUCATION|SKILLS|PROJECTS|$)/i;
  const match = cvText.match(aboutRegex);
  return match ? match[1].trim() : "About not found";
};

// Helper function to extract experience from CV
const extractExperience = (cvText) => {
  const experienceRegex = /WORK\s*EXPERIENCE\s*([\s\S]*?)(EDUCATION|PROJECTS|$)/i;
  const match = cvText.match(experienceRegex);
  if (!match) return [];
  const experienceText = match[1];
  const experienceItems = experienceText.split('\n').map(line => {
    const parts = line.split(',').map(item => item.trim());
    return {
      role: parts[0] || "Role not found",
      company: parts[1] || "Company not found",
      dateRange: parts[2] || "Date not found",
      description: parts[3] || "Description not found",
    };
  });
  return experienceItems;
};

// Helper function to extract projects from CV
const extractProjects = (cvText) => {
  const projectsRegex = /PROJECTS\s*([\s\S]*?)(WORK EXPERIENCE|EDUCATION|$)/i;
  const match = cvText.match(projectsRegex);
  return match ? match[1].trim().split('\n').map(project => ({ title: project })) : [];
};

module.exports = {
  extractCVContent
};
