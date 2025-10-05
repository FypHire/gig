# Propel Auth App

A modern authentication application built with Next.js, TypeScript, Tailwind CSS, and Propel Auth.

## Features

- 🔐 **Unified Login/Signup Form** - Single form that toggles between login and signup modes
- 🛡️ **Propel Auth Integration** - Secure authentication with Propel Auth
- 📱 **Responsive Design** - Beautiful, modern UI that works on all devices
- 🚀 **Protected Routes** - Automatic redirection based on authentication status
- 📊 **Dashboard** - User dashboard with profile information
- 🎨 **Modern UI** - Clean, professional design with Tailwind CSS

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Propel Auth account

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd propel-auth-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up Propel Auth**
   - Sign up for a Propel Auth account at [propelauth.com](https://propelauth.com)
   - Create a new project in your Propel Auth dashboard
   - Copy your Auth URL and API Key

4. **Configure environment variables**
   - Copy `env.example` to `.env.local`
   - Replace the placeholder values with your actual Propel Auth credentials:
   ```env
   NEXT_PUBLIC_PROPELAUTH_AUTH_URL=https://your-auth-url.propelauth.com
   NEXT_PUBLIC_PROPELAUTH_API_KEY=your-api-key-here
   ```

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Project Structure

```
├── app/
│   ├── components/
│   │   └── AuthForm.tsx          # Unified login/signup form
│   ├── dashboard/
│   │   └── page.tsx              # Protected dashboard page
│   ├── auth-provider.tsx         # Propel Auth provider setup
│   ├── globals.css               # Global styles with Tailwind
│   ├── layout.tsx                # Root layout
│   └── page.tsx                  # Home page with auth form
├── package.json                  # Dependencies and scripts
├── tailwind.config.js           # Tailwind CSS configuration
├── tsconfig.json                 # TypeScript configuration
└── next.config.js                # Next.js configuration
```

## Features Explained

### Unified Authentication Form
The `AuthForm` component provides a single form that handles both login and signup:
- Toggle between login and signup modes
- Form validation and error handling
- Loading states during authentication
- Social login buttons (ready for configuration)

### Protected Dashboard
The dashboard is automatically protected:
- Redirects unauthenticated users to the home page
- Shows user information and profile data
- Provides logout functionality
- Responsive design for all screen sizes

### Authentication Flow
1. User visits the home page
2. If not authenticated, shows the auth form
3. User can toggle between login and signup
4. After successful authentication, redirects to dashboard
5. Dashboard shows user information and logout option

## Customization

### Styling
The app uses Tailwind CSS with a custom color scheme. You can modify:
- `tailwind.config.js` - Color scheme and design tokens
- `app/globals.css` - Custom component classes
- Individual component files for specific styling

### Authentication
To customize authentication behavior:
- Modify `app/auth-provider.tsx` for Propel Auth configuration
- Update `app/components/AuthForm.tsx` for form behavior
- Customize `app/dashboard/page.tsx` for dashboard content

## Deployment

### Vercel (Recommended)
1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add your environment variables in Vercel dashboard
4. Deploy automatically

### Other Platforms
The app can be deployed to any platform that supports Next.js:
- Netlify
- AWS Amplify
- Railway
- Render

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `NEXT_PUBLIC_PROPELAUTH_AUTH_URL` | Your Propel Auth URL | Yes |
| `NEXT_PUBLIC_PROPELAUTH_API_KEY` | Your Propel Auth API Key | Yes |

## Troubleshooting

### Common Issues

1. **Authentication not working**
   - Verify your Propel Auth credentials are correct
   - Check that your domain is configured in Propel Auth dashboard
   - Ensure environment variables are properly set

2. **Styling issues**
   - Make sure Tailwind CSS is properly configured
   - Check that all CSS classes are available
   - Verify PostCSS configuration

3. **Build errors**
   - Ensure all dependencies are installed
   - Check TypeScript configuration
   - Verify Next.js configuration

## Support

For issues related to:
- **Propel Auth**: Check the [Propel Auth documentation](https://docs.propelauth.com)
- **Next.js**: Check the [Next.js documentation](https://nextjs.org/docs)
- **Tailwind CSS**: Check the [Tailwind CSS documentation](https://tailwindcss.com/docs)

## License

This project is open source and available under the [MIT License](LICENSE).
