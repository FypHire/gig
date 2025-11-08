# 🧪 Quick Console Test

## Copy and paste this into your browser console (F12):

```javascript
// Test the API directly
fetch('/api/resume/analyze', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    userId: 'test-user-123',
    resumeText: `
John Doe
Senior Software Engineer

SKILLS:
JavaScript, React, Node.js, Python, AWS

EXPERIENCE:
Senior Software Engineer at Tech Corp (2020-Present)
- Led team of 5 developers
- Built scalable applications

EDUCATION:
BS Computer Science, 2018
    `
  })
})
.then(r => {
  console.log('Response status:', r.status)
  return r.json()
})
.then(data => {
  console.log('✅ SUCCESS!')
  console.log('Result:', data)
})
.catch(err => {
  console.error('❌ ERROR:', err)
})
```

## What to look for:

### ✅ Success:
```
Response status: 200
✅ SUCCESS!
Result: {
  success: true,
  analysis: {
    summary: "...",
    skills: [...],
    ...
  }
}
```

### ❌ Error:
```
Response status: 400/404/500
❌ ERROR: ...
```

## Tell me:
1. What status code you get
2. What the result/error says
3. Any errors in the server console (terminal)
