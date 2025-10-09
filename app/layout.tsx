import './globals.css'
import { Inter } from 'next/font/google'
import { PropelAuthProvider } from './auth-provider'

const inter = Inter({ subsets: ['latin'] })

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
      <body className={inter.className}>
        <PropelAuthProvider>
          {children}
        </PropelAuthProvider>
      </body>
    </html>
  )
}
