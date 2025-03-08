"use client"

import { useState, useRef } from "react"
import TikTokItem from "@/app/components/tiktok-item"
import Modal from "@/app/components/modal"

export default function TikTokFeed({ posts }) {
  const [selectedPost, setSelectedPost] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const feedRef = useRef(null)

  const handlePostClick = (post) => {
    setSelectedPost(post)
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
  }

  return (
    <div className="h-full w-full" ref={feedRef}>
      <div className="snap-y snap-mandatory h-full overflow-y-scroll">
        {posts.map((post, index) => (
          <TikTokItem key={post.id} post={post} index={index} onClick={() => handlePostClick(post)} />
        ))}
      </div>

      {isModalOpen && selectedPost && <Modal post={selectedPost} onClose={handleCloseModal} />}
    </div>
  )
}

