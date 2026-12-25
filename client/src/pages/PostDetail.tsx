import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiFetch, API_URL } from "../api";
import { useAuth } from "../context/AuthContext";
import type { Post } from "../types";

export function PostDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    apiFetch<{ post: Post }>(`/api/posts/${id}`)
      .then((data) => setPost(data.post))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const handleDelete = async () => {
    try {
      await apiFetch(`/api/posts/${id}`, { method: "DELETE" });
      navigate("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete post");
    }
  };

  if (loading) return <div className="py-20 text-center text-zinc-400">Loading...</div>;
  if (error || !post) {
    return (
      <div className="rounded-xl border border-red-900/50 bg-red-950/30 p-6 text-center text-red-300">
        {error || "Post not found"}
      </div>
    );
  }

  const canModify = user && (user.id === post.authorId || user.role === "admin");

  return (
    <article className="mx-auto max-w-3xl space-y-6">
      <Link to="/" className="text-sm text-zinc-400 transition hover:text-white">
        ← Back to posts
      </Link>

      {post.imageUrl && (
        <img
          src={`${API_URL}${post.imageUrl}`}
          alt={post.title}
          className="max-h-[420px] w-full rounded-xl border border-zinc-800 object-cover"
        />
      )}

      <div className="space-y-2 border-b border-zinc-800 pb-6">
        <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          {post.title}
        </h1>
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 text-sm text-zinc-400">
          <span>
            By <strong className="text-zinc-200">{post.author.username}</strong> ·{" "}
            {new Date(post.createdAt).toLocaleDateString()}
          </span>

          {canModify && (
            <div className="flex items-center gap-2">
              <Link
                to={`/posts/${post.id}/edit`}
                className="rounded-lg border border-zinc-700 px-3 py-1 text-zinc-200 transition hover:border-zinc-500"
              >
                Edit
              </Link>
              {!confirmDelete ? (
                <button
                  onClick={() => setConfirmDelete(true)}
                  className="rounded-lg border border-red-900/70 px-3 py-1 text-red-400 transition hover:bg-red-950/50"
                >
                  Delete
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleDelete}
                    className="rounded-lg bg-red-600 px-3 py-1 text-white hover:bg-red-500"
                  >
                    Confirm
                  </button>
                  <button
                    onClick={() => setConfirmDelete(false)}
                    className="rounded-lg border border-zinc-700 px-3 py-1 text-zinc-300"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="whitespace-pre-wrap text-base leading-relaxed text-zinc-300">
        {post.content}
      </div>
    </article>
  );
}