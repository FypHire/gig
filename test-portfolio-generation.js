// Test script for portfolio generation API
// Run with: node test-portfolio-generation.js

const sampleResumeText = `
John Doe
Software Engineer
john.doe@email.com | (555) 123-4567 | linkedin.com/in/johndoe

PROFESSIONAL SUMMARY
Experienced Full-Stack Developer with 5+ years of expertise in building scalable web applications using React, Node.js, and cloud technologies. Passionate about creating efficient, user-friendly solutions.

SKILLS
- Frontend: React, TypeScript, Next.js, Tailwind CSS, HTML5, CSS3
- Backend: Node.js, Express, Python, Django, REST APIs, GraphQL
- Database: MongoDB, PostgreSQL, MySQL, Redis
- Cloud & DevOps: AWS, Docker, Kubernetes, CI/CD, Git
- Other: Agile, Scrum, TDD, Microservices

WORK EXPERIENCE

Senior Software Engineer | Tech Corp Inc. | San Francisco, CA
January 2021 - Present
- Led development of microservices architecture serving 1M+ users
- Implemented CI/CD pipelines reducing deployment time by 60%
- Mentored team of 5 junior developers
- Technologies: React, Node.js, AWS, Docker, Kubernetes

Software Engineer | StartupXYZ | Remote
June 2019 - December 2020
- Built responsive web applications using React and TypeScript
- Developed RESTful APIs with Node.js and Express
- Collaborated with design team to implement pixel-perfect UIs
- Technologies: React, Node.js, MongoDB, AWS

Junior Developer | WebSolutions Ltd. | New York, NY
August 2018 - May 2019
- Maintained and enhanced existing web applications
- Fixed bugs and implemented new features
- Participated in code reviews and agile ceremonies
- Technologies: JavaScript, HTML, CSS, jQuery, PHP

PROJECTS

E-Commerce Platform
- Built full-stack e-commerce platform with payment integration
- Implemented shopping cart, user authentication, and admin dashboard
- Technologies: React, Node.js, MongoDB, Stripe API
- Link: github.com/johndoe/ecommerce-platform
- Duration: March 2022 - August 2022

Task Management App
- Developed real-time collaborative task management application
- Features: drag-and-drop, real-time updates, team collaboration
- Technologies: React, Socket.io, Node.js, PostgreSQL
- Link: taskmaster.app
- Duration: January 2021 - May 2021

Weather Dashboard
- Created weather dashboard with data visualization
- Integrated multiple weather APIs for accurate forecasts
- Technologies: React, D3.js, OpenWeather API
- Duration: September 2020 - November 2020

EDUCATION

Bachelor of Science in Computer Science
University of California, Berkeley | Berkeley, CA
September 2014 - May 2018
GPA: 3.8/4.0
Relevant Coursework: Data Structures, Algorithms, Web Development, Database Systems

CERTIFICATIONS
- AWS Certified Solutions Architect - Associate (2022)
- MongoDB Certified Developer (2021)

OPEN SOURCE CONTRIBUTIONS
- React: Fixed accessibility issues in core components (50+ stars)
- Next.js: Improved documentation and examples (100+ stars)
- Express: Added middleware for rate limiting (30+ stars)
`

async function testPortfolioGeneration() {
  console.log('🧪 Testing Portfolio Generation API\n')
  
  try {
    const response = await fetch('http://localhost:3000/api/resume/generate-portfolio', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        userId: 'test-user-id-123',
        resumeText: sampleResumeText,
        resumeUrl: ''
      })
    })

    console.log('📥 Response Status:', response.status)
    
    if (!response.ok) {
      const error = await response.json()
      console.error('❌ Error:', error)
      return
    }

    const data = await response.json()
    console.log('\n✅ Success!\n')
    console.log('📊 Generated Portfolio:\n')
    console.log('Bio:', data.portfolio.bio)
    console.log('\nSkills:', data.portfolio.skills)
    console.log('\nProjects:', JSON.stringify(data.portfolio.projects, null, 2))
    console.log('\nExperience:', JSON.stringify(data.portfolio.experience, null, 2))
    console.log('\nEducation:', JSON.stringify(data.portfolio.education, null, 2))
    
  } catch (error) {
    console.error('❌ Test failed:', error)
  }
}

// Run the test
testPortfolioGeneration()
