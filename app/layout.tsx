import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Trello Clone - Görev Yönetimi',
  description: 'Modern ve kullanıcı dostu görev yönetim uygulaması',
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


