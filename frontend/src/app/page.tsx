import Image from "next/image";
import { Home, Video, User, PlaySquare } from "lucide-react";

const videos = [
  {
    id: 1,
    title: "The Ashleel Show Ep.4 | Crowd Work Special",
    channel: "Pranit More",
    views: "1.6M views",
    time: "5 days ago",
    thumbnail: "/video.1.mp4", // add in /public
  },
  {
    id: 2,
    title: "How To Prepare For GATE From 2nd Year",
    channel: "Semesters Wallah",
    views: "8.5K views",
    time: "7 months ago",
    thumbnail: "/video2.jpg",
  },
  {
    id: 3,
    title: "Street Food Tour 🌮",
    channel: "Food Vlogs",
    views: "200K views",
    time: "1 week ago",
    thumbnail: "/video3.jpg",
  },
];

export default function HomePage() {
  return (
    <div className="flex">
      {/* Sidebar */}
      <aside className="w-16 md:w-52 bg-white border-r h-screen p-2">
        <div className="flex flex-col items-center md:items-start gap-6 mt-4">
          <button className="flex items-center gap-3 hover:bg-gray-100 px-3 py-2 rounded-lg w-full">
            <Home className="h-6 w-6" />
            <span className="hidden md:inline">Home</span>
          </button>
          <button className="flex items-center gap-3 hover:bg-gray-100 px-3 py-2 rounded-lg w-full">
            <PlaySquare className="h-6 w-6" />
            <span className="hidden md:inline">Shorts</span>
          </button>
          <button className="flex items-center gap-3 hover:bg-gray-100 px-3 py-2 rounded-lg w-full">
            <Video className="h-6 w-6" />
            <span className="hidden md:inline">Subscriptions</span>
          </button>
          <button className="flex items-center gap-3 hover:bg-gray-100 px-3 py-2 rounded-lg w-full">
            <User className="h-6 w-6" />
            <span className="hidden md:inline">You</span>
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1">
        {/* Header */}
        <header className="sticky top-0 bg-white border-b p-4 flex items-center justify-between">
          <div className="text-xl font-bold text-red-600">YouTube Clone</div>
          <input
            type="text"
            placeholder="Search"
            className="border rounded-full px-4 py-2 w-1/2"
          />
        </header>

        {/* Videos grid */}
        <section className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {videos.map((video) => (
            <div
              key={video.id}
              className="bg-white rounded-lg overflow-hidden shadow hover:shadow-lg transition"
            >
              <div className="relative w-full h-48">
                <Image
                  src={video.thumbnail}
                  alt={video.title}
                  layout="fill"
                  objectFit="cover"
                />
              </div>
              <div className="p-3">
                <h3 className="text-sm font-semibold line-clamp-2">
                  {video.title}
                </h3>
                <p className="text-xs text-gray-500 mt-1">{video.channel}</p>
                <p className="text-xs text-gray-400">
                  {video.views} • {video.time}
                </p>
              </div>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}
