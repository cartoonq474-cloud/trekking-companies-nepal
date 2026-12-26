"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ExternalLink, Eye, Pencil, Plus, Trash2 } from "lucide-react";
import { MarkdownContent } from "@/lib/blog/markdown";
import { BLOG_CATEGORIES } from "@/lib/validation/schemas";

interface AdminBlogPostRow {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  bodyMarkdown: string;
  category: string;
  authorName: string;
  tagsJson: string[];
  relatedRouteSlug: string | null;
  coverImageUrl: string | null;
  readingMinutes: number;
  status: "draft" | "published";
  publishedAt: string | null;
  updatedAt: string;
}

const ROUTE_OPTIONS = [
  { slug: "", label: "None" },
  { slug: "everest-base-camp", label: "Everest Base Camp" },
  { slug: "annapurna-base-camp", label: "Annapurna Base Camp" },
  { slug: "annapurna-circuit", label: "Annapurna Circuit" },
  { slug: "manaslu-circuit", label: "Manaslu Circuit" },
  { slug: "langtang-valley", label: "Langtang Valley" },
  { slug: "upper-mustang", label: "Upper Mustang" },
  { slug: "kanchenjunga", label: "Kanchenjunga" },
];

export function AdminBlogPanel({
  onUnauthorized,
}: {
  onUnauthorized: () => void;
}) {
  const [posts, setPosts] = useState<AdminBlogPostRow[]>([]);
  const [counts, setCounts] = useState({ total: 0, published: 0, drafts: 0 });
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [editingOpen, setEditingOpen] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Editor state
  const [postId, setPostId] = useState<string | undefined>(undefined);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState<string>(BLOG_CATEGORIES[0]);
  const [status, setStatus] = useState<"draft" | "published">("draft");
  const [authorName, setAuthorName] = useState("TCN Editorial Research");
  const [relatedRouteSlug, setRelatedRouteSlug] = useState("");
  const [tagsText, setTagsText] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [bodyMarkdown, setBodyMarkdown] = useState("");

  const loadPosts = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/admin/blog/", { cache: "no-store" });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const data = (await res.json()) as {
        counts?: { total: number; published: number; drafts: number };
        posts?: AdminBlogPostRow[];
        error?: string;
      };
      if (!res.ok) {
        setErrorMsg(data.error ?? "Failed to load blog posts.");
        return;
      }
      if (data.counts) setCounts(data.counts);
      setPosts(data.posts ?? []);
    } catch {
      setErrorMsg("Network error loading blog posts.");
    } finally {
      setLoading(false);
    }
  }, [onUnauthorized]);

  useEffect(() => {
    void loadPosts();
  }, [loadPosts]);

  function openNewEditor() {
    setPostId(undefined);
    setTitle("");
    setSlug("");
    setCategory(BLOG_CATEGORIES[0]);
    setStatus("published");
    setAuthorName("TCN Editorial Research");
    setRelatedRouteSlug("");
    setTagsText("");
    setExcerpt("");
    setBodyMarkdown("## Key takeaway\n\nWrite your article in Markdown...\n");
    setPreviewMode(false);
    setStatusMsg(null);
    setErrorMsg(null);
    setEditingOpen(true);
  }

  function openEditEditor(post: AdminBlogPostRow) {
    setPostId(post.id);
    setTitle(post.title);
    setSlug(post.slug);
    setCategory(post.category);
    setStatus(post.status);
    setAuthorName(post.authorName);
    setRelatedRouteSlug(post.relatedRouteSlug ?? "");
    setTagsText((post.tagsJson ?? []).join(", "));
    setExcerpt(post.excerpt);
    setBodyMarkdown(post.bodyMarkdown);
    setPreviewMode(false);
    setStatusMsg(null);
    setErrorMsg(null);
    setEditingOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      const tags = tagsText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

      const res = await fetch("/api/admin/blog/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: postId,
          title: title.trim(),
          slug: slug.trim(),
          category,
          status,
          authorName: authorName.trim() || "TCN Editorial Research",
          relatedRouteSlug: relatedRouteSlug || null,
          tags,
          excerpt: excerpt.trim(),
          bodyMarkdown: bodyMarkdown.trim(),
        }),
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const data = (await res.json()) as { post?: AdminBlogPostRow; error?: string };
      if (!res.ok) {
        setErrorMsg(data.error ?? "Failed to save post.");
        return;
      }

      setEditingOpen(false);
      setStatusMsg(
        data.post?.status === "published"
          ? `Published live at /blog/${data.post.slug}/`
          : `Saved draft: ${data.post?.title ?? title}`
      );
      await loadPosts();
    } catch {
      setErrorMsg("Network error saving blog post.");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleStatus(post: AdminBlogPostRow) {
    setBusyId(post.id);
    setStatusMsg(null);
    setErrorMsg(null);
    const nextStatus = post.status === "published" ? "draft" : "published";
    try {
      const res = await fetch("/api/admin/blog/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: post.id,
          title: post.title,
          slug: post.slug,
          category: post.category,
          status: nextStatus,
          authorName: post.authorName,
          relatedRouteSlug: post.relatedRouteSlug,
          tags: post.tagsJson ?? [],
          excerpt: post.excerpt,
          bodyMarkdown: post.bodyMarkdown,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setErrorMsg(data.error ?? "Could not update post status.");
        return;
      }
      setStatusMsg(
        nextStatus === "published"
          ? `Published /blog/${post.slug}/`
          : `Unpublished "${post.title}" to draft.`
      );
      await loadPosts();
    } catch {
      setErrorMsg("Network error updating post status.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(post: AdminBlogPostRow) {
    if (!window.confirm(`Delete "${post.title}" permanently?`)) return;
    setBusyId(post.id);
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/admin/blog/?id=${encodeURIComponent(post.id)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setErrorMsg(data.error ?? "Failed to delete post.");
        return;
      }
      setStatusMsg(`Deleted "${post.title}".`);
      await loadPosts();
    } catch {
      setErrorMsg("Network error deleting post.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 tabular-nums">
          <span>
            Total: <strong className="text-[#0C1E2E]">{counts.total}</strong>
          </span>
          <span>
            Published: <strong className="text-emerald-700">{counts.published}</strong>
          </span>
          <span>
            Drafts: <strong className="text-amber-700">{counts.drafts}</strong>
          </span>
        </div>

        <button
          type="button"
          onClick={openNewEditor}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0D6E6E] hover:bg-[#0a5a5a] text-white text-xs sm:text-sm font-semibold"
        >
          <Plus className="w-4 h-4" />
          New Blog Post
        </button>
      </div>

      {statusMsg && (
        <div className="px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-900">
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div role="alert" className="px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-900">
          {errorMsg}
        </div>
      )}

      {editingOpen && (
        <form
          onSubmit={handleSave}
          className="bg-white rounded-2xl border border-[#0D6E6E] p-5 sm:p-6 shadow-sm space-y-4"
        >
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-heading font-bold text-lg text-[#0C1E2E]">
              {postId ? "Edit blog post" : "Write a new blog post"}
            </h3>
            <button
              type="button"
              onClick={() => setEditingOpen(false)}
              className="text-xs font-semibold text-slate-500 hover:text-[#0C1E2E]"
            >
              Close
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#0C1E2E]">Title *</label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Spring 2027 Lukla Flight Update"
                className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#0C1E2E]">
                URL slug (leave blank to auto-generate)
              </label>
              <input
                value={slug}
                onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))}
                placeholder="spring-2027-lukla-flight-update"
                className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm font-mono"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#0C1E2E]">Category *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white text-sm"
              >
                {BLOG_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#0C1E2E]">Status *</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as "draft" | "published")}
                className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white text-sm"
              >
                <option value="published">Published (live immediately)</option>
                <option value="draft">Draft (hidden)</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#0C1E2E]">Author</label>
              <input
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#0C1E2E]">
                Related trek route (optional)
              </label>
              <select
                value={relatedRouteSlug}
                onChange={(e) => setRelatedRouteSlug(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white text-sm"
              >
                {ROUTE_OPTIONS.map((r) => (
                  <option key={r.slug || "none"} value={r.slug}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-[#0C1E2E]">
              Tags (comma-separated)
            </label>
            <input
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              placeholder="Pricing, Everest Base Camp, TAAN"
              className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-[#0C1E2E]">
              Short excerpt (20–360 chars) *
            </label>
            <textarea
              required
              rows={2}
              maxLength={360}
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <label className="block text-xs font-semibold text-[#0C1E2E]">
                Article body (Markdown: ## headings, tables, lists, links) *
              </label>
              <div className="inline-flex rounded-lg border border-stone-300 overflow-hidden text-xs">
                <button
                  type="button"
                  onClick={() => setPreviewMode(false)}
                  className={`px-3 py-1 font-semibold ${
                    !previewMode ? "bg-[#0C1E2E] text-white" : "bg-white text-slate-600"
                  }`}
                >
                  Write
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewMode(true)}
                  className={`inline-flex items-center gap-1 px-3 py-1 font-semibold ${
                    previewMode ? "bg-[#0C1E2E] text-white" : "bg-white text-slate-600"
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  Preview
                </button>
              </div>
            </div>

            {previewMode ? (
              <div className="rounded-xl border border-stone-200 bg-[#FAF8F5] p-5 min-h-[260px]">
                <MarkdownContent markdown={bodyMarkdown} />
              </div>
            ) : (
              <textarea
                required
                rows={12}
                value={bodyMarkdown}
                onChange={(e) => setBodyMarkdown(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-stone-300 text-sm font-mono leading-relaxed"
              />
            )}
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditingOpen(false)}
              className="px-4 py-2 rounded-xl border border-stone-300 text-xs font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-[#0D6E6E] hover:bg-[#0a5a5a] disabled:bg-stone-300 text-white text-xs sm:text-sm font-semibold"
            >
              {saving ? "Saving..." : "Save Post"}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="bg-white rounded-2xl border border-stone-200 p-8 text-center text-sm text-slate-500">
          Loading blog posts...
        </div>
      ) : posts.length === 0 ? (
        <div className="bg-white rounded-2xl border border-stone-200 p-8 text-center text-sm text-slate-500">
          No blog posts yet. Click &ldquo;New Blog Post&rdquo; to publish your first article.
        </div>
      ) : (
        <div className="space-y-3">
          {posts.map((post) => (
            <div
              key={post.id}
              className="bg-white rounded-2xl border border-stone-200 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-[0_1px_2px_rgba(12,30,46,0.05)]"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${
                      post.status === "published"
                        ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                        : "bg-amber-50 text-amber-800 border-amber-200"
                    }`}
                  >
                    {post.status}
                  </span>
                  <span className="text-xs font-medium text-slate-600">{post.category}</span>
                  <span className="text-xs text-slate-400 tabular-nums">
                    · {post.readingMinutes} min read · Updated {post.updatedAt.slice(0, 10)}
                  </span>
                </div>
                <h4 className="font-heading font-bold text-base text-[#0C1E2E] truncate">
                  {post.title}
                </h4>
                <div className="text-xs text-slate-500 font-mono truncate">/blog/{post.slug}/</div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {post.status === "published" && (
                  <Link
                    href={`/blog/${post.slug}/`}
                    target="_blank"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-stone-300 text-xs font-semibold text-[#0D6E6E] hover:bg-teal-50"
                  >
                    View live
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => openEditEditor(post)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-stone-300 text-xs font-semibold text-[#0C1E2E] hover:bg-stone-50"
                >
                  <Pencil className="w-3 h-3" />
                  Edit
                </button>
                <button
                  type="button"
                  disabled={busyId === post.id}
                  onClick={() => void handleToggleStatus(post)}
                  className="px-3 py-1.5 rounded-lg border border-stone-300 text-xs font-semibold text-slate-700 hover:bg-stone-50"
                >
                  {post.status === "published" ? "Unpublish" : "Publish"}
                </button>
                <button
                  type="button"
                  disabled={busyId === post.id}
                  onClick={() => void handleDelete(post)}
                  aria-label={`Delete ${post.title}`}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-200 text-xs font-semibold text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="w-3 h-3" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
