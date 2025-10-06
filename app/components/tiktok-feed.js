"use client";

import "@/app/styles/animations.css";
import SourcesDialog from "@/app/components/sources-dialog";
import TikTokItem from "@/app/components/tiktok-item";
import { useEffect, useRef, useState } from "react";

export default function TikTokFeed({ posts }) {
  const [selectedPost, setSelectedPost] = useState(null);
  const [isSourcesModalOpen, setIsSourcesModalOpen] = useState(false);
  const [filteredPosts, setFilteredPosts] = useState([]);
  const [showNoPreferencesMessage, setShowNoPreferencesMessage] =
    useState(false);
  const [showScrollHint, setShowScrollHint] = useState(false);
  const [showClickHint, setShowClickHint] = useState(false);
  const [hasScrolled, setHasScrolled] = useState(false);
  const [hasClicked, setHasClicked] = useState(false);
  const [expandedPostId, setExpandedPostId] = useState(null);
  const feedRef = useRef(null);
  const scrollHintTimeoutRef = useRef(null);
  const clickHintTimeoutRef = useRef(null);

  useEffect(() => {
    const preferences = JSON.parse(localStorage.getItem("preferences")) || [];
    const filtered = posts.filter((post) => {
      return post.category.some((category) => preferences.includes(category));
    });

    if (filtered.length === 0 && preferences.length > 0) {
      setShowNoPreferencesMessage(true);
    }

    setFilteredPosts(filtered);
  }, [posts]);

  useEffect(() => {
    // First-time scroll hint animation
    if (!hasScrolled && filteredPosts.length > 0) {
      scrollHintTimeoutRef.current = setTimeout(() => {
        setShowScrollHint(true);
        setTimeout(() => {
          setShowScrollHint(false);

          // After scroll hint disappears, set up click hint timer
          if (!hasClicked) {
            clickHintTimeoutRef.current = setTimeout(() => {
              setShowClickHint(true);
              setTimeout(() => setShowClickHint(false), 2000);
            }, 5000);
          }
        }, 2000);
      }, 5000);
    }

    const handleScroll = () => {
      setHasScrolled(true);
      setShowScrollHint(false);
      setExpandedPostId(null); // Close expanded content when scrolling
      clearTimeout(scrollHintTimeoutRef.current);
      clearTimeout(clickHintTimeoutRef.current);

      // Reset click hint timer when scrolling
      if (!hasClicked) {
        clearTimeout(clickHintTimeoutRef.current);
        clickHintTimeoutRef.current = setTimeout(() => {
          setShowClickHint(true);
          setTimeout(() => setShowClickHint(false), 2000);
        }, 5000);
      }
    };

    feedRef.current?.addEventListener("scroll", handleScroll);

    return () => {
      clearTimeout(scrollHintTimeoutRef.current);
      clearTimeout(clickHintTimeoutRef.current);
      feedRef.current?.removeEventListener("scroll", handleScroll);
    };
  }, [hasScrolled, hasClicked, filteredPosts.length]);

  const handlePostClick = (post) => {
    setHasClicked(true);
    setShowClickHint(false);

    if (expandedPostId === post.id) {
      // If already expanded, collapse it
      setExpandedPostId(null);
    } else {
      // Expand this post
      setExpandedPostId(post.id);
    }
  };

  const handleSourcesClick = (post, e) => {
    e.stopPropagation();
    setSelectedPost(post);
    setIsSourcesModalOpen(true);
  };

  const handleOpenChange = (open) => {
    setIsSourcesModalOpen(open);
    if (!open) {
      setSelectedPost(null);
    }
  };

  return (
    <div
      className="h-full w-full bg-black text-white overflow-y-scroll snap-y snap-mandatory"
      ref={feedRef}
    >
      {filteredPosts.map((post, index) => (
        <div className="snap-start h-screen relative" key={post.id}>
          <TikTokItem
            post={post}
            index={index}
            onClick={() => handlePostClick(post)}
            isExpanded={expandedPostId === post.id}
            onSourcesClick={(e) => handleSourcesClick(post, e)}
            showJumpAnimation={index === 0 && showScrollHint}
          />
        </div>
      ))}

      {showNoPreferencesMessage && (
        <div className="snap-start h-screen flex items-center justify-center bg-opacity-80 bg-black text-white p-6 rounded-xl text-center z-20 animate__animated animate__fadeIn">
          <p className="text-2xl">
            Hoy no hay noticias de tu interés. Nos vemos mañana.
          </p>
        </div>
      )}

      {!showNoPreferencesMessage && filteredPosts.length > 0 && (
        <div className="snap-start h-screen flex items-center justify-center bg-opacity-80 bg-black text-white p-6 rounded-xl text-center z-20 animate__animated animate__fadeIn">
          <p className="text-2xl">Ya estás al día.</p>
        </div>
      )}

      {/* Click hint animation */}
      {showClickHint && (
        <div className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center">
          <div className="w-16 h-16 rounded-full flex items-center justify-center">
            <div className="w-12 h-12 rounded-full border-2 border-white/40 animate-ping opacity-60"></div>
            <div className="absolute w-8 h-8 rounded-full bg-white/10"></div>
          </div>
        </div>
      )}

      <SourcesDialog
        post={selectedPost}
        open={isSourcesModalOpen}
        onOpenChange={handleOpenChange}
      />
    </div>
  );
}
