import { PageEffects } from '@/components/layout/page-effects'
import { Header, Footer } from '@/components/layout'
import '../../nanquim.css'
import '../../gallery.css'

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div id="top" className="relative flex min-h-screen flex-col overflow-clip bg-background">
      <Header />
      <PageEffects />
      <div className="relative z-10 flex-1">{children}</div>
      <Footer />
    </div>
  )
}
