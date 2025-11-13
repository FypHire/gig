# Portfolio Generation Flow Diagram

## User Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER UPLOADS RESUME                      │
└─────────────────────────┬───────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────────┐
│                    EditProfileModal.tsx                          │
│  • User clicks "Upload Resume"                                   │
│  • Selects PDF file                                              │
│  • handleResumeFileSelect() triggered                            │
└─────────────────────────┬───────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────────┐
│                   PDF.js (Client-Side)                           │
│  • extractTextFromPDF(file)                                      │
│  • Extracts text from all pages                                  │
│  • Returns plain text string                                     │
└─────────────────────────┬───────────────────────────────────────┘
                          │
                          ├──────────────┬──────────────┐
                          ▼              ▼              ▼
        ┌─────────────────────┐  ┌──────────────────────────┐
        │  Resume Analysis    │  │  Portfolio Generation    │
        │  /api/resume/       │  │  /api/resume/            │
        │  analyze            │  │  generate-portfolio      │
        └─────────┬───────────┘  └──────────┬───────────────┘
                  │                         │
                  ▼                         ▼
        ┌─────────────────────┐  ┌──────────────────────────┐
        │  OpenRouter API     │  │  OpenRouter API          │
        │  • Extract summary  │  │  • Extract projects      │
        │  • Extract tags     │  │  • Extract experience    │
        │  • Extract skills   │  │  • Extract education     │
        └─────────┬───────────┘  └──────────┬───────────────┘
                  │                         │
                  └──────────┬──────────────┘
                             ▼
                  ┌──────────────────────┐
                  │   MongoDB Update     │
                  │   User Model         │
                  │   • aiSummary        │
                  │   • aiTags           │
                  │   • aiSkills         │
                  │   • projects         │
                  │   • experience       │
                  │   • education        │
                  └──────────┬───────────┘
                             ▼
                  ┌──────────────────────┐
                  │   Success Message    │
                  │   Page Refresh       │
                  │   Portfolio Visible  │
                  └──────────────────────┘
```

## Manual Generation Flow

```
┌─────────────────────────────────────────────────────────────────┐
│              USER CLICKS "GENERATE PORTFOLIO"                    │
│              (Already has resume uploaded)                       │
└─────────────────────────┬───────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Confirmation Dialog                           │
│  "Generate your portfolio automatically from your resume?"       │
└─────────────────────────┬───────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────────┐
│                   Get Latest Resume                              │
│  • Retrieve from formData.resumes                                │
│  • Extract PDF text if needed                                    │
└─────────────────────────┬───────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────────┐
│              POST /api/resume/generate-portfolio                 │
│  • userId                                                        │
│  • resumeText                                                    │
│  • resumeUrl                                                     │
└─────────────────────────┬───────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────────┐
│                   AI Processing                                  │
│  • Parse resume structure                                        │
│  • Extract all sections                                          │
│  • Format as JSON                                                │
└─────────────────────────┬───────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────────┐
│                   Update User Profile                            │
│  • Save to MongoDB                                               │
│  • Return success response                                       │
└─────────────────────────┬───────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────────┐
│                   Success & Refresh                              │
│  • Show success message                                          │
│  • window.location.reload()                                      │
│  • User sees populated portfolio                                 │
└─────────────────────────────────────────────────────────────────┘
```

## API Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Frontend                                 │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  EditProfileModal.tsx                                     │   │
│  │  • Resume upload UI                                       │   │
│  │  • Generate portfolio button                              │   │
│  │  • PDF extraction (PDF.js)                                │   │
│  └────────────────────┬─────────────────────────────────────┘   │
└───────────────────────┼─────────────────────────────────────────┘
                        │
                        │ HTTP POST
                        │
┌───────────────────────▼─────────────────────────────────────────┐
│                      Backend API                                 │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  /api/resume/generate-portfolio/route.ts                 │   │
│  │  • Validate request                                       │   │
│  │  • Extract PDF text (if needed)                           │   │
│  │  • Call AI service                                        │   │
│  │  • Update database                                        │   │
│  │  • Return response                                        │   │
│  └────────────────────┬─────────────────────────────────────┘   │
└───────────────────────┼─────────────────────────────────────────┘
                        │
                        ├──────────────┬──────────────┐
                        │              │              │
                        ▼              ▼              ▼
            ┌───────────────┐  ┌──────────┐  ┌──────────────┐
            │  OpenRouter   │  │ MongoDB  │  │  Fallback    │
            │  AI Service   │  │ Database │  │  Extraction  │
            │  (Primary)    │  │          │  │  (Backup)    │
            └───────────────┘  └──────────┘  └──────────────┘
```

## Data Flow

```
Resume PDF
    │
    ▼
PDF.js Extraction
    │
    ▼
Plain Text
    │
    ├─────────────────────────────────────┐
    │                                     │
    ▼                                     ▼
AI Analysis                      Portfolio Generation
    │                                     │
    ▼                                     ▼
{                                    {
  summary: "...",                      bio: "...",
  tags: [...],                         skills: [...],
  skills: [...],                       projects: [{...}],
  experience: "...",                   experience: [{...}],
  education: [...]                     education: [{...}]
}                                    }
    │                                     │
    └─────────────┬───────────────────────┘
                  ▼
            MongoDB Update
                  │
                  ▼
            User Profile
                  │
                  ▼
         Portfolio Display
```

## Component Interaction

```
┌─────────────────────────────────────────────────────────────────┐
│                      User Interface Layer                        │
│                                                                  │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────┐  │
│  │ EditProfileModal │  │  UserProfile     │  │ OnboardingFlow│ │
│  │                  │  │                  │  │               │  │
│  │ • Upload resume  │  │ • Display        │  │ • Initial     │  │
│  │ • Generate btn   │  │   portfolio      │  │   setup       │  │
│  └────────┬─────────┘  └──────────────────┘  └──────────────┘  │
└───────────┼─────────────────────────────────────────────────────┘
            │
            ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Utility Layer                               │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  app/utils/portfolioGenerator.ts                         │   │
│  │                                                           │   │
│  │  • extractTextFromPDF()                                  │   │
│  │  • generatePortfolioFromResume()                         │   │
│  │  • analyzeResumeWithAI()                                 │   │
│  └────────────────────┬─────────────────────────────────────┘   │
└───────────────────────┼─────────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────────┐
│                      API Layer                                   │
│                                                                  │
│  ┌──────────────────────────────┐  ┌──────────────────────┐    │
│  │ /api/resume/                 │  │ /api/resume/         │    │
│  │ generate-portfolio/          │  │ analyze/             │    │
│  │ route.ts                     │  │ route.ts             │    │
│  └────────────┬─────────────────┘  └──────────┬───────────┘    │
└───────────────┼────────────────────────────────┼────────────────┘
                │                                │
                └────────────┬───────────────────┘
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                      External Services                           │
│                                                                  │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────┐  │
│  │  OpenRouter API  │  │  MongoDB Atlas   │  │  PDF.js CDN  │  │
│  │  (AI Models)     │  │  (Database)      │  │  (PDF Parse) │  │
│  └──────────────────┘  └──────────────────┘  └──────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

## Error Handling Flow

```
Resume Upload
    │
    ▼
PDF Extraction
    │
    ├─── Success ────────────────────┐
    │                                │
    └─── Failure ──> Show Error      │
                     User retries    │
                                     │
                                     ▼
                            AI Processing
                                     │
                    ├─── Success ────┴──── Failure ───┐
                    │                                  │
                    ▼                                  ▼
            MongoDB Update                    Fallback Extraction
                    │                                  │
                    ├─── Success ────┐                │
                    │                │                │
                    └─── Failure ────┼────────────────┘
                                     │
                                     ▼
                            Show Error Message
                            Offer Manual Edit
```
