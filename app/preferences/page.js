"use client"

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { checkGarpo } from "../lib/utils";

const categories = [
  "Política",
  "Economía",
  "Sociedad",
  "Ciencia",
  "Tecnología",
  "Deportes",
  "Medioambiente",
  "Cultura",
  "Internacional",
  "Conflictos",
  "Salud",
  "Seguridad",
  "Entretenimiento"
];

export default function Preferences() {
  const [selected, setSelected] = useState([])
  const [garpo, setGarpo] = useState(true)
  const router = useRouter()


  useEffect(() => {
    const storedPreferences = JSON.parse(localStorage.getItem("preferences")) || []
    setSelected(storedPreferences)
    setGarpo(checkGarpo());
  }, [])

  const toggleCategory = (category) => {
    setSelected((prev) =>
      prev.includes(category)
        ? prev.filter((item) => item !== category)
        : [...prev, category]
    )
  }

  const selectAll = () => {
    setSelected(selected.length === categories.length ? [] : categories)
  }

  const savePreferences = () => {
    localStorage.setItem("preferences", JSON.stringify(selected))
    if (checkGarpo()) {
      router.push('/')
    } else {
      window.location.href = 'https://mpago.la/1okuuVz'
    }
  }

  const isAllSelected = selected.length === categories.length

  return (
    <div className="min-h-screen flex items-center justify-center bg-black text-white p-4">
      <div className="w-full max-w-lg">
        <h1 className="text-2xl font-bold mb-4 text-center">Notici.ar</h1>
        <h2 className="text-gray-400 italic font-serif text-center">Las noticias del día <span className="font-bold">para vos</span> en <span className="font-bold">2 minutos</span>.</h2>
        <p className="mt-4 mb-1">Seleccioná tus preferencias:</p>
        <div className="grid grid-cols-2 gap-3">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => toggleCategory(category)}
              className={`p-3 text-xs border-2 rounded-lg transition ${
                selected.includes(category)
                  ? "bg-white text-black border-white"
                  : "border-gray-600 text-white"
              }`}
            >
              {category}
            </button>
          ))}
          {/* Botón Select All */}
          <button
            onClick={selectAll}
            className={`p-3 text-xs border-2 rounded-lg transition ${
              isAllSelected
                ? "bg-gray-500 text-gray-300 border-gray-500"
                : "bg-gray-700 text-gray-200 border-gray-700"
            }`}
          >
            {isAllSelected ? "Deseleccionar todo" : "Seleccionar todo"}
          </button>
        </div>
        <button
          onClick={savePreferences}
          disabled={selected.length === 0}
          className={`mt-6 w-full p-2 text-center rounded-lg font-bold ${
            selected.length === 0
              ? "bg-gray-600 cursor-not-allowed"
              : "bg-white text-black hover:bg-gray-200"
          }`}
        >
          Guardar
        </button>
        {!garpo && <p className="text-center mt-2 text-sm text-gray-600">AR$1000 / mes</p>}
      </div>
    </div>
  )
}
