import { UserProvider } from '../contexts/UserContext'

export default function ProfileLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <UserProvider>{children}</UserProvider>
}
