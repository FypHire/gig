import UserStoreInitializer from '../components/UserStoreInitializer'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <UserStoreInitializer />
      {children}
    </>
  )
}
