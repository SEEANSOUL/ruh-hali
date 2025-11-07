import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Palalorelo - Görev Yönetimi',
  description: 'Modern Palalorelo uygulaması ile görevlerinizi organize edin',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="tr">
      <body className="antialiased">{children}</body>
    </html>
  )
}


