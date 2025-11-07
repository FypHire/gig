# Splash Screen Logo Video Setup

## Overview
The splash screen displays a logo video animation every time a user logs in and accesses the dashboard (once per session).

## Video Requirements

### File Specifications
- **Format**: MP4 (H.264 codec recommended)
- **Resolution**: 1080x1080 (square) or 1920x1080 (landscape)
- **Duration**: 2-5 seconds recommended
- **File Size**: Under 5MB for optimal loading
- **Frame Rate**: 30fps or 60fps

### Recommended Settings
- **Bitrate**: 2-5 Mbps
- **Audio**: Optional (will be muted)
- **Background**: Transparent or dark background works best

## Installation

1. **Add your logo video file**:
   - Place your video file in: `public/assets/logo-animation.mp4`
   - Or use a custom path and update the component

2. **Alternative file name**:
   If you want to use a different filename, update the SplashScreen component:
   ```tsx
   <SplashScreen 
     videoUrl="/assets/your-custom-video.mp4"
     onComplete={() => {...}}
   />
   ```

## Customization

### Change Duration
Edit `app/dashboard/page.tsx`:
```tsx
<SplashScreen 
  onComplete={() => {...}}
  minDuration={3000}  // Change to 3 seconds
/>
```

### Change Trigger Condition
Currently shows once per session after login. To show on every page load:
```tsx
// In app/dashboard/page.tsx
// Remove or comment out this line:
// const splashShownInSession = sessionStorage.getItem('splashScreenShown')
```

### Disable Skip Button
Edit `app/dashboard/components/SplashScreen.tsx` and remove the skip button section.

## Fallback Behavior

If the video fails to load, the splash screen will:
1. Show the static FypHire logo with pulse animation
2. Display loading text and dots
3. Complete after minimum duration

## Testing

To test the splash screen:
1. Log out of your account
2. Log back in
3. The splash screen should appear on dashboard load

To see it again in the same session:
1. Open browser console
2. Run: `sessionStorage.removeItem('splashScreenShown')`
3. Refresh the page

## Troubleshooting

### Video not playing
- Check file path is correct: `/assets/logo-animation.mp4`
- Verify video format is MP4
- Check browser console for errors
- Ensure file size is reasonable (< 5MB)

### Splash screen not showing
- Make sure you're logged in
- Clear session storage: `sessionStorage.removeItem('splashScreenShown')`
- Verify `showSplashScreen` state in dashboard page
- Try logging out and logging back in

### Video too long/short
- Adjust `minDuration` prop in dashboard page
- Re-encode video to desired length
