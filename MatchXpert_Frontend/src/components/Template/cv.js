import React, { useRef } from "react";
import html2pdf from "html2pdf.js";

const CV = () => {
  const cvRef = useRef(); // Create a ref to reference the CV container

  // Dummy data as a JSON object
  const userData = {
    firstName: "John",
    lastName: "Doe",
    email: "john.doe@example.com",
    userInfo: {
      phoneNumber: "123-456-7890",
      Address: "123 Main St, Anytown, USA",
      AboutMe:
        "A passionate software developer with experience in building web applications.",
    },
    Skills: [
      { skillName: "JavaScript" },
      { skillName: "React" },
      { skillName: "Node.js" },
      { skillName: "CSS" },
    ],
    Experiences: [
      {
        jobTitle: "Software Engineer",
        company: "Tech Company",
        startDate: "2020-01-01",
        endDate: "2022-01-01",
        description: "Developed web applications using React and Node.js.",
      },
      {
        jobTitle: "Frontend Developer",
        company: "Another Tech Company",
        startDate: "2018-01-01",
        endDate: "2019-12-31",
        description: "Worked on UI/UX design and implementation.",
      },
    ],
    Education: [
      {
        degree: "Bachelor of Science in Computer Science",
        institution: "University of Example",
        startDate: "2014-09-01",
        endDate: "2018-06-01",
      },
    ],
    Certifications: [
      {
        title: "Certified JavaScript Developer",
        issuer: "Certification Authority",
        dateIssued: "2021-05-01",
      },
    ],
    Projects: [
      {
        dataValues: {
          project_name: "Project A",
          start_date: "2021-01-01",
          end_date: "2021-12-31",
          description: "A web application for managing tasks.",
        },
      },
    ],
  };

  const skills = Array.isArray(userData.Skills) ? userData.Skills : [];
  const education = Array.isArray(userData.Education) ? userData.Education : [];
  const experiences = Array.isArray(userData.Experiences)
    ? userData.Experiences
    : [];
  const certifications = Array.isArray(userData.Certifications)
    ? userData.Certifications
    : [];
  const projects = Array.isArray(userData.Projects) ? userData.Projects : [];

  const downloadPDF = () => {
    const element = cvRef.current; // Get the CV container
    html2pdf()
      .from(element) // Convert the element to PDF
      .save(`${userData.firstName}_${userData.lastName}_CV.pdf`); // Save the PDF with a filename
  };

  return (
    <div>
      <style>
        {`
          body {
            font-family: 'Garamond', serif;
            margin: 0;
            padding: 0;
            background-color: #f4f4f4;
            color: #333;
          }

          .cv-container {
            max-width: 800px;
            margin: 20px auto;
            background-color: #fff;
            padding: 40px;
            box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
            border-radius: 8px;
            page-break-inside: avoid;
          }

          h1 {
            font-size: 30px;
            text-align: center;
            font-weight: bold;
          }

          .contact-details {
            display: flex;
            justify-content: center;
            align-items: center;
            gap: 10px;
            margin-top: 8px;
          }

          .contact-details span {
            width: 6px;
            height: 6px;
            background-color: #3182ce;
            border-radius: 50%;
          }

          .section {
            margin-top: 30px;
            page-break-inside: avoid;
          }

          .section h2 {
            font-size: 20px;
            font-weight: bold;
            border-bottom: 2px solid #3182ce;
            padding-bottom: 8px;
            margin-bottom: 15px;
          }

          .work-experience .job, 
          .projects .project-entry {
            margin-top: 15px;
          }

          .job-title, 
          .project-title, 
          .degree, 
          .certification-title {
            font-weight: bold;
            font-size: 16px;
          }

          .company, .project-duration, .certification-duration {
            font-style: italic;
            font-size: 14px;
          }

          .skills {
            display: flex;
            flex-direction: column;
            gap: 15px;
          }

          .skills-row {
            display: flex;
            justify-content: space-between;
          }

          .skills span {
            display: inline-block;
            background-color: #3182ce;
            color: #fff;
            padding: 8px 12px;
            border-radius: 16px;
            font-size: 14px;
            text-align: center;
            flex: 1;
            margin: 0 5px;
          }

          .edu-cert-container {
            display: flex;
            justify-content: space-between;
            gap: 20px;
            margin-top: 20px;
          }

          .edu-cert-column {
            width: 48%;
          }

          .edu-cert-entry {
            margin-bottom: 15px;
          }

          .download-button {
            display: block;
            margin: 20px auto;
            padding: 10px 20px;
            background-color: #3182ce;
            color: white;
            border: none;
            border-radius: 5px;
            cursor: pointer;
            font-size: 16px;
          }

          .download-button:hover {
            background-color: #276899;
          }
        `}
      </style>

      <div className="cv-container" ref={cvRef}>
        <h1>
          {userData.firstName} {userData.lastName}
        </h1>
        <div className="contact-details">
          <p>{userData.userInfo?.phoneNumber}</p>
          <span></span>
          <a href={`mailto:${userData.email}`}>{userData.email}</a>
          <span></span>
          <p>{userData.userInfo?.Address}</p>
        </div>

        {userData.userInfo?.AboutMe && (
          <div className="section professional-summary">
            <h2>Professional Summary</h2>
            <p>{userData.userInfo.AboutMe}</p>
          </div>
        )}

        <div className="section skills">
          <h2>Skills</h2>
          <div className="skills">
            {skills.length > 0 ? (
              skills.map((skill, index) => (
                <div className="skills-row" key={index}>
                  <span>{skill.skillName}</span>
                </div>
              ))
            ) : (
              <span>No skills listed.</span>
            )}
          </div>
        </div>

        <div className="section work-experience">
          <h2>Work History</h2>
          {experiences.length > 0 ? (
            experiences.map((exp, index) => {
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

              return (
                <div className="job" key={index}>
                  <div className="job-header">
                    <p>
                      {startDate} - {endDate}
                    </p>
                    <div className="job-title">
                      <p>{exp.jobTitle}</p>
                      <p className="company">{exp.company}</p>
                    </div>
                  </div>
                  <div className="job-description">
                    <p>{exp.description}</p>
                  </div>
                </div>
              );
            })
          ) : (
            <p>No work history listed.</p>
          )}
        </div>

        <div className="section projects">
          <h2>Projects</h2>
          {projects.length > 0 ? (
            projects.map((project, index) => {
              const projectData = project.dataValues;
              const startDate = projectData.start_date
                ? new Date(projectData.start_date).toLocaleString("default", {
                    month: "short",
                    year: "numeric",
                  })
                : null;
              const endDate = projectData.end_date
                ? new Date(projectData.end_date).toLocaleString("default", {
                    month: "short",
                    year: "numeric",
                  })
                : null;

              let projectDuration = "";
              if (startDate && endDate) {
                projectDuration = `${startDate} - ${endDate}`;
              } else if (startDate) {
                projectDuration = `${startDate} - Present`;
              }

              return (
                <div className="project" key={index}>
                  <div className="project-header">
                    {projectDuration && (
                      <p className="project-duration">{projectDuration}</p>
                    )}
                    <div className="project-title">
                      <p>{projectData.project_name}</p>
                    </div>
                  </div>
                  <div className="project-description">
                    <p>{projectData.description}</p>
                  </div>
                </div>
              );
            })
          ) : (
            <p>No projects listed.</p>
          )}
        </div>

        <div className="section">
          <h2>Education & Certifications</h2>
          <div className="edu-cert-container">
            <div className="edu-cert-column">
              <h3>Education</h3>
              {education.length > 0 ? (
                education.map((edu, index) => (
                  <div className="edu-cert-entry" key={index}>
                    <p className="degree">{edu.degree}</p>
                    <p>
                      {edu.institution} |{" "}
                      <span>
                        {new Date(edu.startDate).toLocaleDateString()} -{" "}
                        {edu.endDate
                          ? new Date(edu.endDate).toLocaleDateString()
                          : "Present"}
                      </span>
                    </p>
                  </div>
                ))
              ) : (
                <p>No education listed.</p>
              )}
            </div>

            <div className="edu-cert-column">
              <h3>Certifications</h3>
              {certifications.length > 0 ? (
                certifications.map((cert, index) => (
                  <div className="edu-cert-entry" key={index}>
                    <p className="certification-title">{cert.title}</p>
                    <p>{cert.issuer}</p>
                    <p>
                      <span className="certification-duration">
                        {new Date(cert.dateIssued).toLocaleDateString()}
                      </span>
                    </p>
                  </div>
                ))
              ) : (
                <p>No certifications listed.</p>
              )}
            </div>
          </div>
        </div>

        <button className="download-button" onClick={downloadPDF}>
          Download CV as PDF
        </button>
      </div>
    </div>
  );
};

export default CV;