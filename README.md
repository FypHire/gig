# FYPHire - Job Search Platform

A modern, full-stack job search and networking platform built with Next.js, TypeScript, and Tailwind CSS. FYPHire connects job seekers with employers through an intuitive interface featuring job feeds, professional profiles, and social networking capabilities.

## 🌟 Features

### Core Functionality
- **Job Discovery**: Browse and search through job postings with advanced filtering
- **Professional Profiles**: Create and manage detailed professional profiles
- **Job Posting**: Post jobs (Professional accounts only)
- **Social Networking**: Share posts, connect with professionals, and build your network
- **Real-time Chat**: Communicate with potential employers and candidates
- **Admin Panel**: Manage users, jobs, and platform settings

### User Types
- **Regular Users**: Browse jobs, create profiles, and apply to positions
- **Professional Users**: Post jobs, manage company profiles, and access advanced features
- **Admin Users**: Full platform management capabilities

### Key Components
- **Job Feed**: Mixed feed of job postings and social content
- **User Profiles**: Comprehensive profile management with skills and preferences
- **Company Profiles**: Professional company information and job management
- **Professional Verification**: Secure verification process for professional accounts
- **Responsive Design**: Optimized for desktop, tablet, and mobile devices

## 🚀 Tech Stack

### Frontend
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first CSS framework
- **Lucide React** - Beautiful icon library

### Authentication
- **PropelAuth** - Secure authentication and user management

### Styling & UI
- **Custom Design System** - Ocean-themed color palette with gold accents
- **Dark/Light Mode** - Toggle between themes
- **Responsive Design** - Mobile-first approach
- **Custom Animations** - Smooth transitions and effects

## 📁 Project Structure

```
app/
├── components/           # Reusable UI components
│   ├── AuthForm.tsx     # Authentication forms
│   └── ToastProvider.tsx # Toast notifications
├── contexts/            # React contexts
│   └── UserContext.tsx  # User state management
├── dashboard/           # Main application pages
│   ├── components/      # Dashboard-specific components
│   │   ├── AdminPanel.tsx
│   │   ├── Chats.tsx
│   │   ├── CompanyProfile.tsx
│   │   ├── CreatePost.tsx
│   │   ├── JobCard.tsx
│   │   ├── JobDetailsPage.tsx
│   │   ├── JobFeed.tsx
│   │   ├── JobModal.tsx
│   │   ├── JobPosting.tsx
│   │   ├── Navigation.tsx
│   │   ├── PostModal.tsx
│   │   ├── ProfessionalDashboard.tsx
│   │   ├── ProfessionalVerificationPage.tsx
│   │   ├── SocialPost.tsx
│   │   └── UserProfile.tsx
│   └── page.tsx         # Main dashboard page
├── types/               # TypeScript type definitions
│   └── user.ts         # User, job, and social post types
├── utils/               # Utility functions
│   └── mockData.ts     # Sample data for development
├── auth-provider.tsx    # PropelAuth configuration
├── globals.css         # Global styles and design system
├── layout.tsx          # Root layout component
└── page.tsx            # Landing page
```

## 🎨 Design System

### Color Palette
- **Primary**: Gold (#FFD700) - Main brand color
- **Accent**: Bright Yellow (#FFEA00) - Secondary actions
- **Surface**: White/Dark Gray - Card backgrounds
- **Background**: Off-white/Near Black - Page backgrounds
- **Text**: Deep Charcoal/Pure White - Readable text colors

### Typography
- **Font**: Inter (Google Fonts)
- **Responsive**: Scales appropriately across devices

### Components
- **Buttons**: Primary, secondary, and danger variants
- **Input Fields**: Consistent styling with focus states
- **Cards**: Elevated surfaces with hover effects
- **Animations**: Smooth transitions and loading states

## 🛠️ Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn
- PropelAuth account (for authentication)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd gig
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   Create a `.env.local` file in the root directory:
   ```env
   NEXT_PUBLIC_PROPELAUTH_AUTH_URL=your_propelauth_auth_url
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## 🔧 Configuration

### PropelAuth Setup
1. Create a PropelAuth account
2. Set up your project in PropelAuth dashboard
3. Copy the Auth URL to your environment variables
4. Configure authentication settings as needed

### Tailwind Configuration
The project uses a custom Tailwind configuration with:
- Dark mode support
- Custom color palette
- Extended animations
- Responsive utilities

## 📱 Features Overview

### Job Feed
- **Search & Filter**: Find jobs by title, company, skills, or location
- **Mixed Content**: Job postings interspersed with social posts
- **Match Percentage**: See how well jobs match your profile
- **Quick Actions**: Apply, save, or share jobs

### User Profiles
- **Comprehensive Information**: Name, email, skills, preferences
- **Profile Pictures**: Upload and manage profile images
- **Resume Management**: Upload and share resumes
- **Job Preferences**: Set preferred job types and locations

### Professional Features
- **Job Posting**: Create detailed job listings
- **Company Profiles**: Manage company information
- **Professional Verification**: Secure verification process
- **Advanced Dashboard**: Professional-specific tools

### Social Features
- **Posts**: Share updates and thoughts
- **Comments**: Engage with content
- **Networking**: Connect with other professionals
- **Real-time Chat**: Direct messaging system

## 🔐 Authentication & Security

- **PropelAuth Integration**: Secure user authentication
- **Role-based Access**: Different permissions for user types
- **Professional Verification**: Verified professional accounts
- **Admin Controls**: Secure admin panel access

## 📊 Data Models

### User
```typescript
interface User {
  _id: string
  name: string
  email: string
  bio?: string
  isProfessional: boolean
  professionalDetails?: ProfessionalDetails
  createdAt: string
  profilePicture?: string
  followers?: string[]
  following?: string[]
}
```

### Job Post
```typescript
interface JobPost {
  _id: string
  postedBy: string
  title: string
  shortDescription: string
  detailedDescription: string
  jobType: 'Full-time' | 'Internship' | 'Freelance' | 'Contract'
  tags: string[]
  salary?: string
  location?: string
  skillsRequired?: string[]
  createdAt: string
  applicants?: string[]
  isActive: boolean
}
```

## 🚀 Deployment

### Vercel (Recommended)
1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy automatically on push

### Other Platforms
The app can be deployed to any platform that supports Next.js:
- Netlify
- AWS Amplify
- Railway
- DigitalOcean App Platform

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support, email support@fyphire.com or create an issue in the repository.

## 🔮 Roadmap

- [ ] Real-time notifications
- [ ] Advanced job matching algorithms
- [ ] Video interview integration
- [ ] Mobile app development
- [ ] AI-powered job recommendations
- [ ] Company review system
- [ ] Salary insights and analytics

---

**FYPHire** - Connecting talent with opportunity 🌟
