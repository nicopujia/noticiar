"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"

const categories = [
  "Artificial Intelligence",
  "Cybersecurity",
  "Web Development",
  "Data Science",
  "Blockchain",
  "Cloud Computing",
  "Machine Learning",
  "UI/UX Design",
  "Internet of Things",
  "Software Engineering",
  "DevOps",
  "Augmented Reality",
  "Quantum Computing"
]

export default function Preferences() {
  const [selected, setSelected] = useState([])
  const router = useRouter()

  useEffect(() => {
    const storedPreferences = JSON.parse(localStorage.getItem("preferences")) || []
    setSelected(storedPreferences)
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
    router.push("/")
  }

  const isAllSelected = selected.length === categories.length

  return (
    <div className="min-h-screen flex items-center justify-center bg-black text-white p-4">
      <div className="w-full max-w-lg">
        <h1 className="text-3xl font-bold mb-6 text-center">Select Your Preferences</h1>
        <div className="grid grid-cols-2 gap-4">
          {categories.map((category, index) => (
            <button
              key={category}
              onClick={() => toggleCategory(category)}
              className={`p-4 text-sm border-2 rounded-lg transition ${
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
            className={`p-4 text-sm border-2 rounded-lg transition ${
              isAllSelected
                ? "bg-gray-500 text-gray-300 border-gray-500"
                : "bg-gray-700 text-gray-200 border-gray-700"
            }`}
          >
            {isAllSelected ? "Deselect All" : "Select All"}
          </button>
        </div>
        <button
          onClick={savePreferences}
          disabled={selected.length === 0}
          className={`mt-6 w-full p-3 text-center rounded-lg font-bold ${
            selected.length === 0
              ? "bg-gray-600 cursor-not-allowed"
              : "bg-white text-black hover:bg-gray-200"
          }`}
        >
          Save Preferences
        </button>
      </div>
    </div>
  )
}
