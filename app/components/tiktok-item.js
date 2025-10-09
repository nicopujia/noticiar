"use client";

import { Link } from "lucide-react";
import { useEffect, useState } from "react";

export default function TikTokItem({
  post,
  index,
  onClick,
  isExpanded,
  onSourcesClick,
  showJumpAnimation,
}) {
  const isEven = index % 2 === 0;
  const [visibleBullets, setVisibleBullets] = useState([]);
  // Remove this line:
  // const [showJumpAnimation, setShowJumpAnimation] = useState(false)

  // Remove this entire useEffect:
  // useEffect(() => {
  //   if (showJumpAnimation) {
  //     const interval = setInterval(() => {
  //       setShowJumpAnimation(prev => !prev);
  //     }, 800);
  //
  //     return () => clearInterval(interval);
  //   }
  // }, [showJumpAnimation]);

  useEffect(() => {
    if (isExpanded) {
      // Animate each bullet point sequentially
      const bulletAnimations = post.contents.map((_, bulletIndex) => {
        return setTimeout(
          () => {
            setVisibleBullets((prev) => [...prev, bulletIndex]);
          },
          200 * (bulletIndex + 1),
        );
      });

      return () => {
        bulletAnimations.forEach((timeout) => clearTimeout(timeout));
      };
    } else {
      // Reset animations when collapsed
      setVisibleBullets([]);
    }
  }, [isExpanded, post.contents]);

  return (
    <div
      className={`h-screen w-full snap-always snap-center flex items-center justify-center relative cursor-pointer ${showJumpAnimation ? "animate-jump-subtle" : ""}`}
      onClick={onClick}
      style={{
        backgroundImage: `url(${post.image})`,
        backgroundRepeat: "no-repeat",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div className="w-full h-full absolute bg-black/80" />

      {/* Title section - moves completely out of view when expanded */}
      <div
        className={`absolute max-w-[80%] transition-all duration-500 ${
          isEven ? "left-8 text-left" : "right-8 text-right"
        } ${isExpanded ? "-top-20 opacity-0" : "top-1/2 -translate-y-1/2 opacity-100"}`}
      >
        <h2 className="text-4xl font-bold">{post.title}</h2>
      </div>

      {/* Content section - only visible when expanded */}
      {isExpanded && (
        <div className="w-full h-[calc(100%-4rem)] px-4 md:px-8 overflow-y-auto">
          {/* Title at the top of expanded content */}
          <h2 className="text-2xl md:text-3xl font-bold mb-4 md:mb-8 pt-10 md:pt-4 transform transition-all duration-500 translate-x-0 opacity-100">
            {post.title}
          </h2>

          {/* Animated bullet points */}
          <ul className="text-gray-200 ms-4 flex flex-col gap-2 md:gap-4 font-light">
            {post.contents.map((bulletPoint, index) => (
              <li
                className={`list-disc text-sm md:text-base transform transition-all duration-500 ${
                  visibleBullets.includes(index)
                    ? "translate-x-0 opacity-100"
                    : "-translate-x-20 opacity-0"
                }`}
                key={index}
              >
                {bulletPoint}
              </li>
            ))}
          </ul>

          {/* Sources button - fixed at bottom on mobile */}
          <div
            className={`absolute z-50 bottom-4 left-4 md:static md:mt-8 transform transition-all duration-500 delay-500 ${
              visibleBullets.length === post.contents.length
                ? "translate-x-0 opacity-100"
                : "-translate-x-20 opacity-0"
            }`}
          >
            <button
              onClick={onSourcesClick}
              className="flex items-center gap-2 text-slate-400 hover:text-slate-300 bg-slate-600/20 hover:bg-blue-600/30 border border-slate-500/30 hover:border-blue-400/50 py-2.5 px-5 rounded-full transition-all duration-200 backdrop-blur-sm"
            >
              <Link size={18} />
              <span className="font-semibold">Fuentes</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
