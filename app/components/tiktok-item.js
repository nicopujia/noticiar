"use client"

export default function TikTokItem({ post, index, onClick }) {
  const isEven = index % 2 === 0

  return (
    <div
      className="h-screen w-full snap-always snap-center flex items-center justify-center relative cursor-pointer"
      onClick={onClick}
      style={{
        backgroundImage: `url(${post.image})`,
        backgroundRepeat: 'no-repeat',
        backgroundSize: 'cover',

      }}
    >
      <div className="w-full h-full absolute bg-black/80" />
      <div className={`absolute max-w-[80%] ${isEven ? "left-8 text-left" : "right-8 text-right"}`} >
        <h2 className="text-4xl font-bold">{post.title}</h2>
      </div>
    </div>
  )
}
