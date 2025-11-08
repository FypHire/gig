# ✅ Quick Debug Checklist

## Before Testing

- [ ] Dev server is running (`npm run dev`)
- [ ] No errors in terminal
- [ ] `.env` file has `OPENROUTER_API_KEY`
- [ ] You're logged in to the app

## Test Steps

### 1. Open Browser Console (F12)
- [ ] Console tab is open
- [ ] No existing errors

### 2. Upload Resume
- [ ] Go to Profile → Edit Profile
- [ ] Scroll to Resume section
- [ ] Click to upload PDF
- [ ] Select a PDF file (< 10MB)

### 3. Watch Console Logs
Look for these in order:

```
✅ Resume uploaded successfully!
🤖 Starting AI analysis for resume: filename.pdf
📤 Sending request to /api/resume/analyze
📋 User ID: 67...
📄 Resume URL length: 12345
📥 Response status: 200
✅ AI Analysis Result: {...}
```

### 4. Watch Server Console
In your terminal, look for:

```
📥 Resume analysis API called
✅ Database connected
📋 Request data: {...}
📄 Extracting text from PDF...
✅ Text extracted, length: 1234
🤖 Analyzing with AI...
✅ AI analysis complete: {...}
```

### 5. Check Result
- [ ] Alert shows "🎉 AI analysis complete!"
- [ ] Close edit modal
- [ ] Go to Portfolio tab
- [ ] See AI summary card at top

## If Something Goes Wrong

### No logs in browser console?
→ Check if `profile._id` exists
→ Add: `console.log('Profile:', profile)` in EditProfileModal

### "User ID is required" error?
→ User not logged in or profile not loaded
→ Refresh page and try again

### "Failed to extract text from PDF"?
→ Try with a different PDF
→ Check PDF is not corrupted
→ Verify pdf-parse is installed: `npm list pdf-parse`

### "OpenRouter API request failed"?
→ Check `.env` has correct API key
→ Test API key at https://openrouter.ai/activity
→ Check internet connection

### No AI summary appears?
→ Check database: `db.users.findOne({ email: "your@email.com" })`
→ Refresh the page
→ Check if `user.aiSummary` exists in console

## Quick Test

Open this in browser:
```
http://localhost:3000/TEST_API_DIRECTLY.html
```

Click "🚀 Test API" button

- ✅ Green = API works!
- ❌ Red = Check the error message

## Still Not Working?

1. Restart dev server: `Ctrl+C` then `npm run dev`
2. Clear browser cache
3. Try with sample text instead of PDF
4. Check `DEBUGGING_STEPS.md` for detailed help

## Success Indicators

✅ Browser console shows all logs
✅ Server console shows all logs  
✅ Alert shows "AI analysis complete"
✅ AI summary card appears in profile
✅ Skills shown as blue tags
✅ Database has `aiSummary` field

## Need More Help?

Share these with me:
1. Screenshot of browser console
2. Screenshot of server console
3. Error messages (if any)
4. Your `.env` file (hide the actual API key value)
