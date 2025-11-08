# 🔍 Debugging Resume Analysis

## Step 1: Check if API Route Exists

Open your browser and go to:
```
http://localhost:3000/api/resume/analyze
```

You should see an error (because it's POST only), but it confirms the route exists.

## Step 2: Test API Directly

1. Open the test file in your browser:
```
http://localhost:3000/TEST_API_DIRECTLY.html
```

2. Click "🚀 Test API" button

3. Check the result:
   - ✅ Success = API is working
   - ❌ Error = Check the error message

## Step 3: Check Browser Console

1. Open DevTools (F12)
2. Go to Console tab
3. Upload a resume
4. Look for these logs:

```
🤖 Starting AI analysis for resume: filename.pdf
📤 Sending request to /api/resume/analyze
📋 User ID: ...
📄 Resume URL length: ...
📥 Response status: 200
✅ AI Analysis Result: {...}
```

## Step 4: Check Server Console

In your terminal where `npm run dev` is running, look for:

```
📥 Resume analysis API called
✅ Database connected
📋 Request data: { userId: '...', hasResumeText: false, hasResumeUrl: true }
📄 Extracting text from PDF...
✅ Text extracted, length: 1234
🤖 Analyzing with AI...
✅ AI analysis complete: { summary: '...', skills: [...] }
```

## Step 5: Check Database

Open MongoDB Compass or use mongo shell:

```javascript
// Find your user
db.users.findOne({ email: "your@email.com" })

// Check if AI fields exist
db.users.findOne(
  { email: "your@email.com" },
  { aiSummary: 1, aiSkills: 1, aiTags: 1, lastResumeAnalysis: 1 }
)
```

## Common Issues & Solutions

### Issue 1: "User ID is required"

**Problem**: User ID not being passed correctly

**Solution**: Check if `profile._id` exists in EditProfileModal

```javascript
console.log('Profile ID:', profile._id)
```

### Issue 2: "Failed to extract text from PDF"

**Problem**: PDF parsing failed

**Solution**: 
1. Check if pdf-parse is installed: `npm list pdf-parse`
2. Try with a simple PDF
3. Check PDF file size (must be < 10MB)

### Issue 3: "OpenRouter API request failed"

**Problem**: API key issue or network error

**Solution**:
1. Check `.env` file has `OPENROUTER_API_KEY`
2. Verify key at https://openrouter.ai/keys
3. Check internet connection
4. Look at server console for detailed error

### Issue 4: No AI summary appears in profile

**Problem**: Data not saved to database or not displayed

**Solution**:
1. Check database for AI fields
2. Refresh the page
3. Check if user is logged in
4. Verify UserProfile component is reading `user.aiSummary`

### Issue 5: Analysis takes forever

**Problem**: API timeout or slow response

**Solution**:
1. Check OpenRouter status: https://status.openrouter.ai/
2. Try with shorter resume text
3. Check network tab in DevTools for request status

## Manual Test with cURL

Test the API directly from terminal:

```bash
curl -X POST http://localhost:3000/api/resume/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "test-user-id",
    "resumeText": "John Doe\nSenior Software Engineer\nSkills: JavaScript, React, Node.js\nExperience: 5 years at Tech Corp\nEducation: BS Computer Science"
  }'
```

Expected response:
```json
{
  "success": true,
  "message": "Resume analyzed successfully",
  "analysis": {
    "summary": "...",
    "skills": ["JavaScript", "React", "Node.js"],
    "experience": "senior",
    "education": ["BS Computer Science"],
    "tags": ["software-engineer", "javascript", ...]
  }
}
```

## Check Logs Location

### Browser Console
- F12 → Console tab
- Look for 🤖 and ✅ emojis

### Server Console
- Terminal where `npm run dev` is running
- Look for 📥 and ✅ emojis

### Network Tab
- F12 → Network tab
- Filter: "analyze"
- Check request/response

## Still Not Working?

1. **Restart dev server**: `Ctrl+C` then `npm run dev`
2. **Clear browser cache**: Ctrl+Shift+Delete
3. **Check all environment variables**: `cat .env`
4. **Verify MongoDB connection**: Check server logs
5. **Test with sample text instead of PDF**: Use `resumeText` parameter

## Get Help

If still stuck, provide:
1. Browser console logs
2. Server console logs
3. Network tab screenshot
4. Database query result
5. `.env` file (hide sensitive keys)
