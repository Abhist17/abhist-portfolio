import { useEffect, useRef, useState } from "react";
import { motion, useDragControls, useMotionValue, useSpring, useTransform, type Transition } from "framer-motion";
import { ME, SOCIALS, STATS, THEMES, PROJECTS, SKILLS } from "./data";
import { AppIcon, SocialIcon } from "./icons";
import { COVER } from "./gallery";
import { AppBody } from "./apps";
import { CONFIG } from "./config";

import { useCodeforces, useGitHub, useGitHubActivity, useWeather, weatherText } from "./live";
import { NowPlaying } from "./music";
import { CountUp, nth } from "./motion";
import {
  APPS, appMeta, fmtDate, fmtTime, hasApp, MIN_H, MIN_W, rectOf, useClock, useSystem,
  type AppId, type WinState,
} from "./system";

const EASE = [0.22, 1, 0.36, 1] as const;

/* ═════════════════════════════════════════════
   LOCK SCREEN
═════════════════════════════════════════════ */
export function LockScreen() {
  const { boot } = useSystem();
  const now = useClock();
  const [leaving, setLeaving] = useState(false);

  /* The fade is a CSS animation and the unmount is a timer, so the screen
     comes off the desk whether or not the animation ever reports back. */
  const unlock = () => {
    if (leaving) return;
    setLeaving(true);
    setTimeout(boot, 460);
  };

  return (
    <div
      className={`lock ${leaving ? "is-leaving" : ""}`}
      onClick={unlock}
      role="button"
      tabIndex={0}
      aria-label="Unlock"
      onKeyDown={e => { if (e.key === "Enter" || e.key === " ") unlock(); }}>

      <div className="lock-clock anim-drop">
        <p className="lock-date">{fmtDate(now)}</p>
        <p className="lock-time">{fmtTime(now)}</p>
      </div>

      <div className="lock-id anim-rise" style={{ animationDelay: "0.15s" }}>
        <img className="lock-avatar" src={ME.avatar} alt="" />
        <p className="lock-name">{ME.name}</p>
        <p className="lock-role">{ME.role}</p>
        <span className="lock-btn">
          <svg width="11" height="11" viewBox="0 0 16 16" fill="currentColor" aria-hidden>
            <path d="M4.5 7V5a3.5 3.5 0 1 1 7 0v2H12a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1zM6 5v2h4V5a2 2 0 1 0-4 0z" />
          </svg>
          Click to unlock
        </span>
      </div>

      <p className="lock-hint">Click anywhere to unlock</p>
    </div>
  );
}

/* ═════════════════════════════════════════════
   MENU BAR
═════════════════════════════════════════════ */
type MenuItem = { label: string; app?: AppId; href?: string; act?: "search" | "reset"; hint?: string };

const MENUS: { label: string; items: MenuItem[] }[] = [
  { label: "File", items: [
    { label: "Open Projects", app: "projects" },
    { label: "Open Terminal", app: "terminal" },
    { label: "Open Resume", app: "resume" },
    { label: "Reset Desktop", act: "reset" },
  ]},
  { label: "Go", items: [
    { label: "Search…", act: "search", hint: "⌘K" },
    { label: "About Me", app: "about" },
    { label: "Writing", app: "writing" },
    { label: "Background", app: "background" },
    { label: "Stack", app: "stack" },
    { label: "Contact", app: "contact" },
  ]},
  { label: "Help", items: [
    { label: "Try the Terminal", app: "terminal" },
    { label: "Email me", href: "mailto:abhistcodes17@gmail.com" },
  ]},
];

export function MenuBar() {
  const { open, setSpotlight, resetDesktop } = useSystem();
  const now = useClock();
  const [menu, setMenu] = useState<string | null>(null);

  return (
    <div className="bar anim-drop" onMouseLeave={() => setMenu(null)}>
      <div className="bar-left">
        <img className="bar-avatar" src={ME.avatar} alt="" />
        <strong className="bar-name">{ME.name}</strong>
        {MENUS.map(m => (
          <div className="bar-menu" key={m.label}>
            <button
              className={`bar-item ${menu === m.label ? "is-open" : ""}`}
              onClick={() => setMenu(v => (v === m.label ? null : m.label))}
              onMouseEnter={() => setMenu(v => (v ? m.label : v))}>
              {m.label}
            </button>
            {/* plain conditional, like the other overlays — an exit that never
                finished left the menu hanging open over the desk */}
            {menu === m.label && (
                <div className="dropdown">
                  {m.items.filter(it => !it.app || hasApp(it.app)).map(it => it.href ? (
                    <a key={it.label} href={it.href} target="_blank" rel="noreferrer" onClick={() => setMenu(null)}>{it.label}</a>
                  ) : (
                    <button
                      key={it.label}
                      onClick={() => {
                        if (it.app) open(it.app);
                        else if (it.act === "search") setSpotlight(true);
                        else if (it.act === "reset") resetDesktop();
                        setMenu(null);
                      }}>
                      {it.label}
                      {it.hint && <kbd className="menu-hint">{it.hint}</kbd>}
                    </button>
                  ))}
                </div>
              )}
          </div>
        ))}
      </div>

      <div className="bar-right">
        {/* a shortcut nobody is told about is a shortcut nobody uses */}
        <button className="bar-search" onClick={() => setSpotlight(true)} aria-label="Search">
          <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden>
            <circle cx="7" cy="7" r="4.6" stroke="currentColor" strokeWidth="1.6" />
            <path d="M10.6 10.6L14 14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          <kbd>⌘K</kbd>
        </button>
        {SOCIALS.filter(s => s.href && s.id !== "email").map(s => (
          <a key={s.id} href={s.href} target="_blank" rel="noreferrer" aria-label={s.label} className="bar-social">
            <SocialIcon name={s.id} size={14} />
          </a>
        ))}
        <span className="bar-clock">{fmtDate(now)}</span>
        <span className="bar-clock">{fmtTime(now)}</span>
      </div>
    </div>
  );
}

/* ═════════════════════════════════════════════
   DESKTOP ICONS
═════════════════════════════════════════════ */
export function DesktopIcons() {
  const { open } = useSystem();
  const [sel, setSel] = useState<AppId | null>(null);

  /* the window grows out of the artwork, not the whole label-and-padding box */
  const launch = (id: AppId, el: HTMLElement) => open(id, rectOf(el.querySelector(".icon-art")));

  return (
    <div className="icons" onClick={e => { if (e.target === e.currentTarget) setSel(null); }}>
      {APPS.filter(a => a.onDesktop).map((a, i) => (
        <button
          key={a.id}
          className={`icon anim-pop ${sel === a.id ? "is-sel" : ""}`}
          style={{ animationDelay: `${0.32 + i * 0.045}s` }}
          onClick={() => setSel(a.id)}
          onDoubleClick={e => launch(a.id, e.currentTarget)}
          /* a click selects, so the keyboard needs its own way to open */
          onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); launch(a.id, e.currentTarget); } }}
          aria-label={`${a.name} — double-click to open`}>
          <span className="icon-art"><AppIcon kind={a.kind} size={84} src={COVER} /></span>
          <span className="icon-label">{a.name}</span>
        </button>
      ))}
    </div>
  );
}

/* ═════════════════════════════════════════════
   INTRO BLOCK
═════════════════════════════════════════════ */
export function Intro() {
  const { open } = useSystem();
  return (
    <div className="intro anim-rise" style={{ animationDelay: "0.16s" }}>
      <img className="intro-avatar" src={ME.avatar} alt={ME.name} />
      <div className="intro-text">
        <p className="intro-kicker">{ME.role}</p>
        <p>{ME.bio}</p>
        <button className="intro-more" onClick={e => open("about", rectOf(e.currentTarget))}>
          More about me
          <svg width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden>
            <path d="M2 6h8M6.5 2.5L10 6l-3.5 3.5" stroke="currentColor" strokeWidth="1.3" />
          </svg>
        </button>
      </div>
    </div>
  );
}

/* ═════════════════════════════════════════════
   WIDGETS
═════════════════════════════════════════════ */
/* the platforms that can only be linked, not queried */
const CP_LINKS = [
  { label: "LeetCode", handle: CONFIG.leetcode, href: `https://leetcode.com/u/${CONFIG.leetcode}/` },
  { label: "CodeChef", handle: CONFIG.codechef, href: `https://www.codechef.com/users/${CONFIG.codechef}` },
].filter(l => !!l.handle);

export function Widgets() {
  const { theme, setTheme, open } = useSystem();
  const gh   = useGitHub();
  const act  = useGitHubActivity();
  const wx   = useWeather();
  const cf   = useCodeforces();

  return (
    <aside className="widgets">

      <div className="w-card w-theme">
        <p className="w-kicker">Choose a theme</p>
        <div className="w-swatches">
          {THEMES.map(t => (
            <button
              key={t.id}
              className={`swatch ${theme === t.id ? "is-on" : ""}`}
              style={{ background: t.swatch }}
              onClick={() => setTheme(t.id)}
              aria-label={t.name}
              aria-pressed={theme === t.id}
            />
          ))}
        </div>
      </div>

      {/* live weather — hidden entirely if the call fails */}
      {(wx.data || wx.loading) && (
        <div className="w-card w-weather">
          <p className="w-kicker">{CONFIG.place.name} <span className="w-avail"><span className="w-dot" />{ME.status}</span></p>
          {wx.data ? (
            <>
              <p className="w-temp">{wx.data.temp}°</p>
              <p className="w-sub">{weatherText(wx.data.code)} · {wx.data.wind} km/h</p>
            </>
          ) : <p className="w-sub">…</p>}
        </div>
      )}

      <NowPlaying />

      {/* live GitHub */}
      {(gh.data || gh.loading) && (
        <button className="w-card w-gh" onClick={e => open("projects", rectOf(e.currentTarget))}>
          <p className="w-kicker">GitHub · {CONFIG.github}</p>
          {gh.data ? (
            <>
              <div className="w-stats">
                <div><strong><CountUp value={gh.data.repos} /></strong><span>repos</span></div>
                <div><strong><CountUp value={gh.data.stars} /></strong><span>stars</span></div>
                <div><strong><CountUp value={PROJECTS.length} /></strong><span>featured</span></div>
              </div>
              {act.data && (
                <>
                  <div className="spark" aria-label="Recent public activity">
                    {act.data.map((n, i) => (
                      <span key={i} className="spark-b"
                        style={{ ...nth(i), opacity: n ? Math.min(1, 0.3 + n * 0.18) : 0.1 }} />
                    ))}
                  </div>
                  <p className="w-sub">last 21 days of public activity</p>
                </>
              )}
            </>
          ) : <p className="w-sub">loading…</p>}
        </button>
      )}

      {/* competitive programming — only once a handle is configured */}
      {cf.data && (
        <a className="w-card" href={`https://codeforces.com/profile/${CONFIG.codeforces}`} target="_blank" rel="noreferrer">
          <p className="w-kicker">Codeforces</p>
          <p className="w-big">{cf.data.rating ?? "—"}</p>
          <p className="w-sub">{cf.data.rank ?? "unrated"}{cf.data.maxRating ? ` · peak ${cf.data.maxRating}` : ""}</p>
        </a>
      )}

      {/* LeetCode and CodeChef have no CORS-open API, so these stay honest
          links rather than pretending to live numbers. */}
      {CP_LINKS.length > 0 && (
        <div className="w-card">
          <p className="w-kicker">Also solving on</p>
          <div className="w-links">
            {CP_LINKS.map(l => (
              <a key={l.label} href={l.href} target="_blank" rel="noreferrer">
                <span>{l.label}</span>
                <span className="w-handle">{l.handle}</span>
              </a>
            ))}
          </div>
        </div>
      )}

      <div className="w-card">
        <p className="w-kicker">By the numbers</p>
        <div className="w-stats">
          {STATS.map(([v, l], i) => (
            <div key={l}><strong><CountUp value={v} delay={700 + i * 90} /></strong><span>{l}</span></div>
          ))}
        </div>
      </div>
    </aside>
  );
}

/* ═════════════════════════════════════════════
   WINDOW
═════════════════════════════════════════════ */
/* `win` is passed in rather than looked up: a closing window is still being
   rendered after the close is asked for, and a lookup by id would race the
   manager dropping it. */
/* Which edges a handle drags. "e" widens, "s" heightens, "se" both.

   The class names are written out in full on purpose. index.css sits in a
   Tailwind layer, and Tailwind drops any rule there whose class it can't find
   spelled out in the source — `grip-${edge}` never spells one, so all three
   grips shipped with no size at all and windows could not be resized. */
const EDGES = ["e", "s", "se"] as const;
const GRIP_CLASS: Record<typeof EDGES[number], string> = { e: "grip-e", s: "grip-s", se: "grip-se" };

/* Handing a window an onUpdate keeps framer from offloading its opacity fade to
   the Web Animations API. That path finishes a frame before framer writes the
   end value, and for that one frame the window snaps back to full opacity — a
   minimised window flashed solid beside the dock on its way in. Driven from
   framer's own frame loop the fade lands exactly on its last value. */
const keepOnMainThread = () => {};

function Window({ win }: { win: WinState }) {
  const { close, focus, minimise, zoom, move, resize, topId, open } = useSystem();
  const id = win.id;
  const meta = appMeta(id);
  const controls = useDragControls();
  const ref = useRef<HTMLDivElement>(null);
  const active = topId === id;

  /* Resizing runs on the window rather than through React state per frame:
     the pointer moves far faster than a re-render, and committing only on
     release keeps the drag smooth on a slow machine. */
  const startResize = (edge: typeof EDGES[number]) => (e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    focus(id);

    const node = ref.current;
    if (!node) return;
    const x0 = e.clientX, y0 = e.clientY;
    const w0 = win.w, h0 = win.h;
    let w = w0, h = h0;

    const onMove = (ev: PointerEvent) => {
      if (edge !== "s") w = Math.max(MIN_W, w0 + (ev.clientX - x0));
      if (edge !== "e") h = Math.max(MIN_H, h0 + (ev.clientY - y0));
      node.style.width = `${w}px`;
      node.style.height = `${h}px`;
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      resize(id, w, h);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  /* A zoom is the one size change that should animate. Every other one — a
     drag on a grip — has already been painted onto the node by the time state
     hears of it, so tweening it would play the resize a second time. */
  const lastZoom = useRef(win.zoomed);
  const zoomFlip = lastZoom.current !== win.zoomed;
  useEffect(() => { lastZoom.current = win.zoomed; }, [win.zoomed]);

  /* Where a minimised window goes: into its own tile in the dock, the way the
     macOS scale effect does it. No tile (the app isn't docked) and it just
     drops back and fades where it stands. */
  const tile = win.minimised ? rectOf(document.querySelector(`[data-dock="${id}"] .dock-art`)) : undefined;

  /* centre a w×h box on a rect at the scale that makes it the rect's width */
  const onto = (r: { x: number; y: number; w: number; h: number }) => ({
    x: r.x + r.w / 2 - win.w / 2,
    y: r.y + r.h / 2 - win.h / 2,
    scale: Math.max(0.05, r.w / win.w),
  });

  /* A launched window grows out of the icon that launched it. One restored
     from the last visit has no launcher, so it settles in from just below. */
  const initial = win.origin
    ? { ...onto(win.origin), opacity: 0, width: win.w, height: win.h }
    : { x: win.x, y: win.y + 14, scale: 0.96, opacity: 0, width: win.w, height: win.h };

  const animate = {
    ...(tile ? onto(tile) : { x: win.x, y: win.y, scale: win.minimised ? 0.9 : 1 }),
    opacity: win.minimised ? 0 : 1,
    width: win.w, height: win.h,
    pointerEvents: (win.minimised ? "none" : "auto") as "none" | "auto",
  };

  const transition: Transition = {
    /* going into the dock is critically damped — an overshoot past a 46px
       target reads as a miss; coming out keeps a touch of spring */
    default: win.minimised
      ? { type: "spring", stiffness: 300, damping: 36, mass: 0.8 }
      : { type: "spring", stiffness: 380, damping: 30, mass: 0.75 },
    /* on the way in the window stays solid until it is nearly in the tile */
    opacity: win.minimised
      ? { duration: 0.42, ease: [0.7, 0, 0.9, 0.3] }
      : { duration: 0.2, ease: "easeOut" },
    width:  zoomFlip ? { type: "spring", stiffness: 340, damping: 34 } : { duration: 0 },
    height: zoomFlip ? { type: "spring", stiffness: 340, damping: 34 } : { duration: 0 },
  };

  return (
    <motion.div
      ref={ref}
      className={`win ${active ? "is-active" : ""} ${win.closing ? "is-closing" : ""}`}
      style={{ zIndex: 100 + win.z }}
      initial={initial}
      animate={animate}
      transition={transition}
      onUpdate={keepOnMainThread}
      drag
      dragControls={controls}
      dragListener={false}
      dragMomentum={false}
      dragElastic={0}
      onDragEnd={(_, info) => move(id, win.x + info.offset.x, win.y + info.offset.y)}
      onPointerDown={() => focus(id)}>

      <div
        className="win-bar"
        onPointerDown={e => { if (!win.zoomed) controls.start(e); }}
        onDoubleClick={() => zoom(id)}>
        <div className="lights">
          <button className="light red"    onClick={() => close(id)}    aria-label="Close" />
          <button className="light yellow" onClick={() => minimise(id)} aria-label="Minimise" />
          <button className="light green"  onClick={() => zoom(id)}     aria-label="Zoom" />
        </div>
        <span className="win-title">{meta.name}</span>
        <span className="win-spacer" />
      </div>

      <div className="win-body">
        <AppBody id={id} open={open} />
      </div>

      {/* a zoomed window is pinned to the viewport, so it has nothing to drag */}
      {!win.zoomed && EDGES.map(edge => (
        <span
          key={edge}
          className={`win-grip ${GRIP_CLASS[edge]}`}
          onPointerDown={startResize(edge)}
          aria-hidden
        />
      ))}
    </motion.div>
  );
}

export function Windows() {
  const { windows } = useSystem();
  /* No AnimatePresence: its exit never completed here, so closed windows were
     left on the desk at full opacity. The manager drops them itself. */
  return <>{windows.map(w => <Window key={w.id} win={w} />)}</>;
}

/* ═════════════════════════════════════════════
   DOCK
═════════════════════════════════════════════ */
/* macOS-style magnification: each tile scales by how close the pointer is,
   so neighbours swell too instead of one tile popping on hover. */
function DockTile({ app, mouseX, isOpen, onOpen }: {
  app: typeof APPS[number];
  mouseX: ReturnType<typeof useMotionValue<number | null>>;
  isOpen: boolean;
  onOpen: (from: HTMLElement | null) => void;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const art = useRef<HTMLSpanElement>(null);

  /* The launch bounce. It keys off the app *becoming* open rather than off the
     click, so a launch from the desktop, Spotlight or the terminal bounces the
     tile too. The ref starts at the current state, so a desk restored from the
     last visit doesn't bounce everything at once. */
  const [hop, setHop] = useState(0);
  const wasOpen = useRef(isOpen);
  useEffect(() => {
    if (isOpen && !wasOpen.current) setHop(h => h + 1);
    wasOpen.current = isOpen;
  }, [isOpen]);

  const distance = useTransform(mouseX, (x) => {
    if (x === null || !ref.current) return 9999;
    const b = ref.current.getBoundingClientRect();
    return Math.abs(x - (b.left + b.width / 2));
  });

  const spring = { stiffness: 340, damping: 26, mass: 0.5 };
  const scale = useSpring(useTransform(distance, [0, 60, 130], [1.58, 1.2, 1]), spring);
  const lift  = useSpring(useTransform(distance, [0, 60, 130], [-12, -5, 0]), spring);

  return (
    <button ref={ref} className="dock-item" data-dock={app.id} onClick={() => onOpen(art.current)} aria-label={app.name}>
      <motion.span ref={art} className="dock-art" style={{ scale, y: lift }}>
        {/* a new key restarts the bounce; the magnification above is a
            separate transform, so the two never fight over one property */}
        <span key={hop} className={hop ? "dock-hop" : "dock-still"}>
          <AppIcon kind={app.kind} size={46} src={COVER} />
        </span>
      </motion.span>
      <span className="dock-tip">{app.name}</span>
      <span className={`dock-dot ${isOpen ? "on" : ""}`} />
    </button>
  );
}

export function Dock() {
  const { open, windows } = useSystem();
  const mouseX = useMotionValue<number | null>(null);
  const dockApps = APPS.filter(a => a.inDock);

  return (
    <div className="dock-wrap dock-enter">
      <div
        className="dock"
        onPointerMove={e => mouseX.set(e.clientX)}
        onPointerLeave={() => mouseX.set(null)}>
        {dockApps.map(a => (
          <DockTile
            key={a.id}
            app={a}
            mouseX={mouseX}
            isOpen={windows.some(w => w.id === a.id && !w.closing)}
            onOpen={el => open(a.id, rectOf(el))}
          />
        ))}
      </div>
    </div>
  );
}
