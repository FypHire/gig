import './globals.css'
import { Inter } from 'next/font/google'
import { PropelAuthProvider } from './auth-provider'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  title: 'Propel Auth App',
  description: 'Authentication app with Propel Auth',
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
