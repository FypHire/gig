# OpenRouter Setup Guide - FREE AI for Resume Analysis

## Why OpenRouter?

✅ **100% FREE** - No credit card required
✅ **Fast** - Gemini Flash 1.5 is very fast
✅ **High Quality** - Google's latest model
✅ **Easy Setup** - Just one API key
✅ **Multiple Models** - Switch between free models anytime

## Step-by-Step Setup

### 1. Get Your Free API Key

1. Go to https://openrouter.ai/
2. Click "Sign In" (top right)
3. Sign in with Google, GitHub, or email
4. Go to https://openrouter.ai/keys
5. Click "Create Key"
6. Copy your API key (starts with `sk-or-v1-...`)

### 2. Add to Environment Variables

Open your `.env` file and add:

```env
# OpenRouter API Key (FREE!)
OPENROUTER_API_KEY=sk-or-v1-your-key-here

# Your site URL (for OpenRouter analytics)
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### 3. That's It!

The system is already configured to use OpenRouter. Just restart your dev server:

```bash
npm run dev
```

## Available Free Models

### 1. **google/gemini-flash-1.5** (Recommended ⭐)
- **Speed**: Very Fast
- **Quality**: Excellent
- **Best for**: Resume analysis, text extraction
- **Cost**: FREE

### 2. **meta-llama/llama-3.2-3b-instruct:free**
- **Speed**: Fast
- **Quality**: Good
- **Best for**: General tasks
- **Cost**: FREE

### 3. **mistralai/mistral-7b-instruct:free**
- **Speed**: Medium
- **Quality**: Good
- **Best for**: Balanced performance
- **Cost**: FREE

### 4. **qwen/qwen-2-7b-instruct:free**
- **Speed**: Medium
- **Quality**: Good
- **Best for**: Multilingual support
- **Cost**: FREE

## Switching Models

To use a different model, edit `app/api/resume/analyze/route.ts`:

```typescript
model: 'google/gemini-flash-1.5', // Change this line
```

Available options:
- `google/gemini-flash-1.5` (Recommended)
- `meta-llama/llama-3.2-3b-instruct:free`
- `mistralai/mistral-7b-instruct:free`
- `qwen/qwen-2-7b-instruct:free`

## Testing

Test the API with a sample resume:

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
  "analysis": {
    "summary": "Experienced software engineer with 5 years...",
    "skills": ["JavaScript", "React", "Node.js"],
    "experience": "senior",
    "education": ["BS Computer Science"],
    "tags": ["software-engineer", "javascript", "react"]
  }
}
```

## Rate Limits

OpenRouter free tier limits:
- **Requests**: Unlimited
- **Tokens**: Generous free quota
- **Speed**: No throttling

If you exceed limits (unlikely), the system falls back to keyword extraction.

## Monitoring Usage

Check your usage at: https://openrouter.ai/activity

You can see:
- Number of requests
- Tokens used
- Cost (should be $0.00)
- Model performance

## Troubleshooting

### Error: "Invalid API key"
**Solution**: Check your `.env` file has the correct key starting with `sk-or-v1-`

### Error: "Model not found"
**Solution**: Make sure you're using a free model from the list above

### Error: "Rate limit exceeded"
**Solution**: Wait a few seconds and try again, or switch to fallback mode

### No response from API
**Solution**: Check your internet connection and OpenRouter status at https://status.openrouter.ai/

## Advanced Configuration

### Custom Headers

```typescript
headers: {
  'HTTP-Referer': 'https://yoursite.com', // Your site URL
  'X-Title': 'Your App Name', // Your app name
}
```

### Streaming Responses (Future)

```typescript
stream: true, // Enable streaming for real-time updates
```

### Model Fallback

```typescript
// Try multiple models in order
const models = [
  'google/gemini-flash-1.5',
  'meta-llama/llama-3.2-3b-instruct:free',
  'mistralai/mistral-7b-instruct:free'
]
```

## Cost Comparison

| Provider | 1,000 Resumes | 10,000 Resumes | 100,000 Resumes |
|----------|---------------|----------------|-----------------|
| **OpenRouter (Free)** | **$0.00** | **$0.00** | **$0.00** |
| OpenAI GPT-4o-mini | $1.00 | $10.00 | $100.00 |
| Anthropic Claude | $2.00 | $20.00 | $200.00 |

**Savings**: $100+ for every 100,000 resumes analyzed!

## Support

- **OpenRouter Docs**: https://openrouter.ai/docs
- **Discord**: https://discord.gg/openrouter
- **Status**: https://status.openrouter.ai/

## Next Steps

1. ✅ Get API key from https://openrouter.ai/keys
2. ✅ Add to `.env` file
3. ✅ Restart dev server
4. ✅ Upload a test resume
5. ✅ Check the AI-generated summary in profile

That's it! You now have FREE AI-powered resume analysis! 🎉
