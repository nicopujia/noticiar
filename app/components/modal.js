
"use client"

import { X } from "lucide-react"
import { useEffect } from "react"

export default function Modal({ post, onClose }) {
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
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-zinc-900 p-6 rounded-lg max-w-lg w-full mx-4" onClick={handleModalClick}>
        <div className="flex justify-between items-center mb-4">
          <p className="text-gray-400">{new Date(post.date).toLocaleDateString()}</p>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <X size={24} />
          </button>
        </div>
        <h2 className="text-2xl font-bold mb-4">{post.title}</h2>
        <div className="text-gray-200">{post.content}</div>
        <div className="text-gray-300">
  {post.sources.map((source, index) => (
    <div
      key={index}
      className={`text-xs mb-1 ${index === 0 ? 'mt-2' : ''}`}
    >
      <a href={source} target="_blank" rel="noopener noreferrer" className="text-blue-300 hover:underline">
        {source}
      </a>
    </div>
  ))}
</div>

      </div>
    </div>
  )
}

