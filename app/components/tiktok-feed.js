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
      return (
        post.image !== null &&
        post.sources.length > 1 &&
        post.category.some((category) => preferences.includes(category))
      );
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
          {index === filteredPosts.length - 1 && (
            <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black to-transparent pointer-events-none"></div>
          )}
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
        <div className="snap-start h-screen flex flex-col items-center justify-center bg-black text-white p-6 text-center z-20 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-t from-blue-900/20 via-blue-950/10 to-black"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-500/6 rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-cyan-400/5 rounded-full blur-2xl"></div>
          <div className="flex flex-col items-center gap-6 animate__animated animate__fadeIn relative z-10">
            <div className="relative">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500/20 to-cyan-500/20 flex items-center justify-center backdrop-blur-sm border border-blue-500/30">
                <svg
                  className="w-10 h-10 text-blue-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2.5}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <div className="absolute inset-0 w-20 h-20 rounded-full bg-blue-500/20 animate-ping opacity-20"></div>
            </div>
            <div className="space-y-2">
              <p className="text-3xl font-semibold tracking-tight">
                Ya estás al día
              </p>
              <p className="text-sm text-gray-400 font-light">
                Has visto todas las noticias de tu interés
              </p>
            </div>
          </div>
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
