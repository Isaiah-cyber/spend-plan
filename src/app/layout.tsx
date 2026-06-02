import './globals.css'
export const metadata = {
  title: 'Spend Plan - Monthly Budget Tracker',
  description: 'A simple offline monthly budget tracker with local storage.',
}
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html>
      <body>{children}</body>
    </html>
  )
}