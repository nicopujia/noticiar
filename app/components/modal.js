"use client"

import { Link, X } from "lucide-react"
import { useEffect } from "react"

// Function to extract the domain from the URL
const getDomainName = (url) => {
  const domain = new URL(url).hostname
  return domain.replace("www.", "")
}

export default function SourcesModal({ post, onClose }) {
  // Close modal when Escape key is pressed
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", handleEsc)
    return () => window.removeEventListener("keydown", handleEsc)
  }, [onClose])

  // Prevent scrolling of the background when modal is open
  useEffect(() => {
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = "auto"
    }
  }, [])

  // Stop propagation to prevent closing when clicking inside the modal
  const handleModalClick = (e) => {
    e.stopPropagation()
  }

  return (
    <div className="fixed inset-0 bg-black/80 flex justify-center items-start z-50 p-4" onClick={onClose}>
      <div
        className="bg-zinc-900 p-6 rounded-lg max-w-lg w-full mx-4 max-h-[90vh] overflow-y-auto mt-4 animate-in fade-in slide-in-from-bottom-4 duration-300"
        onClick={handleModalClick}
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold">Fuentes</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <X size={24} />
          </button>
        </div>

        <div className="space-y-4">
          {post.sources.map((source, index) => (
            <div key={index} className="flex items-center gap-3 p-2 hover:bg-zinc-800 rounded">
              <Link size={18} className="text-blue-300 flex-shrink-0" />
              <a href={source} target="_blank" rel="noopener noreferrer" className="text-blue-300 hover:underline">
                {getDomainName(source)}
              </a>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

