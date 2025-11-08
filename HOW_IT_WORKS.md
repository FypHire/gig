# 🔄 How Resume Analysis Works - Complete Flow

## Overview
When you upload a PDF or paste text, here's the complete journey:

---

## 📤 **Step 1: User Action (Frontend)**

### Option A: Upload PDF
**File**: `app/dashboard/components/EditProfileModal.tsx`

```
User clicks "Upload Resume"
  ↓
handleResumeFileSelect() is called
  ↓
1. Validates file (PDF/DOC/DOCX, < 10MB)
2. Converts PDF to base64 data URL
3. Stores in formData.resumes[]
4. Calls analyzeResumeInBackground()
```

### Option B: Paste Text (Recommended)
**File**: `app/dashboard/components/EditProfileModal.tsx`

```
User pastes resume text
  ↓
User clicks "🤖 Analyze with AI"
  ↓
Directly calls /api/resume/analyze with text
```

---

## 📡 **Step 2: API Request**

**Frontend sends POST request to:**
```
/api/resume/analyze
```

**Request Body:**
```json
{
  "userId": "67abc123...",
  "resumeText": "John Doe\nSenior Engineer...",  // If pasted
  "resumeUrl": "data:application/pdf;base64,..."  // If uploaded
}
```

---

## 🔧 **Step 3: API Route Processing**

**File**: `app/api/resume/analyze/route.ts`

### 3.1 Connect to Database
```javascript
await connectDB()
```
- Connects to MongoDB

### 3.2 Validate Input
```javascript
if (!userId) return error
if (!resumeText && !resumeUrl) return error
```

### 3.3 Extract Text (if PDF)
```javascript
if (!resumeText && resumeUrl) {
  textToAnalyze = await extractTextFromPDF(resumeUrl)
}
```

**What happens in `extractTextFromPDF()`:**
```
1. Check if it's a data URL (starts with "data:application/pdf")
2. Extract base64 data: pdfUrl.split(',')[1]
3. Convert to Buffer: Buffer.from(base64Data, 'base64')
4. Parse PDF: await pdfParse(buffer)
5. Extract text: data.text
6. Return extracted text
```

**Current Issue:** 
- ❌ pdf-parse has compatibility issues with Next.js
- ⚠️ Falls back to generic text
- ✅ Text input works perfectly!

### 3.4 Analyze with AI
```javascript
const analysis = await analyzeResumeWithAI(textToAnalyze)
```

**What happens in `analyzeResumeWithAI()`:**

```
1. Get OpenRouter API key from environment
2. Prepare AI prompt:
   - System: "You are an expert resume analyzer..."
   - User: "Analyze this resume: [full text]"
3. Call OpenRouter API:
   - Model: google/gemini-flash-1.5 (FREE!)
   - Temperature: 0.3 (consistent results)
   - Max tokens: 1500
4. Parse JSON response:
   {
     "summary": "Professional summary...",
     "skills": ["JavaScript", "React", ...],
     "experience": "senior",
     "education": ["BS Computer Science"],
     "tags": ["software-engineer", ...]
   }
5. Return analysis
```

### 3.5 Update Database
```javascript
await User.findByIdAndUpdate(userId, {
  $set: {
    aiSummary: analysis.summary,
    aiSkills: analysis.skills,
    aiTags: analysis.tags,
    aiExperience: analysis.experience,
    aiEducation: analysis.education,
    lastResumeAnalysis: new Date()
  }
})
```

**MongoDB Update:**
```
User Document (before):
{
  _id: "67abc123...",
  name: "John Doe",
  email: "john@example.com",
  // ... other fields
}

User Document (after):
{
  _id: "67abc123...",
  name: "John Doe",
  email: "john@example.com",
  aiSummary: "Experienced Software Engineer...",
  aiSkills: ["JavaScript", "React", "Node.js"],
  aiTags: ["software-engineer", "full-stack"],
  aiExperience: "senior",
  aiEducation: ["BS Computer Science"],
  lastResumeAnalysis: "2024-01-15T10:30:00.000Z"
  // ... other fields
}
```

### 3.6 Return Response
```javascript
return NextResponse.json({
  success: true,
  message: 'Resume analyzed successfully',
  analysis: { ... }
})
```

---

## 📥 **Step 4: Frontend Receives Response**

**File**: `app/dashboard/components/EditProfileModal.tsx`

```javascript
if (response.ok) {
  alert('🎉 AI analysis complete!')
  setResumeText('')
}
```

---

## 🎨 **Step 5: Display in Profile**

**File**: `app/dashboard/components/UserProfile.tsx`

```javascript
{user?.aiSummary && (
  <div className="ai-summary-card">
    <h3>AI-Generated Professional Summary</h3>
    <p>{user.aiSummary}</p>
    <div className="skills">
      {user.aiSkills.map(skill => (
        <span className="skill-tag">{skill}</span>
      ))}
    </div>
  </div>
)}
```

**User sees:**
- 🤖 AI-Generated Professional Summary card
- 📝 Professional summary text
- 💼 Skills as blue tags
- 📅 Last analysis date

---

## 🔍 **Complete Flow Diagram**

```
┌─────────────────────────────────────────────────────────────┐
│                    USER UPLOADS PDF                          │
│                           OR                                 │
│                    PASTES RESUME TEXT                        │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│              EditProfileModal.tsx                            │
│  • Validates input                                           │
│  • Converts PDF to base64 (if PDF)                          │
│  • Calls /api/resume/analyze                                │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│         POST /api/resume/analyze                             │
│  Body: { userId, resumeText, resumeUrl }                    │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│              app/api/resume/analyze/route.ts                 │
│                                                              │
│  1. Connect to MongoDB                                       │
│  2. Validate input                                           │
│  3. Extract text from PDF (if needed)                       │
│     └─> extractTextFromPDF()                                │
│         • Parse PDF buffer                                   │
│         • Extract text                                       │
│  4. Analyze with AI                                          │
│     └─> analyzeResumeWithAI()                               │
│         • Call OpenRouter API                                │
│         • Use Gemini Flash 1.5 (FREE)                       │
│         • Parse JSON response                                │
│  5. Update user in MongoDB                                   │
│     └─> User.findByIdAndUpdate()                            │
│         • Save aiSummary                                     │
│         • Save aiSkills                                      │
│         • Save aiTags, etc.                                  │
│  6. Return success response                                  │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│              EditProfileModal.tsx                            │
│  • Shows success alert                                       │
│  • Clears form                                               │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│              UserProfile.tsx                                 │
│  • Reads user.aiSummary from context                        │
│  • Displays AI summary card                                  │
│  • Shows skills as tags                                      │
└─────────────────────────────────────────────────────────────┘
```

---

## 🐛 **Current Issue with PDF Upload**

### Problem:
```
pdf-parse library → tries to access file system
                 → fails in Next.js serverless environment
                 → returns fallback text
                 → AI analyzes generic text instead of your resume
```

### Why it happens:
- `pdf-parse` v1.1.1 has a bug
- It tries to read from disk even when given a buffer
- Next.js API routes are serverless (no file system access)

### Solution:
✅ **Use "Paste Text" option** - Works 100%!

---

## 💡 **How to Use Right Now**

### Method 1: Paste Text (Recommended)
```
1. Open your PDF in any viewer
2. Select all (Ctrl+A)
3. Copy (Ctrl+C)
4. Go to Edit Profile
5. Find "OR Paste Text" section
6. Paste (Ctrl+V)
7. Click "🤖 Analyze with AI"
8. Wait 5-10 seconds
9. Done! ✅
```

### Method 2: Upload PDF (Stores file, but analysis uses fallback)
```
1. Click "Upload Resume"
2. Select PDF
3. PDF is stored in your profile
4. AI generates generic profile
5. You can manually edit details
```

---

## 📊 **What Data Gets Stored**

### In MongoDB User Document:
```javascript
{
  // Original user data
  name: "John Doe",
  email: "john@example.com",
  
  // Resume file (if uploaded)
  resumes: [{
    url: "data:application/pdf;base64,...",
    fileName: "resume.pdf",
    uploadedAt: "2024-01-15T10:00:00.000Z"
  }],
  
  // AI-generated data
  aiSummary: "Experienced Software Engineer with 5+ years...",
  aiSkills: ["JavaScript", "React", "Node.js", "Python"],
  aiTags: ["software-engineer", "full-stack", "senior"],
  aiExperience: "senior",
  aiEducation: ["BS Computer Science"],
  lastResumeAnalysis: "2024-01-15T10:30:00.000Z"
}
```

---

## 🔐 **Security & Privacy**

- ✅ Resume data stays in your database
- ✅ Only sent to OpenRouter AI for analysis
- ✅ OpenRouter doesn't store your data
- ✅ AI-generated data saved to your profile
- ✅ You can delete anytime

---

## 💰 **Cost**

- **OpenRouter API**: $0.00 (FREE tier)
- **Gemini Flash 1.5**: FREE model
- **MongoDB**: Your existing database
- **Total**: $0.00 per analysis! 🎉

---

## 🚀 **Future Improvements**

1. Fix PDF parsing (use different library)
2. Add drag-and-drop for text
3. Support DOCX files
4. Real-time analysis preview
5. Edit AI-generated summary before saving
6. Multiple resume versions
7. Compare resumes
8. Export AI summary

---

## 📝 **Summary**

**Current State:**
- ✅ Text input works perfectly
- ✅ AI analysis works great
- ✅ Profile updates correctly
- ❌ PDF parsing has issues
- ✅ Workaround available (paste text)

**Recommendation:**
Use the "Paste Text" option for best results!
