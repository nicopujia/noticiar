"use client"

import Modal from "@/app/components/modal"
import TikTokItem from "@/app/components/tiktok-item"
import { useEffect, useRef, useState } from "react"

export default function TikTokFeed({ posts }) {
  const [selectedPost, setSelectedPost] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [filteredPosts, setFilteredPosts] = useState([])  // Noticias con preferencias
  const [remainingPosts, setRemainingPosts] = useState([])  // Noticias sin preferencias
  const [showEndMessage, setShowEndMessage] = useState(false) // Mensaje cuando se acaban las de las preferencias
  const [showNoPreferencesMessage, setShowNoPreferencesMessage] = useState(false) // Mensaje si no hay noticias con preferencias
  const feedRef = useRef(null)

  // Filtrar los posts según las categorías guardadas en localStorage
  useEffect(() => {
    const preferences = JSON.parse(localStorage.getItem("preferences")) || []
    const filtered = posts.filter(post => {
      return post.category.some(category => preferences.includes(category))
    })

    const remaining = posts.filter(post => !filtered.includes(post))

    // Si no hay noticias filtradas, mostrar el mensaje de que no hay noticias para las preferencias
    if (filtered.length === 0 && preferences.length > 0) {
      setShowNoPreferencesMessage(true)
    }

    setFilteredPosts(filtered)
    setRemainingPosts(remaining)
  }, [posts])

  const handlePostClick = (post) => {
    setSelectedPost(post)
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
  }

  const handleScroll = () => {
    if (feedRef.current) {
      const bottom = feedRef.current.scrollHeight === feedRef.current.scrollTop + feedRef.current.clientHeight

      // Cuando llegamos al final del scroll
      if (bottom) {
        if (filteredPosts.length > 0 && remainingPosts.length > 0 && !showEndMessage) {
          // Mostrar mensaje si se acaban las noticias de las preferencias
          setShowEndMessage(true)
        }
        
        // Si ya no hay más noticias con las preferencias, mostrar las restantes
        if (remainingPosts.length > 0 && showEndMessage) {
          setFilteredPosts(prevPosts => [...prevPosts, ...remainingPosts])
          setRemainingPosts([])  // Ya no quedan más posts para cargar
        }
      }
    }
  }

  return (
    <div
      className="h-full w-full bg-black text-white overflow-y-scroll snap-y snap-mandatory"
      ref={feedRef}
      onScroll={handleScroll}
    >
      {/* Mostrar las noticias filtradas por preferencias */}
      {filteredPosts.map((post, index) => (
        <div className="snap-mandatory snap-y h-screen" key={post.id}>
          <TikTokItem post={post} index={index} onClick={() => handlePostClick(post)} />
        </div>
      ))}

      {/* Mostrar mensaje si no hay noticias filtradas */}
      {showNoPreferencesMessage && (
        <div className="snap-start h-screen flex items-center justify-center bg-opacity-80 bg-black text-white p-6 rounded-xl text-center z-20 animate__animated animate__fadeIn">
          <p className="text-2xl">El día de hoy no hubo noticias acorde a tus preferencias, pero puedes seguir scrolleando para enterarte de todo lo que pasó en tu hermoso país.</p>
        </div>
      )}

      {/* Mostrar el mensaje de "Se acabaron las preferencias" cuando no haya más noticias de las preferencias */}
      {showEndMessage && filteredPosts.length > 0 && (
        <div className="snap-start h-screen flex items-center justify-center bg-opacity-80 bg-black text-white p-6 rounded-xl text-center z-20 animate__animated animate__fadeIn">
          <p className="text-2xl">Se acabaron tus preferencias, sigue scrolleando para ver más noticias del día.</p>
        </div>
      )}

      {/* Mostrar las noticias restantes (no coinciden con las preferencias) si el usuario sigue scrolleando */}
      {remainingPosts.length > 0 && (
        <div className="snap-start h-screen flex items-center justify-center bg-opacity-80 bg-black text-white p-6 rounded-xl text-center cursor-pointer z-20 animate__animated animate__fadeIn">
          <p className="text-xl">Aquí están el resto de las noticias del día. Haz scroll o sigue viendo las noticias.</p>
        </div>
      )}

      {isModalOpen && selectedPost && <Modal post={selectedPost} onClose={handleCloseModal} />}
    </div>
  )
}
