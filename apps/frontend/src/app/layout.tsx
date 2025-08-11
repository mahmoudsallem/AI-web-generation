import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import Script from 'next/script'
import './globals.css'
import { ReactQueryProvider } from '@/lib/react-query'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'AI Website Generator - Powered by Puter.js',
  description: 'Generate and refine website sections using AI conversation. Built with Next.js, NestJS, and Puter.js AI integration.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        {/* Puter.js CDN Integration for AI capabilities */}
        <Script 
          src="https://js.puter.com/v2/" 
          strategy="beforeInteractive"
          id="puter-js-sdk"
        />
        <ReactQueryProvider>
          {children}
        </ReactQueryProvider>
      </body>
    </html>
  )
}