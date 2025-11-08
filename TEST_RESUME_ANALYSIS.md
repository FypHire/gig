# Testing Resume Analysis

## Quick Test

### 1. Check if API is working

Open your browser console (F12) and run:

```javascript
fetch('/api/resume/analyze', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    userId: 'test-user-id',
    resumeText: `
John Doe
Senior Software Engineer

SKILLS:
- JavaScript, TypeScript, React, Node.js
- Python, Django, Flask
- AWS, Docker, Kubernetes
- MongoDB, PostgreSQL

EXPERIENCE:
Senior Software Engineer at Tech Corp (2020-Present)
- Led team of 5 developers
- Built scalable microservices
- Improved performance by 40%

Software Engineer at StartupXYZ (2018-2020)
- Developed React applications
- Implemented REST APIs
- Worked with agile methodology

EDUCATION:
Bachelor of Science in Computer Science
University of Technology, 2018
    `
  })
})
.then(r => r.json())
.then(data => console.log('✅ Analysis Result:', data))
.catch(err => console.error('❌ Error:', err))
```

### 2. Expected Response

```json
{
  "success": true,
  "message": "Resume analyzed successfully",
  "analysis": {
    "summary": "Experienced Senior Software Engineer with 5+ years...",
    "skills": ["JavaScript", "TypeScript", "React", "Node.js", "Python", ...],
    "experience": "senior",
    "education": ["Bachelor of Science in Computer Science"],
    "tags": ["software-engineer", "javascript", "react", "senior", ...]
  }
}
```

### 3. Upload Test Resume

1. Go to your profile
2. Click "Edit Profile"
3. Scroll to "Resume" section
4. Upload a PDF resume
5. Watch the console for logs:
   - `🤖 Starting AI analysis for resume: filename.pdf`
   - `✅ AI Analysis Result: {...}`

### 4. Check Database

After upload, check your user document in MongoDB:
- `aiSummary` - Should have professional summary
- `aiSkills` - Array of extracted skills
- `aiTags` - Array of tags
- `aiExperience` - Experience level
- `aiEducation` - Education highlights
- `lastResumeAnalysis` - Timestamp

## Troubleshooting

### Issue: "Failed to analyze resume"

**Check 1: API Key**
```bash
# In terminal
echo $OPENROUTER_API_KEY
# Should show: sk-or-v1-...
```

**Check 2: Network**
Open browser DevTools → Network tab → Look for `/api/resume/analyze` request

**Check 3: Server Logs**
Look in your terminal for error messages

### Issue: "No response from AI"

**Solution**: The API might be using fallback mode (keyword extraction)
- Check if `OPENROUTER_API_KEY` is set in `.env`
- Restart your dev server: `npm run dev`

### Issue: "PDF text extraction failed"

**Solution**: Install pdf-parse
```bash
npm install pdf-parse
```

Then restart server.

### Issue: "Analysis takes too long"

**Normal**: First request might take 5-10 seconds
**If longer**: Check OpenRouter status at https://status.openrouter.ai/

## What Happens Behind the Scenes

1. **Upload**: Resume file → Convert to data URL → Store in database
2. **Extract**: PDF → Text extraction (using pdf-parse)
3. **Analyze**: Text → OpenRouter API (Gemini Flash) → JSON response
4. **Store**: Analysis results → User document in MongoDB
5. **Display**: AI summary shown in profile

## Viewing Results

### In Profile
The AI-generated data will be used for:
- Better job recommendations
- Skill-based matching
- Profile completeness
- Search optimization

### In Database
```javascript
// MongoDB query
db.users.findOne({ email: "your@email.com" }, {
  aiSummary: 1,
  aiSkills: 1,
  aiTags: 1,
  aiExperience: 1,
  aiEducation: 1
})
```

## Next Steps

1. ✅ Upload a test resume
2. ✅ Check console logs
3. ✅ Verify database update
4. ✅ Test job recommendations
5. ✅ Monitor API usage at https://openrouter.ai/activity

## Sample Resume for Testing

Create a file `test-resume.txt`:

```
JOHN DOE
Senior Full Stack Developer
john.doe@email.com | (555) 123-4567 | linkedin.com/in/johndoe

PROFESSIONAL SUMMARY
Experienced Full Stack Developer with 6+ years of expertise in building scalable web applications using modern technologies. Proven track record of leading development teams and delivering high-quality software solutions.

TECHNICAL SKILLS
Frontend: React, Vue.js, TypeScript, HTML5, CSS3, Tailwind CSS
Backend: Node.js, Express, Python, Django, REST APIs, GraphQL
Database: MongoDB, PostgreSQL, Redis
DevOps: Docker, Kubernetes, AWS, CI/CD, Jenkins
Tools: Git, Jira, Agile/Scrum

PROFESSIONAL EXPERIENCE

Senior Full Stack Developer | Tech Innovations Inc. | 2021 - Present
- Led a team of 5 developers in building a SaaS platform serving 10,000+ users
- Architected and implemented microservices using Node.js and Docker
- Improved application performance by 45% through optimization
- Mentored junior developers and conducted code reviews

Full Stack Developer | Digital Solutions Co. | 2018 - 2021
- Developed responsive web applications using React and Node.js
- Implemented RESTful APIs and integrated third-party services
- Collaborated with UX designers to improve user experience
- Reduced bug count by 30% through comprehensive testing

EDUCATION
Bachelor of Science in Computer Science
State University | 2014 - 2018
GPA: 3.8/4.0

CERTIFICATIONS
- AWS Certified Solutions Architect
- MongoDB Certified Developer
```

Save as PDF and upload to test the system!
