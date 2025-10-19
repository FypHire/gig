import './globals.css'
import { PropelAuthProvider } from './auth-provider'

export const metadata = {
  title: 'FYPHire',
  description: 'Job Search Platform FYPHire',
  icons: {
    icon: '/assets/minimaliocnFH.png',
    shortcut: '/assets/minimaliocnFH.png',
    apple: '/assets/minimaliocnFH.png',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="font-sans">
        <PropelAuthProvider>
          {children}
        </PropelAuthProvider>
      </body>
    </html>
  )
}
