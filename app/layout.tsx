import './globals.css'
import { PropelAuthProvider } from './auth-provider'
import { ToastProvider } from './components/Toaster'
import ModalRenderer from './components/ModalRenderer'
import SocketProvider from './components/SocketProvider'
import CookieConsent from './components/CookieConsent'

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
          <SocketProvider>
            <ToastProvider>
              {children}
              <ModalRenderer />
            </ToastProvider>
          </SocketProvider>
        </PropelAuthProvider>
        <CookieConsent />
      </body>
    </html>
  )
}
