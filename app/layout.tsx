import './globals.css'
import { PropelAuthProvider } from './auth-provider'
import { ToastProvider } from './components/Toaster'
import { ModalProvider } from './contexts/ModalContext'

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
          <ToastProvider>
            <ModalProvider>
              {children}
            </ModalProvider>
          </ToastProvider>
        </PropelAuthProvider>
      </body>
    </html>
  )
}
