import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch, API_URL } from "../api";
import type { Post } from "../types";

export function Home() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch<{ posts: Post[] }>("/api/posts")
      .then((data) => setPosts(data.posts))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((n) => (
          <div key={n} className="h-72 animate-pulse rounded-xl bg-zinc-900" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-900/50 bg-red-950/30 p-4 text-sm text-red-300">
        {error}
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 py-20 text-center">
        <p className="text-zinc-400">No posts published yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-white">
          Latest Articles
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Thoughts, tutorials, and updates from our community.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <Link
            key={post.id}
            to={`/posts/${post.id}`}
            className="group flex flex-col overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/40 transition hover:border-zinc-700 hover:bg-zinc-900/70"
          >
            {post.imageUrl ? (
              <img
                src={`${API_URL}${post.imageUrl}`}
                alt={post.title}
                className="h-44 w-full object-cover transition duration-300 group-hover:scale-[1.02]"
              />
            ) : (
              <div className="flex h-44 items-center justify-center bg-zinc-900 text-xs uppercase tracking-widest text-zinc-600">
                No Image
              </div>
            )}
            <div className="flex flex-1 flex-col p-5">
              <h2 className="text-lg font-medium text-white group-hover:text-zinc-200">
                {post.title}
              </h2>
              <p className="mt-2 line-clamp-2 text-sm text-zinc-400">
                {post.content}
              </p>
              <div className="mt-auto flex items-center justify-between pt-4 text-xs text-zinc-500">
                <span>{post.author.username}</span>
                <span>{new Date(post.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}