"use client"

import Modal from "@/app/components/modal"
import TikTokItem from "@/app/components/tiktok-item"
import { useEffect, useRef, useState } from "react"

export default function TikTokFeed({ posts }) {
  const [selectedPost, setSelectedPost] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [filteredPosts, setFilteredPosts] = useState([])
  const [showNoPreferencesMessage, setShowNoPreferencesMessage] = useState(false)
  const [showHint, setShowHint] = useState(false)
  const feedRef = useRef(null)
  const timeoutRef = useRef(null)

  useEffect(() => {
    const preferences = JSON.parse(localStorage.getItem("preferences")) || []
    const filtered = posts.filter(post => {
      return post.category.some(category => preferences.includes(category))
    })

    if (filtered.length === 0 && preferences.length > 0) {
      setShowNoPreferencesMessage(true)
    }

    setFilteredPosts(filtered)
  }, [posts])

  useEffect(() => {
    const resetHintTimer = () => {
      clearTimeout(timeoutRef.current)
      timeoutRef.current = setTimeout(() => {
        setShowHint(true)
        setTimeout(() => setShowHint(false), 1000) // Mostrar animación durante 1 segundo
      }, 3000) // 2 segundos de inactividad
    }

    const handleScroll = () => {
      resetHintTimer()
    }

    feedRef.current?.addEventListener("scroll", handleScroll)
    resetHintTimer()

    return () => {
      clearTimeout(timeoutRef.current)
      feedRef.current?.removeEventListener("scroll", handleScroll)
    }
  }, [])

  const handlePostClick = (post) => {
    setSelectedPost(post)
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
  }

  return (
    <div
      className="h-full w-full bg-black text-white overflow-y-scroll snap-y snap-mandatory"
      ref={feedRef}
    >
      {filteredPosts.map((post, index) => (
        <div 
          className={`snap-start h-screen transition-transform duration-500 ${showHint ? "translate-y-2" : "translate-y-0"}`} 
          key={post.id}
        >
          <TikTokItem post={post} index={index} onClick={() => handlePostClick(post)} />
        </div>
      ))}

      {showNoPreferencesMessage && (
        <div className="snap-start h-screen flex items-center justify-center bg-opacity-80 bg-black text-white p-6 rounded-xl text-center z-20 animate__animated animate__fadeIn">
          <p className="text-2xl">Hoy no hay noticias de tu interés. Ya estás al día. Nos vemos mañana 👋</p>
        </div>
      )}

      {!showNoPreferencesMessage && filteredPosts.length > 0 && (
        <div className="snap-start h-screen flex items-center justify-center bg-opacity-80 bg-black text-white p-6 rounded-xl text-center z-20 animate__animated animate__fadeIn">
          <p className="text-2xl">✅ Ya estás al día.</p>
        </div>
      )}

      {isModalOpen && selectedPost && <Modal post={selectedPost} onClose={handleCloseModal} />}
    </div>
  )
}