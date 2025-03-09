import { Inter } from "next/font/google"
import "./globals.css"
import Header from "@/app/components/header"


const inter = Inter({ subsets: ["latin"] })

export const metadata = {
  title: "NoticiAR",
  description: "Noticias rápidas y concisas al alcance de tu mano.",
}


export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-black text-white min-h-screen`}>
        <Header />
        {children}
      </body>
    </html>
  )
}

