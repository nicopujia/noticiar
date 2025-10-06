"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Settings } from "lucide-react";
import { usePathname } from "next/navigation"; // Usar usePathname en lugar de useRouter

export default function Header() {
  const [hasPreferences, setHasPreferences] = useState(false);
  const pathname = usePathname(); // Obtener la ruta actual

  // Verifica si estamos en la página de inicio ("/")
  const isHomePage = pathname === "/";

  useEffect(() => {
    const preferences = JSON.parse(localStorage.getItem("preferences"));
    if (preferences && preferences.length > 0) {
      setHasPreferences(true);
    }
  }, []);

  if (!isHomePage) return null; // No renderiza el header si no estamos en la página de inicio

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-transparent">
      {hasPreferences && (
        <Link href="/preferences">
          <div className="w-12 h-12 sm:w-14 sm:h-14 md:w-10 md:h-10 rounded-full flex items-center justify-center cursor-pointer hover:bg-zinc-700 transition absolute top-4 right-4">
            <Settings className="text-white w-6 h-6 sm:w-7 sm:h-7 md:w-5 md:h-5" />
          </div>
        </Link>
      )}
    </header>
  );
}
