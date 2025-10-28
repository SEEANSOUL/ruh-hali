import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'MoodMatch - Ruh Haline Göre Sohbet',
  description: 'Anonim sohbet uygulaması - Ruh halinizi paylaşın, eşleşin, konuşun!',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="tr">
      <body>{children}</body>
    </html>
  )
}


