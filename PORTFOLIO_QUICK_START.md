# 🚀 Portfolio Auto-Generation - Quick Start

## For Users

### First Time Setup (Automatic)

1. **Go to your profile** and click "Edit Profile"
2. **Scroll to Resume section**
3. **Upload your PDF resume**
4. **Wait 5-10 seconds** for AI processing
5. **Done!** Your portfolio is automatically generated

Your profile will now have:
- ✅ Professional bio
- ✅ Skills list
- ✅ Projects with descriptions
- ✅ Work experience
- ✅ Education history

### Already Have a Resume? (Manual)

1. **Go to Edit Profile**
2. **Scroll to Resume section**
3. **Click "🤖 Generate Portfolio from Resume"**
4. **Confirm** the action
5. **Wait** for processing
6. **Refresh** to see your new portfolio

## For Developers

### Setup

1. **Add OpenRouter API key** to `.env`:
   ```
   OPENROUTER_API_KEY=your_key_here
   ```

2. **Install dependencies** (if not already):
   ```bash
   npm install pdf-parse
   ```

3. **Start dev server**:
   ```bash
   npm run dev
   ```

### Test the Feature

**Option 1: Use the UI**
- Upload a resume through Edit Profile modal
- Check console for logs
- Verify portfolio sections are populated

**Option 2: Use the test script**
```bash
node test-portfolio-generation.js
```

**Option 3: Direct API call**
```bash
curl -X POST http://localhost:3000/api/resume/generate-portfolio \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "your_user_id",
    "resumeText": "Your resume text here...",
    "resumeUrl": ""
  }'
```

### How to Customize

**Change AI Model:**
Edit `app/api/resume/generate-portfolio/route.ts`:
```typescript
model: 'nvidia/nemotron-nano-12b-v2-vl:free', // Change this
```

Available free models:
- `google/gemini-flash-1.5`
- `meta-llama/llama-3.2-3b-instruct:free`
- `mistralai/mistral-7b-instruct:free`

**Modify Extraction Prompt:**
Edit the system message in `generatePortfolioWithAI()` function

**Add More Fields:**
1. Update User model in `models/User.ts`
2. Update API response in `route.ts`
3. Update frontend to display new fields

## Troubleshooting

### "Portfolio generation failed"
- Check if OpenRouter API key is set
- Check console for detailed error logs
- Verify resume is a valid PDF
- Try with a different resume

### "PDF extraction failed"
- Ensure PDF.js is loaded (check browser console)
- Try a different PDF (some PDFs are image-based)
- Check if PDF is corrupted

### Portfolio looks incomplete
- AI might not have extracted all data
- Try regenerating with "Generate Portfolio" button
- Manually edit missing sections

### No API key
- System will use basic keyword extraction
- Results will be less accurate
- Get a free OpenRouter API key at https://openrouter.ai

## Tips for Best Results

### Resume Format
- ✅ Use clear section headers (Experience, Education, Projects)
- ✅ Include dates in standard format (MM/YYYY)
- ✅ List technologies and skills explicitly
- ✅ Use bullet points for responsibilities
- ❌ Avoid image-based PDFs
- ❌ Avoid complex formatting

### Example Good Resume Structure
```
EXPERIENCE
Software Engineer | Company Name | Jan 2020 - Present
- Built web applications using React and Node.js
- Implemented CI/CD pipelines

PROJECTS
E-Commerce Platform
- Full-stack application with payment integration
- Technologies: React, Node.js, MongoDB
- Link: github.com/user/project

EDUCATION
Bachelor of Science in Computer Science
University Name | 2016 - 2020
GPA: 3.8/4.0
```

## What Gets Extracted

### From Experience Section
- Company name
- Job title/position
- Start and end dates
- Location
- Responsibilities and achievements
- Technologies used

### From Projects Section
- Project name
- Description
- Technologies/tools used
- Links (GitHub, live demo)
- Duration/dates

### From Education Section
- Institution name
- Degree type
- Field of study
- Graduation date
- GPA/grades
- Relevant coursework

### Additional
- Professional summary/bio
- Skills list
- Certifications (if mentioned)

## Support

- 📖 Full documentation: `PORTFOLIO_GENERATOR_GUIDE.md`
- 🔧 Implementation details: `IMPLEMENTATION_SUMMARY.md`
- 🐛 Issues: Create a GitHub issue
- 💬 Questions: Contact the development team
