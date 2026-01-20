// utils/profileProgress.js
export const calculateProfileProgress = (profileData) => {
  if (!profileData) return 0;
  
  let completedFields = 0;
  let totalFields = 0;

  // User Info Section
  const userInfoFields = ['firstName', 'lastName', 'email', 'phoneNumber', 'Address', 'AboutMe', 'desiredJobTitle'];
  totalFields += userInfoFields.length;
  userInfoFields.forEach(field => {
    if (profileData.userInfo?.[field]?.trim()) completedFields++;
  });

  // Education Section
  if (profileData.Education?.length > 0) {
    totalFields += 3; // degree, institution, startDate for at least one education
    const education = profileData.Education[0];
    if (education.degree?.trim()) completedFields++;
    if (education.institution?.trim()) completedFields++;
    if (education.startDate) completedFields++;
  } else {
    totalFields += 3;
  }

  // Experience Section
  if (profileData.Experiences?.length > 0) {
    totalFields += 3; // jobTitle, company, startDate for at least one experience
    const experience = profileData.Experiences[0];
    if (experience.jobTitle?.trim()) completedFields++;
    if (experience.company?.trim()) completedFields++;
    if (experience.startDate) completedFields++;
  } else {
    totalFields += 3;
  }

  // Skills Section
  if (profileData.Skills?.length > 0) {
    totalFields += 1; // at least one skill
    completedFields++;
  } else {
    totalFields += 1;
  }

  // Projects Section
  if (profileData.Projects?.length > 0) {
    totalFields += 2; // project_name, description for at least one project
    const project = profileData.Projects[0];
    if (project.project_name?.trim()) completedFields++;
    if (project.description?.trim()) completedFields++;
  } else {
    totalFields += 2;
  }

  // Certifications Section
  if (profileData.Certifications?.length > 0) {
    totalFields += 2; // title, issuer for at least one certification
    const certification = profileData.Certifications[0];
    if (certification.title?.trim()) completedFields++;
    if (certification.issuer?.trim()) completedFields++;
  } else {
    totalFields += 2;
  }

  const progress = (completedFields / totalFields) * 100;
  return Math.round(progress);
};

export const getProgressColor = (percentage) => {
  if (percentage < 30) return '#ef4444'; // red
  if (percentage < 60) return '#f59e0b'; // amber
  if (percentage < 80) return '#3b82f6'; // blue
  return '#10b981'; // green
};