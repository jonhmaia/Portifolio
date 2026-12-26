import { InkTrail } from '@/components/layout/ink-trail'
import { InkTransition } from '@/components/layout/ink-transition'
import { Header, Footer } from '@/components/layout'
import '../../nanquim.css'

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div id="top" className="relative flex min-h-screen flex-col overflow-clip bg-background">
      <Header />
      <InkTransition />
      <InkTrail />
      <div className="relative z-10 flex-1">{children}</div>
      <Footer />
    </div>
  )
}
