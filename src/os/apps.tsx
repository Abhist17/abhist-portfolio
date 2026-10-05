import { useEffect, useMemo, useRef, useState } from "react";
import { lazy, Suspense } from "react";
import { ABOUT, EXP, ME, PROJECTS, SKILLS, SOCIALS, STATS, WRITING } from "./data";
import { SocialMark, tintOf } from "./socials";
import { SHOTS } from "./gallery";
import { ToolIcon, findTool } from "./tech";
import { LANG_COLOR, mergePosts, timeAgo, useMedium, useRepos, type Repo } from "./live";
import { CONFIG } from "./config";
import { CountUp, nth, Seg, zoomFrom } from "./motion";
import { hasApp, rectOf, type AppId, type Rect } from "./system";

/* Every app opens with its own title, the way a real app does. */
function AppHead({ title, sub }: { title: string; sub: string }) {
  return (
    <header className="app-head">
      <h2>{title}</h2>
      <p>{sub}</p>
    </header>
  );
}

/* ═════════════════════════════════════════════
   ABOUT — a text document
═════════════════════════════════════════════ */
function AboutApp() {
  return (
    <div className="doc stagger">
      <div className="doc-head" style={nth(0)}>
        <img className="doc-avatar" src={ME.avatar} alt="" />
        <div>
          <h2>{ME.name}</h2>
          <p className="muted">{ME.role} · {ME.location}</p>
        </div>
      </div>
      {ABOUT.map((p, i) => <p className="doc-p" key={i} style={nth(i + 1)}>{p}</p>)}
      <div className="doc-stats" style={nth(ABOUT.length + 1)}>
        {STATS.map(([v, l], i) => (
          <div key={l}>
            <strong><CountUp value={v} delay={420 + i * 90} /></strong>
            <span className="muted">{l}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ═════════════════════════════════════════════
   PROJECTS — live from GitHub
═════════════════════════════════════════════ */
type Sort = "recent" | "stars" | "name";
const SORTS = ["recent", "stars", "name"] as const satisfies readonly Sort[];

/** A row is either a live repo, one of the hand-written entries, or both. */
type Entry = {
  key: string;
  title: string;
  desc: string;
  link: string;
  language: string | null;
  stars: number;
  pushedAt: string | null;
  featured: boolean;
  isFork: boolean;
  archived: boolean;
  stack: string | null;
  done: boolean | null;
  live: string | null;
};

const repoSlug = (url: string) => url.replace(/\/+$/, "").split("/").pop()!.toLowerCase();

/** Curated notes win over GitHub's one-liners; everything else comes live.

    The star gate is for the long tail only. A hand-picked project is already
    published by being in PROJECTS — gating it on stars as well is what kept
    Sentra and Verityne, two of the headline projects, off the list. */
function buildEntries(repos: Repo[] | null): Entry[] {
  const curated = new Map(PROJECTS.map(p => [repoSlug(p.link), p]));
  const out: Entry[] = [];
  const seen = new Set<string>();

  for (const r of repos ?? []) {
    const slug = r.name.toLowerCase();
    const c = curated.get(slug);
    /* forks are noise unless they were hand-picked */
    if (r.isFork && !c) continue;
    /* starring your own repo on GitHub is what publishes the rest */
    if (!c && r.stars < CONFIG.minStars) continue;
    seen.add(slug);
    out.push({
      key: slug,
      title: c?.title ?? r.name,
      desc: c?.desc ?? r.description ?? "No description yet.",
      link: r.url,
      language: r.language,
      stars: r.stars,
      pushedAt: r.pushedAt,
      featured: !!c,
      isFork: r.isFork,
      archived: r.archived,
      stack: c?.stack ?? null,
      done: c?.done ?? null,
      live: c?.live ?? r.homepage,
    });
  }

  /* Whatever the live list didn't cover still goes in: all of it when GitHub
     is unreachable, and otherwise the curated repos that live under someone
     else's account — stealthX is in the Turbin3 org. */
  for (const p of PROJECTS) {
    const slug = repoSlug(p.link);
    if (seen.has(slug)) continue;
    out.push({
      key: slug, title: p.title, desc: p.desc, link: p.link,
      language: null, stars: 0, pushedAt: null, featured: true,
      isFork: false, archived: false, stack: p.stack, done: p.done, live: p.live ?? null,
    });
  }
  return out;
}

function ProjectsApp() {
  const { data: repos, loading, failed } = useRepos();
  const [sel, setSel] = useState(0);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<Sort>("recent");

  const all = useMemo(() => buildEntries(repos), [repos]);

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const filtered = all.filter(e => {
      if (!needle) return true;
      return (
        e.title.toLowerCase().includes(needle) ||
        e.desc.toLowerCase().includes(needle) ||
        (e.language ?? "").toLowerCase().includes(needle)
      );
    });
    const sorted = filtered.slice();
    if (sort === "stars") sorted.sort((a, b) => b.stars - a.stars || a.title.localeCompare(b.title));
    else if (sort === "name") sorted.sort((a, b) => a.title.localeCompare(b.title));
    else sorted.sort((a, b) => (b.pushedAt ?? "").localeCompare(a.pushedAt ?? ""));
    /* featured float to the top so the good work leads — in the order they are
       written down, on the default sort, since that order is the pitch */
    const rank = new Map(PROJECTS.map((p, i) => [repoSlug(p.link), i]));
    return sorted.sort((a, b) => {
      if (a.featured !== b.featured) return Number(b.featured) - Number(a.featured);
      if (sort === "recent" && a.featured) return rank.get(a.key)! - rank.get(b.key)!;
      return 0;
    });
  }, [all, q, sort]);

  const p = list[Math.min(sel, list.length - 1)];

  return (
    <div className="app">
      <AppHead
        title="Projects"
        sub={loading && !all.length
          ? "loading from github…"
          : `${list.length} ${list.length === 1 ? "repository" : "repositories"}${failed ? " · offline copy" : " · live from github"}`}
      />

      <div className="proj-tools">
        <label className="search">
          <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden>
            <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.5" />
            <path d="M10.8 10.8L14 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <input
            value={q}
            onChange={e => { setQ(e.target.value); setSel(0); }}
            placeholder="Search projects, languages…"
            aria-label="Search projects"
          />
        </label>
        <Seg<Sort> className="seg-sm" label="Sort projects" options={SORTS} value={sort} onChange={setSort} />
      </div>

      <div className="finder">
        <div className="finder-list stagger" role="listbox" aria-label="Projects">
          {list.map((it, i) => (
            <button
              key={it.key}
              role="option"
              aria-selected={i === sel}
              style={nth(i)}
              className={`repo-row ${i === sel ? "is-sel" : ""}`}
              onClick={() => setSel(i)}
              onDoubleClick={() => window.open(it.link, "_blank", "noreferrer")}>
              <span className="repo-main">
                <span className="repo-name">
                  {it.title}
                  {it.featured && <span className="repo-star" title="Featured">★</span>}
                  {/* a hand-picked project is claimed as the work — a team repo
                      forked to this account is still that work */}
                  {it.isFork && !it.featured && <span className="repo-tag">fork</span>}
                  {it.archived && <span className="repo-tag">archived</span>}
                </span>
                <span className="repo-desc">{it.desc}</span>
              </span>
              <span className="repo-meta">
                {it.language && (
                  <span className="repo-lang">
                    <i style={{ background: LANG_COLOR[it.language] ?? "#8a8a93" }} />
                    {it.language}
                  </span>
                )}
                {it.stars > 0 && <span className="repo-stars">★ {it.stars}</span>}
                {it.pushedAt && <span className="repo-time">{timeAgo(it.pushedAt)}</span>}
              </span>
            </button>
          ))}
          {!list.length && (
            <p className="repo-empty">{loading ? "Loading…" : "Nothing matches that search."}</p>
          )}
        </div>

        {p && (
          /* keyed on the project so a new selection plays in rather than
             swapping its text under a still frame */
          <aside className="finder-detail swap-in" key={p.key}>
            <p className="kicker">{p.featured ? "Featured project" : "Repository"}</p>
            <h3>{p.title}</h3>
            <p className="doc-p">{p.desc}</p>
            <dl className="meta">
              {p.stack     && <div><dt>Stack</dt><dd>{p.stack}</dd></div>}
              {p.language  && <div><dt>Lang</dt><dd>{p.language}</dd></div>}
              {p.stars > 0 && <div><dt>Stars</dt><dd>{p.stars}</dd></div>}
              {p.pushedAt  && <div><dt>Updated</dt><dd>{timeAgo(p.pushedAt)}</dd></div>}
              {p.done !== null && <div><dt>Status</dt><dd>{p.done ? "Shipped" : "In progress"}</dd></div>}
            </dl>
            <div className="detail-acts">
              <a className="btn" href={p.link} target="_blank" rel="noreferrer">
                Open on GitHub
                <svg width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden>
                  <path d="M2 10L10 2M10 2H3.5M10 2V8.5" stroke="currentColor" strokeWidth="1.3" />
                </svg>
              </a>
              {p.live && (
                <a className="btn btn-ghost" href={p.live} target="_blank" rel="noreferrer">Live demo</a>
              )}
            </div>
            <p className="hint">Double-click a row to open it directly.</p>
          </aside>
        )}
      </div>
    </div>
  );
}

/* ═════════════════════════════════════════════
   BACKGROUND — a record of roles
═════════════════════════════════════════════ */
/* The rail draws itself down the page and each stop lands as the line reaches
   it — the delays in .tl are tuned so the node and its card arrive together. */
function BackgroundApp() {
  const now = EXP.filter(e => e.current).length;
  return (
    <div className="app">
      <AppHead title="Background" sub={`${EXP.length} roles & education · ${now} current`} />
      <div className="doc tl-wrap">
        <ol className="tl">
          {EXP.map((e, i) => {
            const body = (
              <>
                <span className="tl-period">{e.period}</span>
                <span className="tl-org">{e.org}</span>
                <span className="tl-role">{e.role}</span>
                <span className="tl-desc">{e.desc}</span>
                {e.link && (
                  <svg className="tl-go" width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden>
                    <path d="M2 10L10 2M10 2H3.5M10 2V8.5" stroke="currentColor" strokeWidth="1.3" />
                  </svg>
                )}
              </>
            );
            return (
              <li className={`tl-item ${e.current ? "is-now" : ""}`} key={`${e.org}-${e.role}`} style={nth(i)}>
                <span className="tl-node" aria-hidden />
                {e.link
                  ? <a className="tl-card" href={e.link} target="_blank" rel="noreferrer">{body}</a>
                  : <div className="tl-card">{body}</div>}
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

/* ═════════════════════════════════════════════
   STACK
═════════════════════════════════════════════ */
function StackApp() {
  const total = Object.values(SKILLS).flat().length;
  /* one running count across the groups, so the cascade reads as a single
     sweep down the folder rather than restarting at every heading */
  let k = 0;
  return (
    <div className="app">
      <AppHead title="Tech Stack" sub={`${total} tools across ${Object.keys(SKILLS).length} areas`} />
      <div className="doc" style={{ overflow: "auto" }}>
        {Object.entries(SKILLS).map(([cat, items]) => (
          <section className="stack-group" key={cat}>
            <p className="kicker">{cat}</p>
            <div className="tool-grid stagger stagger-pop">
              {items.map(name => {
                const tool = findTool(name);
                return (
                  <div className="tool" key={name} style={nth(k++)}>
                    <span className="tool-art">
                      {tool
                        ? <ToolIcon tool={tool} size={46} />
                        : <span className="tool-fallback">{name.slice(0, 2)}</span>}
                    </span>
                    <span className="tool-name">{name}</span>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

/* ═════════════════════════════════════════════
   CONTACT — a wall of brand tiles
═════════════════════════════════════════════ */
function ContactApp() {
  const live = SOCIALS.filter(s => s.href);
  const email = live.find(s => s.id === "email");
  const rest = live.filter(s => s.id !== "email");
  const [copied, setCopied] = useState(false);

  /* the "Copied" flash undoes itself */
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(t);
  }, [copied]);

  const copy = async (text: string) => {
    try { await navigator.clipboard.writeText(text); setCopied(true); } catch { /* clipboard blocked */ }
  };

  return (
    <div className="app">
      <AppHead title="Contact" sub={`${live.length} ways to reach me`} />

      <div className="contact stagger">
        <p className="contact-lede" style={nth(0)}>
          Building something in Web3 — or want a second pair of eyes on a contract?
          Say hello. I read everything.
        </p>

        {email && (
          <div className="mail-card" style={{ ["--tint" as string]: tintOf(email.id), ...nth(1) }}>
            <span className="mail-art"><SocialMark id={email.id} size={52} /></span>
            <span className="mail-body">
              <span className="kicker">{email.note}</span>
              <a className="mail-addr" href={email.href}>{email.handle}</a>
            </span>
            <span className="mail-acts">
              <a className="btn" href={email.href}>Write</a>
              <button className="btn btn-ghost" onClick={() => copy(email.handle)}>
                {copied ? "Copied" : "Copy"}
              </button>
            </span>
          </div>
        )}

        <div className="social-grid stagger" style={nth(2)}>
          {rest.map((s, i) => (
            <a className="social-card" key={s.id} href={s.href}
              target="_blank" rel="noreferrer"
              style={{ ["--tint" as string]: tintOf(s.id), ...nth(i + 2) }}>
              <span className="social-art"><SocialMark id={s.id} size={46} /></span>
              <span className="social-text">
                <strong>{s.label}</strong>
                <span className="social-handle">{s.handle}</span>
                <span className="social-note">{s.note}</span>
              </span>
              <svg className="social-go" width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden>
                <path d="M2 10L10 2M10 2H3.5M10 2V8.5" stroke="currentColor" strokeWidth="1.3" />
              </svg>
            </a>
          ))}
        </div>

        <p className="hint contact-foot" style={nth(rest.length + 2)}>
          <i className="dot-live" /> {ME.status} · based in {ME.location} · replies within a day
        </p>
      </div>
    </div>
  );
}

/* ═════════════════════════════════════════════
   PHOTOS — the library, then one picture at a time
═════════════════════════════════════════════ */
type Zoom = "s" | "m" | "l";

const ZOOMS = ["s", "m", "l"] as const satisfies readonly Zoom[];

function PhotoApp() {
  const [zoom, setZoom] = useState<Zoom>("m");
  /* null = the grid; a number = that picture, full size */
  const [open, setOpen] = useState<number | null>(null);
  /* the thumbnail that was clicked, so the picture can grow out of it */
  const from = useRef<Rect | undefined>();
  const big = useRef<HTMLImageElement>(null);

  const show = (i: number, el: HTMLElement) => {
    from.current = rectOf(el.querySelector("img"));
    setOpen(i);
  };

  /* Only the first picture zooms out of its thumbnail; paging with the arrows
     just swaps, since the thumbnail it would grow from is behind the viewer. */
  useEffect(() => {
    if (open === null || !from.current) return;
    const img = big.current;
    const r = from.current;
    from.current = undefined;
    if (!img) return;
    if (img.complete) zoomFrom(img, r);
    else img.addEventListener("load", () => zoomFrom(img, r), { once: true });
  }, [open]);

  const count = SHOTS.length;
  const step = (d: number) => setOpen(i => (i === null ? i : (i + d + count) % count));

  /* arrows walk the album, escape comes back to the grid */
  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape")     { e.stopPropagation(); setOpen(null); }
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft")  step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, count]);

  const shot = open === null ? null : SHOTS[open];

  return (
    <div className="app photos">
      <header className="app-head photos-head">
        <div>
          <h2>Photos</h2>
          <p>{count} {count === 1 ? "picture" : "pictures"} · {ME.location}</p>
        </div>
        <Seg<Zoom> className="seg-sm photos-zoom" label="Thumbnail size" options={ZOOMS} value={zoom}
          onChange={setZoom} render={z => z.toUpperCase()} />
      </header>

      <div className={`shot-grid stagger stagger-pop zoom-${zoom}`}>
        {SHOTS.map((s, i) => (
          <button className="shot" key={s.key} onClick={e => show(i, e.currentTarget)}
            style={nth(i)} aria-label={`Open ${s.caption}`}>
            <img src={s.src} alt={s.caption} loading="lazy" />
            <span className="shot-cap">{s.caption}</span>
          </button>
        ))}
      </div>

      {shot && (
        <div className="viewer" onClick={() => setOpen(null)}>
          <img className="viewer-img" ref={big} key={shot.key} src={shot.src} alt={shot.caption}
            onClick={e => e.stopPropagation()} />

          {count > 1 && (
            <>
              <button className="viewer-nav prev" aria-label="Previous"
                onClick={e => { e.stopPropagation(); step(-1); }}>‹</button>
              <button className="viewer-nav next" aria-label="Next"
                onClick={e => { e.stopPropagation(); step(1); }}>›</button>
            </>
          )}

          <div className="viewer-bar" onClick={e => e.stopPropagation()}>
            <span className="viewer-cap">{shot.caption}</span>
            <span className="viewer-count">{open! + 1} / {count}</span>
            <button className="viewer-close" onClick={() => setOpen(null)} aria-label="Back to library">✕</button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ═════════════════════════════════════════════
   WRITING — the Medium shelf

   The list is the hand-written WRITING set with
   the live feed laid over it, so a new post shows
   up here on its own once Medium has it — and an
   rss2json outage costs the newest few, never the
   shelf. See mergePosts in live.ts.
═════════════════════════════════════════════ */
function WritingApp() {
  const feed = useMedium();
  const posts = useMemo(() => mergePosts(feed.data), [feed.data]);

  /* every distinct tag across the shelf, most-used first */
  const tags = useMemo(() => {
    const n = new Map<string, number>();
    for (const p of posts) for (const t of p.tags) n.set(t, (n.get(t) ?? 0) + 1);
    return [...n.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([t]) => t);
  }, [posts]);

  const [tag, setTag] = useState<string | null>(null);
  const list = tag ? posts.filter(p => p.tags.includes(tag)) : posts;

  /* Only the count is live-dependent, so the subtitle says where the list came
     from rather than claiming a number it may be about to revise. */
  const sub = feed.loading && !posts.length
    ? "loading from medium…"
    : `${posts.length} ${posts.length === 1 ? "piece" : "pieces"}${
        feed.failed ? " · offline copy" : CONFIG.medium ? " · live from medium" : ""}`;

  return (
    <div className="app">
      <AppHead title="Writing" sub={sub} />

      {tags.length > 1 && (
        <div className="write-tags" role="group" aria-label="Filter by tag">
          <button className={`chip-toggle ${tag === null ? "on" : ""}`} onClick={() => setTag(null)}>
            All
          </button>
          {tags.map(t => (
            <button key={t} className={`chip-toggle ${tag === t ? "on" : ""}`}
              onClick={() => setTag(v => (v === t ? null : t))}>
              {t}
            </button>
          ))}
        </div>
      )}

      <div className="write-list stagger">
        {list.map((p, i) => (
          <a className="write-row" key={p.link} href={p.link} target="_blank" rel="noreferrer" style={nth(i)}>
            <span className="write-meta">
              <span className="write-date">{longDate(p.date)}</span>
              <span className="write-read">{p.read} min read</span>
            </span>
            <span className="write-main">
              <strong className="write-title">{p.title}</strong>
              <span className="write-deck">{p.deck}</span>
              {p.tags.length > 0 && (
                <span className="write-tagline">
                  {p.tags.slice(0, 4).map(t => <span className="write-tag" key={t}>{t}</span>)}
                </span>
              )}
            </span>
            <svg className="write-go" width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden>
              <path d="M2 10L10 2M10 2H3.5M10 2V8.5" stroke="currentColor" strokeWidth="1.3" />
            </svg>
          </a>
        ))}

        {!list.length && (
          <p className="repo-empty">
            {feed.loading ? "Loading…" : "Nothing filed under that tag yet."}
          </p>
        )}
      </div>

      {CONFIG.medium && (
        <p className="hint write-foot">
          <a href={`https://medium.com/@${CONFIG.medium}`} target="_blank" rel="noreferrer">
            Everything on Medium →
          </a>
        </p>
      )}
    </div>
  );
}

/* "13 August 2026" — the date on a piece of writing is worth reading in full,
   unlike the relative stamps on the repo rows. */
function longDate(iso: string) {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" });
}

/* ═════════════════════════════════════════════
   RÉSUMÉ — the actual PDF, in a window
═════════════════════════════════════════════ */
function ResumeApp() {
  const src = CONFIG.resume;
  const file = `${ME.name.replace(/\s+/g, "-")}-Resume.pdf`;

  /* Preview's arrangement: the sheet floats on a neutral stage with a shadow
     under it, and the controls hover over the page rather than sitting in a
     bar above it. The window's own title already says "Resume", so the name
     line that used to head this app was saying it twice. */
  return (
    <div className="pdf">
      <div className="pdf-stage">
        <div className="pdf-page">
          {/* `toolbar=0` drops the viewer's own grey chrome, which is the one
              thing standing between this and looking like a document; FitH
              matches the page width to the sheet so the margins are ours. */}
          <object
            className="pdf-frame"
            data={`${src}#toolbar=0&navpanes=0&statusbar=0&view=FitH`}
            type="application/pdf">
            {/* Some mobile browsers refuse to inline a PDF at all — the
                controls below stay reachable either way, so a blank frame is
                never a dead end. */}
            <div className="pdf-fallback">
              <p>Your browser won't display the PDF inline.</p>
              <a className="btn" href={src} download={file}>Download the resume</a>
            </div>
          </object>
        </div>
      </div>

      <div className="pdf-acts">
        <a className="btn btn-ghost" href={src} target="_blank" rel="noreferrer">Open in tab</a>
        <a className="btn" href={src} download={file}>Download</a>
      </div>
    </div>
  );
}

/* ═════════════════════════════════════════════
   TERMINAL — a real little shell
═════════════════════════════════════════════ */
type Line = { kind: "in" | "out" | "err"; text: string };

/* Spelled out rather than built as `term-${kind}`: Tailwind keeps a rule in
   index.css only if it can find the class written in the source, so the built
   name lost its colour and errors printed in the same grey as everything else. */
const LINE_CLASS: Record<Line["kind"], string> = { in: "term-in", out: "term-out", err: "term-err" };

const BANNER: Line[] = [
  { kind: "out", text: `${ME.name} — abhist.dev shell` },
  { kind: "out", text: `Type "help" for the command list.` },
];

const FILES = [
  "about.txt", "projects/", "background/", "skills.txt", "contact.txt", "photos/",
  ...(hasApp("writing") ? ["writing/"] : []),
  ...(CONFIG.resume ? ["resume.pdf"] : []),
];

/* The shell reads the written-down shelf rather than the merged one: it has no
   hook to pull the feed from, and a command that silently returned less than
   the Writing window would be worse than one that is plainly the offline copy. */
const writingLines = () => WRITING.map(p => ({
  kind: "out" as const,
  text: `${p.date}  ${p.title}`,
}));

function runCommand(raw: string, open: (id: AppId) => void): Line[] | "clear" {
  const [cmd, ...args] = raw.trim().split(/\s+/);
  const arg = args.join(" ");

  switch (cmd) {
    case "":
      return [];

    case "help":
      return [
        { kind: "out", text: "help          this list" },
        { kind: "out", text: "whoami        who is this" },
        { kind: "out", text: "ls            list files" },
        { kind: "out", text: "cat <file>    read a file" },
        { kind: "out", text: "projects      list the repos" },
        { kind: "out", text: "background    roles and education" },
        ...(hasApp("writing") ? [{ kind: "out" as const, text: "writing       things I've written" }] : []),
        { kind: "out", text: "skills        the stack" },
        { kind: "out", text: "contact       how to reach me" },
        ...(CONFIG.resume ? [{ kind: "out" as const, text: "resume        open the resume" }] : []),
        { kind: "out", text: "open <app>    open an app window" },
        { kind: "out", text: "neofetch      system info" },
        { kind: "out", text: "clear         clear the screen" },
      ];

    case "whoami":
      return [
        { kind: "out", text: `${ME.name} — ${ME.role}` },
        { kind: "out", text: `${ME.location} · ${ME.status}` },
      ];

    case "ls":
      return [{ kind: "out", text: FILES.join("   ") }];

    case "cat": {
      if (!arg) return [{ kind: "err", text: "cat: missing file operand" }];
      const f = arg.replace(/\/$/, "");
      if (f === "about.txt")   return ABOUT.map(t => ({ kind: "out" as const, text: t }));
      if (f === "skills.txt")  return Object.entries(SKILLS).map(([c, i]) => ({ kind: "out" as const, text: `${c.padEnd(12)} ${i.join(", ")}` }));
      if (f === "contact.txt") return SOCIALS.map(s => ({ kind: "out" as const, text: `${s.label.padEnd(10)} ${s.handle}` }));
      if (f === "projects")    return PROJECTS.map(p => ({ kind: "out" as const, text: `${p.n}  ${p.title}` }));
      if (f === "background")  return EXP.map(e => ({ kind: "out" as const, text: `${e.period.padEnd(11)} ${e.org} — ${e.role}` }));
      if (f === "photos")      return SHOTS.map((s, i) => ({ kind: "out" as const, text: `${String(i + 1).padStart(2, "0")}  ${s.caption}` }));
      if (f === "writing" && hasApp("writing")) return writingLines();
      if (f === "resume.pdf" && CONFIG.resume) return [{ kind: "out", text: `%PDF — binary. try "resume" to open it.` }];
      return [{ kind: "err", text: `cat: ${arg}: No such file or directory` }];
    }

    case "projects":
      return PROJECTS.map(p => ({
        kind: "out" as const,
        text: `${p.n}  ${p.title.padEnd(24)} ${p.done ? "shipped" : "wip    "}  ${p.link}`,
      }));

    case "background":
      return EXP.map(e => ({ kind: "out" as const, text: `${e.period.padEnd(11)} ${e.org} — ${e.role}` }));

    case "writing":
      if (!hasApp("writing")) return [{ kind: "err", text: "writing: nothing published yet" }];
      /* each piece over two lines, title then link, so a long URL never pushes
         the title off the edge of a narrow terminal */
      return WRITING.flatMap(p => [
        { kind: "out" as const, text: `${p.date}  ${p.title}  (${p.read} min)` },
        { kind: "out" as const, text: `            ${p.link}` },
      ]);

    case "skills":
      return Object.entries(SKILLS).map(([c, i]) => ({ kind: "out" as const, text: `${c.padEnd(12)} ${i.join(", ")}` }));

    case "contact":
      return SOCIALS.map(s => ({ kind: "out" as const, text: `${s.label.padEnd(10)} ${s.href}` }));

    case "resume":
      if (!CONFIG.resume) return [{ kind: "err", text: "resume: no resume configured" }];
      open("resume");
      return [{ kind: "out", text: "opening resume.pdf…" }];

    case "open": {
      const valid = (["about", "projects", "background", "stack", "contact", "terminal", "photo", "merge", "resume", "writing"] as AppId[])
        .filter(hasApp);
      const target = arg as AppId;
      if (valid.includes(target)) { open(target); return [{ kind: "out", text: `opening ${target}…` }]; }
      return [{ kind: "err", text: `open: unknown app "${arg}". try: ${valid.join(", ")}` }];
    }

    case "neofetch":
      return [
        { kind: "out", text: `user@abhist.dev` },
        { kind: "out", text: `───────────────` },
        { kind: "out", text: `OS       AbhistOS 1.0` },
        { kind: "out", text: `Host     ${ME.location}` },
        { kind: "out", text: `Shell    web3-sh` },
        { kind: "out", text: `Uptime   ${STATS[0][0]} in Web3` },
        { kind: "out", text: `Repos    ${PROJECTS.length}` },
        { kind: "out", text: `Stack    ${Object.values(SKILLS).flat().length} tools` },
      ];

    case "sudo":
      return [{ kind: "err", text: "nice try." }];

    case "clear":
      return "clear";

    default:
      return [{ kind: "err", text: `command not found: ${cmd} — try "help"` }];
  }
}

function TerminalApp({ open }: { open: (id: AppId) => void }) {
  const [lines, setLines] = useState<Line[]>(BANNER);
  const [value, setValue] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [hIdx, setHIdx] = useState(-1);
  const bodyRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [lines]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = value;
    const result = runCommand(raw, open);
    setHistory(h => [raw, ...h].slice(0, 50));
    setHIdx(-1);
    setValue("");
    if (result === "clear") { setLines([]); return; }
    setLines(l => [...l, { kind: "in", text: raw }, ...result]);
  };

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      const next = Math.min(hIdx + 1, history.length - 1);
      if (next >= 0) { setHIdx(next); setValue(history[next]); }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = hIdx - 1;
      setHIdx(next);
      setValue(next >= 0 ? history[next] : "");
    }
  };

  return (
    <div className="term" onClick={() => inputRef.current?.focus()}>
      <div className="term-body" ref={bodyRef}>
        {lines.map((l, i) => (
          <p key={i} className={`term-line ${LINE_CLASS[l.kind]}`}>
            {l.kind === "in" && <span className="term-prompt">$&nbsp;</span>}
            {l.text}
          </p>
        ))}
        <form className="term-input" onSubmit={submit}>
          <span className="term-prompt">$&nbsp;</span>
          <input
            ref={inputRef}
            value={value}
            onChange={e => setValue(e.target.value)}
            onKeyDown={onKey}
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="off"
            aria-label="Terminal input"
          />
        </form>
      </div>
    </div>
  );
}

/* the game only loads when someone actually opens it */
const MergeApp = lazy(() => import("./games/MergeApp"));

/* ═════════════════════════════════════════════
   REGISTRY
═════════════════════════════════════════════ */
export function AppBody({ id, open }: { id: AppId; open: (a: AppId) => void }) {
  switch (id) {
    case "merge": return (
      <Suspense fallback={<div className="doc"><p className="muted">Loading…</p></div>}>
        <MergeApp />
      </Suspense>
    );
    case "about":      return <AboutApp />;
    case "writing":    return <WritingApp />;
    case "projects":   return <ProjectsApp />;
    case "background": return <BackgroundApp />;
    case "stack":      return <StackApp />;
    case "contact":    return <ContactApp />;
    case "photo":      return <PhotoApp />;
    case "resume":     return <ResumeApp />;
    case "terminal":   return <TerminalApp open={open} />;
    default:           return null;
  }
}
