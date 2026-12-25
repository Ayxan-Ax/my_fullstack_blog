import { useEffect, useState } from "react";
import { apiFetch } from "../api";
import type { Post, User } from "../types";

export function Admin() {
  const [users, setUsers] = useState<User[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiFetch<{ users: User[] }>("/api/admin/users"),
      apiFetch<{ posts: Post[] }>("/api/admin/posts"),
    ])
      .then(([uData, pData]) => {
        setUsers(uData.users);
        setPosts(pData.posts);
      })
      .finally(() => setLoading(false));
  }, []);

  const togglePublish = async (id: number) => {
    const data = await apiFetch<{ post: Post }>(`/api/admin/posts/${id}/toggle`, {
      method: "PATCH",
    });
    setPosts((prev) => prev.map((p) => (p.id === id ? data.post : p)));
  };

  if (loading) return <div className="py-20 text-center text-zinc-400">Loading...</div>;

  return (
    <div className="space-y-10">
      <h1 className="text-2xl font-semibold text-white">Admin Dashboard</h1>

      <section className="space-y-4">
        <h2 className="text-lg font-medium text-zinc-200">All Posts ({posts.length})</h2>
        <div className="overflow-x-auto rounded-xl border border-zinc-800">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-800 bg-zinc-900/60 text-zinc-400">
              <tr>
                <th className="px-4 py-3 font-medium">Title</th>
                <th className="px-4 py-3 font-medium">Author</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800">
              {posts.map((post) => (
                <tr key={post.id} className="hover:bg-zinc-900/30">
                  <td className="px-4 py-3 text-white">{post.title}</td>
                  <td className="px-4 py-3 text-zinc-400">{post.author.username}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs ${
                        post.published
                          ? "bg-emerald-950 text-emerald-300"
                          : "bg-zinc-800 text-zinc-400"
                      }`}
                    >
                      {post.published ? "Published" : "Draft"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => togglePublish(post.id)}
                      className="rounded-lg border border-zinc-700 px-3 py-1 text-xs text-zinc-200 hover:border-zinc-500"
                    >
                      {post.published ? "Unpublish" : "Publish"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-medium text-zinc-200">Users ({users.length})</h2>
        <div className="overflow-x-auto rounded-xl border border-zinc-800">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-800 bg-zinc-900/60 text-zinc-400">
              <tr>
                <th className="px-4 py-3 font-medium">Username</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">Posts</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-zinc-900/30">
                  <td className="px-4 py-3 text-white">{u.username}</td>
                  <td className="px-4 py-3 text-zinc-400">{u.email}</td>
                  <td className="px-4 py-3 text-zinc-300">{u.role}</td>
                  <td className="px-4 py-3 text-zinc-400">{u._count?.posts ?? 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}