# AI Portfolio Generator

## Overview
Automatically generate your portfolio sections (Projects, Experience, Education) from your uploaded resume using AI.

## Features

### 1. Automatic Portfolio Generation on Resume Upload
When you upload a resume in the Edit Profile modal, the system will:
- Extract text from your PDF resume
- Analyze it with AI (using OpenRouter API)
- Automatically populate:
  - **Projects**: Title, description, technologies, dates
  - **Experience**: Company, position, responsibilities, dates, location
  - **Education**: Institution, degree, field of study, dates, grades
  - **Skills**: Extracted technical and soft skills
  - **Bio**: Professional summary

### 2. Manual Portfolio Generation
If you already have a resume uploaded:
1. Go to Edit Profile
2. Scroll to the Resume section
3. Click "🤖 Generate Portfolio from Resume"
4. Confirm the action
5. Your portfolio will be automatically populated

## API Endpoints

### `/api/resume/generate-portfolio`
**POST** - Generate portfolio sections from resume

**Request Body:**
```json
{
  "userId": "user_id",
  "resumeText": "extracted text from resume",
  "resumeUrl": "resume URL (optional)"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Portfolio generated successfully",
  "portfolio": {
    "bio": "Professional bio",
    "skills": ["skill1", "skill2"],
    "projects": [...],
    "experience": [...],
    "education": [...]
  }
}
```

## How It Works

1. **Text Extraction**: PDF.js extracts text from the uploaded resume on the client-side
2. **AI Analysis**: Text is sent to OpenRouter API (using free models like `nvidia/nemotron-nano-12b-v2-vl:free`)
3. **Structured Parsing**: AI extracts structured data in JSON format
4. **Database Update**: User profile is updated with the generated portfolio data
5. **Fallback**: If AI fails, basic keyword extraction is used as fallback

## Configuration

Set your OpenRouter API key in `.env`:
```
OPENROUTER_API_KEY=your_key_here
```

If no API key is provided, the system will use basic keyword extraction as a fallback.

## Usage in Components

### EditProfileModal
- Automatic generation on resume upload
- Manual "Generate Portfolio" button for existing resumes

### OnboardingFlow
- Can be integrated to generate portfolio during onboarding

### Utility Functions
Import from `app/utils/portfolioGenerator.ts`:
```typescript
import { 
  generatePortfolioFromResume, 
  analyzeResumeWithAI,
  extractTextFromPDF 
} from '@/app/utils/portfolioGenerator'
```

## Data Structure

### Projects
```typescript
{
  title: string
  description: string
  technologies: string[]
  link: string
  startDate: string
  endDate: string
}
```

### Experience
```typescript
{
  company: string
  position: string
  description: string
  startDate: string
  endDate: string
  location: string
  skills: string[]
}
```

### Education
```typescript
{
  institution: string
  degree: string
  field: string
  startDate: string
  endDate: string
  grade: string
  description: string
}
```

## Notes

- Portfolio generation happens automatically when uploading a resume
- Users can regenerate their portfolio anytime from existing resumes
- The system uses AI for accurate extraction but has fallbacks for reliability
- All data is stored in the User model in MongoDB
