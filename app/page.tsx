"use client";

import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

type Category = "General" | "Love" | "College" | "Work";
type SortMode = "latest" | "top";

interface Confession {
  id: string;
  text: string;
  category: Category;
  likes: number;
  likedByMe: boolean;
  timestamp: string; // stored as ISO string in localStorage
}

const CATEGORIES: Category[] = ["General", "Love", "College", "Work"];

const CATEGORY_META: Record<Category, { emoji: string; gradient: string; shadow: string }> = {
  General: { emoji: "💬", gradient: "linear-gradient(135deg, #94a3b8, #64748b)", shadow: "rgba(100,116,139,0.3)" },
  Love:    { emoji: "💘", gradient: "linear-gradient(135deg, #fb7185, #ec4899)", shadow: "rgba(244,63,94,0.3)"  },
  College: { emoji: "🎓", gradient: "linear-gradient(135deg, #a78bfa, #8b5cf6)", shadow: "rgba(139,92,246,0.3)" },
  Work:    { emoji: "💼", gradient: "linear-gradient(135deg, #fbbf24, #f97316)", shadow: "rgba(251,191,36,0.3)" },
};

const PLACEHOLDER_TEXTS = [
  "Something you've never told anyone…",
  "Your 3 AM truth…",
  "The thing you almost said…",
  "A secret that still weighs on you…",
  "What you'd say if no one knew it was you…",
];

const DEFAULT_CONFESSIONS: Confession[] = [
  { id: "1", text: "I've been pretending to understand everything in meetings for two years. I still don't know what KPIs actually are.", category: "Work", likes: 47, likedByMe: false, timestamp: new Date(Date.now() - 3600000 * 2).toISOString() },
  { id: "2", text: "I fell in love with my best friend's partner. I moved to another city and never told anyone why.", category: "Love", likes: 93, likedByMe: false, timestamp: new Date(Date.now() - 3600000 * 5).toISOString() },
  { id: "3", text: "I graduated with honors but I cried every single exam night. The impostor syndrome never really left.", category: "College", likes: 61, likedByMe: false, timestamp: new Date(Date.now() - 86400000).toISOString() },
  { id: "4", text: "Sometimes I open a new tab and just sit there for 20 minutes. I don't even know what I was going to search.", category: "General", likes: 29, likedByMe: false, timestamp: new Date(Date.now() - 86400000 * 2).toISOString() },
];

const STORAGE_KEY = "confession_wall_posts";

function timeAgo(isoString: string): string {
  const seconds = Math.floor((Date.now() - new Date(isoString).getTime()) / 1000);
  if (seconds < 60) return "just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}

const randomPlaceholder = PLACEHOLDER_TEXTS[Math.floor(Math.random() * PLACEHOLDER_TEXTS.length)];

function CategoryBadge({ category }: { category: Category }) {
  const meta = CATEGORY_META[category];
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "4px 10px", borderRadius: 999, fontSize: 11, fontWeight: 700, background: meta.gradient, color: "white", letterSpacing: "0.03em" }}>
      {meta.emoji} {category}
    </span>
  );
}

function ConfessionCard({ confession, onLike }: { confession: Confession; onLike: (id: string) => void }) {
  const meta = CATEGORY_META[confession.category];
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 24, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95, y: -10 }}
      transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
      whileHover={{ y: -3 }}
      style={{ position: "relative", borderRadius: 20, border: "1px solid rgba(255,255,255,0.07)", backgroundColor: "rgba(255,255,255,0.04)", backdropFilter: "blur(20px)", padding: 24, boxShadow: `0 8px 32px ${meta.shadow}` }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, marginBottom: 16 }}>
        <CategoryBadge category={confession.category} />
        <span style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", fontFamily: "monospace", flexShrink: 0 }}>{timeAgo(confession.timestamp)}</span>
      </div>
      <p style={{ color: "rgba(255,255,255,0.8)", fontSize: 15, lineHeight: 1.7, fontWeight: 300, margin: "0 0 20px 0" }}>{confession.text}</p>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: 11, color: "rgba(255,255,255,0.2)", fontFamily: "monospace" }}>anon</span>
        <motion.button
          whileTap={{ scale: 0.88 }}
          onClick={() => onLike(confession.id)}
          style={{
            display: "flex", alignItems: "center", gap: 8,
            padding: "6px 14px", borderRadius: 999, fontSize: 13, fontWeight: 600,
            border: confession.likedByMe ? "1px solid rgba(244,63,94,0.3)" : "1px solid rgba(255,255,255,0.08)",
            backgroundColor: confession.likedByMe ? "rgba(244,63,94,0.15)" : "rgba(255,255,255,0.06)",
            color: confession.likedByMe ? "#fda4af" : "rgba(255,255,255,0.5)",
            cursor: "pointer", fontFamily: "inherit", transition: "all 0.2s",
          }}
        >
          <motion.span
            key={confession.likedByMe ? "liked" : "not"}
            initial={{ scale: 1.4 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 400, damping: 15 }}
          >
            {confession.likedByMe ? "❤️" : "🤍"}
          </motion.span>
          {confession.likes}
        </motion.button>
      </div>
    </motion.article>
  );
}

function EmptyState({ activeCategory }: { activeCategory: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "80px 0", textAlign: "center", gap: 12 }}
    >
      <div style={{ fontSize: 48, marginBottom: 8 }}>🕳️</div>
      <h3 style={{ color: "rgba(255,255,255,0.6)", fontSize: 18, fontWeight: 600, margin: 0 }}>No confessions yet</h3>
      <p style={{ color: "rgba(255,255,255,0.3)", fontSize: 14, maxWidth: 280, margin: 0 }}>
        {activeCategory === "All"
          ? "Be the first to confess something. No one will know it's you."
          : `No ${activeCategory} confessions yet. Be the first.`}
      </p>
    </motion.div>
  );
}

export default function ConfessionWall() {
  const [confessions, setConfessions] = useState<Confession[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [text, setText] = useState("");
  const [category, setCategory] = useState<Category>("General");
  const [activeCategory, setActiveCategory] = useState("All");
  const [sortMode, setSortMode] = useState<SortMode>("latest");
  const [isPosting, setIsPosting] = useState(false);
  const [charCount, setCharCount] = useState(0);
  const MAX_CHARS = 280;

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setConfessions(JSON.parse(saved));
      } else {
        setConfessions(DEFAULT_CONFESSIONS);
      }
    } catch {
      setConfessions(DEFAULT_CONFESSIONS);
    }
    setHydrated(true);
  }, []);

  // Save to localStorage whenever confessions change
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(confessions));
    } catch {
      // storage full or unavailable, silently fail
    }
  }, [confessions, hydrated]);

  const handleTextChange = (val: string) => {
    if (val.length <= MAX_CHARS) { setText(val); setCharCount(val.length); }
  };

  const handlePost = async () => {
    if (!text.trim() || isPosting) return;
    setIsPosting(true);
    await new Promise((r) => setTimeout(r, 500));
    setConfessions((prev) => [
      { id: Date.now().toString(), text: text.trim(), category, likes: 0, likedByMe: false, timestamp: new Date().toISOString() },
      ...prev,
    ]);
    setText(""); setCharCount(0); setIsPosting(false);
  };

  const handleLike = (id: string) => {
    setConfessions((prev) =>
      prev.map((c) => c.id === id ? { ...c, likes: c.likedByMe ? c.likes - 1 : c.likes + 1, likedByMe: !c.likedByMe } : c)
    );
  };

  const filtered = useMemo(() => {
    const list = activeCategory === "All" ? confessions : confessions.filter((c) => c.category === activeCategory);
    return sortMode === "top"
      ? [...list].sort((a, b) => b.likes - a.likes)
      : [...list].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [confessions, activeCategory, sortMode]);

  const charRatio = charCount / MAX_CHARS;
  const charColor = charRatio > 0.9 ? "#f87171" : charRatio > 0.7 ? "#fbbf24" : "rgba(255,255,255,0.25)";

  if (!hydrated) return null; // prevent SSR mismatch

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#0a0a0f", color: "white", fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif", overflowX: "hidden" }}>

      {/* Ambient blobs */}
      <div style={{ position: "fixed", inset: 0, pointerEvents: "none", overflow: "hidden", zIndex: 0 }}>
        <div style={{ position: "absolute", top: -160, left: -160, width: 600, height: 600, borderRadius: "50%", background: "radial-gradient(circle, rgba(109,40,217,0.18) 0%, transparent 70%)" }} />
        <div style={{ position: "absolute", top: "40%", right: -200, width: 500, height: 500, borderRadius: "50%", background: "radial-gradient(circle, rgba(190,18,60,0.12) 0%, transparent 70%)" }} />
        <div style={{ position: "absolute", bottom: 0, left: "30%", width: 400, height: 400, borderRadius: "50%", background: "radial-gradient(circle, rgba(67,56,202,0.14) 0%, transparent 70%)" }} />
      </div>

      {/* Header */}
      <header style={{ position: "sticky", top: 0, zIndex: 50, borderBottom: "1px solid rgba(255,255,255,0.06)", backgroundColor: "rgba(10,10,15,0.85)", backdropFilter: "blur(24px)" }}>
        <div style={{ maxWidth: 768, margin: "0 auto", padding: "0 24px", height: 64, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: "linear-gradient(135deg, #7c3aed, #e11d48)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>🤫</div>
            <span style={{ fontWeight: 800, fontSize: 15, letterSpacing: "-0.3px" }}>
              Confess<span style={{ color: "rgba(255,255,255,0.3)" }}>.wall</span>
            </span>
          </div>
          <div style={{ display: "flex", gap: 4, background: "rgba(255,255,255,0.05)", borderRadius: 999, padding: 4, border: "1px solid rgba(255,255,255,0.08)" }}>
            {(["latest", "top"] as SortMode[]).map((mode) => (
              <button key={mode} onClick={() => setSortMode(mode)} style={{ padding: "6px 14px", borderRadius: 999, fontSize: 12, fontWeight: 600, border: "none", cursor: "pointer", transition: "all 0.2s", backgroundColor: sortMode === mode ? "white" : "transparent", color: sortMode === mode ? "black" : "rgba(255,255,255,0.4)", fontFamily: "inherit" }}>
                {mode === "latest" ? "⏱ Latest" : "🔥 Top"}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main */}
      <main style={{ maxWidth: 768, margin: "0 auto", padding: "40px 24px", position: "relative", zIndex: 1 }}>

        {/* Hero */}
        <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} style={{ textAlign: "center", marginBottom: 40 }}>
          <h1 style={{ fontSize: "clamp(1.8rem, 5vw, 3rem)", fontWeight: 900, letterSpacing: "-1px", background: "linear-gradient(90deg, white 40%, rgba(255,255,255,0.45))", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", margin: "0 0 12px 0" }}>
            Say it anonymously.
          </h1>
          <p style={{ color: "rgba(255,255,255,0.35)", fontSize: 16, fontWeight: 300, maxWidth: 400, margin: "0 auto" }}>
            No names. No judgment. Just the truth you've been holding back.
          </p>
        </motion.div>

        {/* Compose */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }} style={{ position: "relative", borderRadius: 20, border: "1px solid rgba(255,255,255,0.1)", backgroundColor: "rgba(255,255,255,0.04)", backdropFilter: "blur(20px)", padding: 24, marginBottom: 32, boxShadow: "0 25px 50px rgba(0,0,0,0.4)" }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: 20, background: "linear-gradient(135deg, rgba(124,58,237,0.05), rgba(225,29,72,0.05))", pointerEvents: "none" }} />
          <textarea
            value={text}
            onChange={(e) => handleTextChange(e.target.value)}
            placeholder={randomPlaceholder}
            rows={4}
            style={{ width: "100%", background: "transparent", color: "rgba(255,255,255,0.8)", fontSize: 15, lineHeight: 1.7, resize: "none", outline: "none", border: "none", fontWeight: 300, fontFamily: "inherit", boxSizing: "border-box", display: "block" }}
          />
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12, marginTop: 12 }}>
            <div style={{ position: "relative", minWidth: 140 }}>
              <select value={category} onChange={(e) => setCategory(e.target.value as Category)} style={{ appearance: "none", backgroundColor: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.7)", fontSize: 14, borderRadius: 12, padding: "10px 32px 10px 16px", outline: "none", cursor: "pointer", fontFamily: "inherit" }}>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat} style={{ backgroundColor: "#1a1a2e", color: "white" }}>{CATEGORY_META[cat].emoji} {cat}</option>
                ))}
              </select>
              <span style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", color: "rgba(255,255,255,0.3)", pointerEvents: "none", fontSize: 11 }}>▾</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginLeft: "auto" }}>
              <span style={{ fontSize: 12, fontFamily: "monospace", color: charColor }}>{MAX_CHARS - charCount}</span>
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={handlePost}
                disabled={!text.trim() || isPosting}
                style={{ padding: "10px 24px", borderRadius: 12, background: "linear-gradient(135deg, #7c3aed, #6d28d9)", color: "white", fontSize: 14, fontWeight: 600, border: "none", cursor: text.trim() && !isPosting ? "pointer" : "not-allowed", opacity: !text.trim() || isPosting ? 0.4 : 1, boxShadow: "0 8px 24px rgba(124,58,237,0.35)", fontFamily: "inherit" }}
              >
                {isPosting ? "Posting…" : "Post anonymously"}
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* Filter */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 24, alignItems: "center" }}>
          {["All", ...CATEGORIES].map((cat) => (
            <button key={cat} onClick={() => setActiveCategory(cat)} style={{ padding: "6px 16px", borderRadius: 999, fontSize: 13, fontWeight: 500, border: activeCategory === cat ? "1px solid white" : "1px solid rgba(255,255,255,0.08)", backgroundColor: activeCategory === cat ? "white" : "rgba(255,255,255,0.05)", color: activeCategory === cat ? "black" : "rgba(255,255,255,0.45)", cursor: "pointer", fontFamily: "inherit", transition: "all 0.2s" }}>
              {cat === "All" ? "✦ All" : `${CATEGORY_META[cat as Category].emoji} ${cat}`}
            </button>
          ))}
          <span style={{ marginLeft: "auto", fontSize: 12, fontFamily: "monospace", color: "rgba(255,255,255,0.2)" }}>
            {filtered.length} confession{filtered.length !== 1 ? "s" : ""}
          </span>
        </motion.div>

        {/* Feed */}
        <motion.div layout style={{ display: "grid", gap: 16 }}>
          <AnimatePresence mode="popLayout">
            {filtered.length === 0
              ? <EmptyState activeCategory={activeCategory} />
              : filtered.map((c) => <ConfessionCard key={c.id} confession={c} onLike={handleLike} />)
            }
          </AnimatePresence>
        </motion.div>

        {/* Footer */}
        <motion.footer initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} style={{ marginTop: 64, paddingBottom: 24, textAlign: "center", fontSize: 12, fontFamily: "monospace", color: "rgba(255,255,255,0.12)" }}>
          no logs · no tracking · just confessions
        </motion.footer>
      </main>
    </div>
  );
}