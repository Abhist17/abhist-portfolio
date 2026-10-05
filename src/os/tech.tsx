/* ─────────────────────────────────────────────
   TECH STACK MARKS
   One mark per tool, shown inside the Tech Stack
   folder. The dock is for launching apps.
───────────────────────────────────────────── */

export type Tool = { id: string; name: string; art: JSX.Element };

const sq = (fill: string, r = 11) => (
  <rect x="2" y="2" width="44" height="44" rx={r} fill={fill} />
);

export const TOOLS: Tool[] = [
  {
    id: "solidity", name: "Solidity",
    art: (
      <>
        {sq("#1c1c1f")}
        <g transform="translate(24 24)" fill="#fff">
          <path d="M-7 -3.4L-3.4 -9.6h6.8L7 -3.4H0z" opacity=".55" />
          <path d="M-7 -3.4H0l3.4 6.2h-6.8z" opacity=".85" />
          <path d="M7 3.4L3.4 9.6h-6.8L-7 3.4H0z" opacity=".55" />
          <path d="M7 3.4H0l-3.4-6.2h6.8z" opacity=".85" />
        </g>
      </>
    ),
  },
  {
    id: "rust", name: "Rust",
    art: (
      <>
        {sq("#f3f0ea")}
        <g transform="translate(24 24)">
          <circle r="13" fill="none" stroke="#1c1c1f" strokeWidth="2.4" />
          {Array.from({ length: 12 }, (_, i) => (
            <rect key={i} x="-1.3" y="-17" width="2.6" height="4.4" rx="1.1" fill="#1c1c1f"
              transform={`rotate(${i * 30})`} />
          ))}
          <path d="M-5.4 6.4V-6.4h5.9a3.7 3.7 0 0 1 0 7.4h-5.9m4.6 0L2.6 6.4"
            fill="none" stroke="#1c1c1f" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </>
    ),
  },
  {
    id: "ethereum", name: "Ethereum",
    art: (
      <>
        {sq("#5b6ee0")}
        <g transform="translate(24 24)" fill="#fff">
          <path d="M0-14l8.4 14L0 5.2-8.4 0z" opacity=".9" />
          <path d="M0 7.6L8.4 2.4 0 14l-8.4-11.6z" opacity=".65" />
        </g>
      </>
    ),
  },
  {
    id: "solana", name: "Solana",
    art: (
      <>
        {sq("#131318")}
        <defs>
          <linearGradient id="sol-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#00ffa3" /><stop offset="1" stopColor="#a855f7" />
          </linearGradient>
        </defs>
        <g fill="url(#sol-g)">
          <path d="M15 16.5h20l-4.6 4.6h-20z" />
          <path d="M15 22.2h20l-4.6 4.6h-20z" transform="translate(0 0)" />
          <path d="M19.6 27.9h20L35 32.5H15z" />
        </g>
      </>
    ),
  },
  {
    id: "react", name: "React",
    art: (
      <>
        {sq("#15202b")}
        <g transform="translate(24 24)" stroke="#61dafb" strokeWidth="1.8" fill="none">
          <ellipse rx="14" ry="5.4" />
          <ellipse rx="14" ry="5.4" transform="rotate(60)" />
          <ellipse rx="14" ry="5.4" transform="rotate(120)" />
        </g>
        <circle cx="24" cy="24" r="2.9" fill="#61dafb" />
      </>
    ),
  },
  {
    id: "typescript", name: "TypeScript",
    art: (
      <>
        {sq("#3178c6")}
        <text x="24" y="32" textAnchor="middle" fill="#fff"
          style={{ font: "700 19px 'Inter Tight', system-ui, sans-serif", letterSpacing: "-0.02em" }}>TS</text>
      </>
    ),
  },
  {
    id: "node", name: "Node.js",
    art: (
      <>
        {sq("#1c2b1c")}
        <path d="M24 10l12 7v14l-12 7-12-7V17z" fill="#5fa04e" />
        <path d="M24 15.5v17c-3.4 0-5.6-1.9-5.6-5h3c0 1.4.8 2.1 2.6 2.1 1.6 0 2.4-.6 2.4-1.7 0-1.2-.7-1.6-3.1-2-3.2-.5-5-1.6-5-4.4 0-2.6 2.1-4.4 5.7-4.5z" fill="#fff" opacity=".92" />
        <path d="M24 15.5c3.6 0 5.6 1.6 5.8 4.4h-3c-.2-1.2-.9-1.8-2.8-1.8v-2.6z" fill="#fff" opacity=".92" />
      </>
    ),
  },
  {
    id: "python", name: "Python",
    art: (
      <>
        {sq("#1b2a3a")}
        <path d="M24 10c-4.6 0-6.4 1.9-6.4 4.6v3.2h6.6v1.4h-9c-2.8 0-5.2 1.7-5.2 6.2s2 6.4 4.8 6.4h2.6v-3.9c0-3 2.5-5.4 5.5-5.4h5.6c2.4 0 4.3-1.9 4.3-4.3v-3.6c0-2.7-2.2-4.6-6.4-4.6zm-3.6 3a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3z" fill="#4b8bbe" />
        <path d="M24 38c4.6 0 6.4-1.9 6.4-4.6v-3.2h-6.6v-1.4h9c2.8 0 5.2-1.7 5.2-6.2s-2-6.4-4.8-6.4h-2.6v3.9c0 3-2.5 5.4-5.5 5.4h-5.6c-2.4 0-4.3 1.9-4.3 4.3v3.6c0 2.7 2.2 4.6 6.4 4.6zm3.6-3a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z" fill="#ffd43b" />
      </>
    ),
  },
  {
    id: "redis", name: "Redis",
    art: (
      <>
        {sq("#2a1211")}
        <g fill="#dc382d">
          <ellipse cx="24" cy="31" rx="14" ry="5.2" />
          <ellipse cx="24" cy="25" rx="14" ry="5.2" opacity=".8" />
          <ellipse cx="24" cy="19" rx="14" ry="5.2" opacity=".62" />
        </g>
        <ellipse cx="24" cy="19" rx="8" ry="2.8" fill="#fff" opacity=".28" />
      </>
    ),
  },
  {
    id: "cpp", name: "C++",
    art: (
      <>
        {sq("#00599c")}
        <text x="21" y="31" textAnchor="middle" fill="#fff"
          style={{ font: "700 17px 'Inter Tight', system-ui, sans-serif" }}>C</text>
        <g stroke="#fff" strokeWidth="2.1" strokeLinecap="round">
          <path d="M29 22.5v5M26.5 25h5M36 22.5v5M33.5 25h5" />
        </g>
      </>
    ),
  },
  {
    id: "hardhat", name: "Hardhat",
    art: (
      <>
        {sq("#1a1a1f")}
        <g transform="translate(24 26)">
          <path d="M-13 6a13 13 0 0 1 26 0z" fill="#fff048" />
          <path d="M-6.5 -6a6.5 6.5 0 0 1 13 0v12h-13z" fill="#f0c000" />
          <rect x="-16" y="5.4" width="32" height="4.2" rx="2.1" fill="#fff048" />
        </g>
      </>
    ),
  },
  {
    id: "ethers", name: "Ethers.js",
    art: (
      <>
        {sq("#20232f")}
        <g transform="translate(24 24)" stroke="#8a9bf0" strokeWidth="1.7" fill="none">
          <ellipse rx="6" ry="13" />
          <ellipse rx="6" ry="13" transform="rotate(60)" />
          <ellipse rx="6" ry="13" transform="rotate(120)" />
        </g>
        <circle cx="24" cy="24" r="3.4" fill="#8a9bf0" />
      </>
    ),
  },
  {
    id: "web3", name: "Web3.js",
    art: (
      <>
        {sq("#f16822")}
        <text x="24" y="31" textAnchor="middle" fill="#fff"
          style={{ font: "700 16px 'Inter Tight', system-ui, sans-serif" }}>W3</text>
      </>
    ),
  },
  {
    id: "javascript", name: "JavaScript",
    art: (
      <>
        {sq("#f7df1e")}
        <text x="24" y="32" textAnchor="middle" fill="#1a1a1f"
          style={{ font: "700 18px 'Inter Tight', system-ui, sans-serif" }}>JS</text>
      </>
    ),
  },
  {
    id: "tailwind", name: "Tailwind",
    art: (
      <>
        {sq("#0f2330")}
        <g fill="#38bdf8">
          <path d="M24 17c-4 0-6.5 2-7.5 6 1.5-2 3.25-2.75 5.25-2.25 1.14.29 1.96 1.12 2.86 2.04C26.08 24.29 27.78 26 31.5 26c4 0 6.5-2 7.5-6-1.5 2-3.25 2.75-5.25 2.25-1.14-.29-1.96-1.12-2.86-2.04C29.42 18.71 27.72 17 24 17z" transform="translate(-7 0)" />
          <path d="M24 17c-4 0-6.5 2-7.5 6 1.5-2 3.25-2.75 5.25-2.25 1.14.29 1.96 1.12 2.86 2.04C26.08 24.29 27.78 26 31.5 26c4 0 6.5-2 7.5-6-1.5 2-3.25 2.75-5.25 2.25-1.14-.29-1.96-1.12-2.86-2.04C29.42 18.71 27.72 17 24 17z" transform="translate(-14 7)" />
        </g>
      </>
    ),
  },
  {
    id: "sql", name: "SQL",
    art: (
      <>
        {sq("#16212e")}
        <path d="M13 15v18a11 4 0 0 0 22 0V15z" fill="#3b82f6" />
        <path d="M13 21a11 4 0 0 0 22 0M13 27a11 4 0 0 0 22 0" stroke="#16212e" strokeWidth="1.4" fill="none" opacity=".6" />
        <ellipse cx="24" cy="15" rx="11" ry="4" fill="#93c5fd" />
      </>
    ),
  },
  {
    id: "anchor", name: "Anchor",
    art: (
      <>
        {sq("#0e1a2b")}
        <g fill="none" stroke="#e8edf5" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="24" cy="13.4" r="3.2" />
          <path d="M24 16.6V37M18 21.6h12" />
          <path d="M13 28.4a11 9 0 0 0 22 0" />
          <path d="M10.2 25.6L13 28.4l3.6-1.4M37.8 25.6L35 28.4l-3.6-1.4" />
        </g>
      </>
    ),
  },
  {
    id: "foundry", name: "Foundry",
    art: (
      <>
        {sq("#161412")}
        <path d="M11 16H31C35 16 38 17 39.5 19C36 20.2 33 20.8 31 21L28.5 24.5L31.5 30L33.5 33H12.5L14.5 30L17.5 24.5L13 21.5C11.6 20.6 11 19 11 17.5Z"
          fill="#e8913a" />
        <rect x="11" y="16" width="20" height="2.2" fill="#f6c27c" />
      </>
    ),
  },
  {
    id: "magicblock", name: "MagicBlock",
    art: (
      <>
        {sq("#1b1530")}
        <g transform="translate(22 26) scale(.95)">
          <path d="M0-12L10.4-6 0 0-10.4-6z" fill="#ede9fe" />
          <path d="M-10.4-6L0 0V12L-10.4 6z" fill="#a78bfa" />
          <path d="M10.4-6L0 0V12L10.4 6z" fill="#7c3aed" />
        </g>
        <path d="M35.5 8.5l1.2 2.8 2.8 1.2-2.8 1.2-1.2 2.8-1.2-2.8-2.8-1.2 2.8-1.2z" fill="#fde68a" />
      </>
    ),
  },
  {
    id: "litesvm", name: "LiteSVM",
    art: (
      <>
        {sq("#0d1f17")}
        <text x="24" y="20" textAnchor="middle" fill="#9cf5cf"
          style={{ font: "500 9px 'Inter Tight', system-ui, sans-serif", letterSpacing: ".08em" }}>lite</text>
        <text x="24" y="33" textAnchor="middle" fill="#14f195"
          style={{ font: "700 13.5px 'Inter Tight', system-ui, sans-serif", letterSpacing: "-0.01em" }}>SVM</text>
      </>
    ),
  },
  {
    id: "next", name: "Next.js",
    art: (
      <>
        {sq("#0a0a0a")}
        <circle cx="24" cy="24" r="13" fill="none" stroke="#fff" strokeWidth="1.6" />
        <path d="M19.4 30.6V17.4L30.4 32.4" stroke="#fff" strokeWidth="2.3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M28.6 17.4v8.4" stroke="#fff" strokeWidth="2.3" strokeLinecap="round" />
      </>
    ),
  },
  {
    id: "aws", name: "AWS",
    art: (
      <>
        {sq("#232f3e")}
        <text x="24" y="26" textAnchor="middle" fill="#fff"
          style={{ font: "700 15px 'Inter Tight', system-ui, sans-serif", letterSpacing: "-0.01em" }}>aws</text>
        <g stroke="#ff9900" strokeWidth="2.3" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12.5 30.5c6.6 4 16 4 22.6 0" />
          <path d="M31.4 29.4l3.7 1.1-1.2 3.6" />
        </g>
      </>
    ),
  },
  {
    id: "docker", name: "Docker",
    art: (
      <>
        {sq("#1d63ed")}
        <g fill="#fff">
          {[11, 16, 21, 26, 31].map(x => <rect key={`a${x}`} x={x} y="21.6" width="4.2" height="4.2" rx=".6" />)}
          {[16, 21, 26].map(x => <rect key={`b${x}`} x={x} y="16.6" width="4.2" height="4.2" rx=".6" />)}
          <rect x="26" y="11.6" width="4.2" height="4.2" rx=".6" />
          <path d="M8.5 27.2h30.2c.6-1.6 2-2.4 3.6-2.2-.2 1.3-1 2.2-2.2 2.6-1.6 6.2-8.2 9.8-16.4 9.8-7.6 0-13.2-3.6-15.2-10.2z" />
        </g>
      </>
    ),
  },
  {
    id: "kubernetes", name: "Kubernetes",
    art: (
      <>
        {sq("#326ce5")}
        <g transform="translate(24 24)" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" fill="none">
          <circle r="7.6" />
          {Array.from({ length: 7 }, (_, i) => (
            <path key={i} d="M0 -2.6V-12.6" transform={`rotate(${(i * 360) / 7})`} />
          ))}
        </g>
        <circle cx="24" cy="24" r="2.6" fill="#fff" />
      </>
    ),
  },
  {
    id: "git", name: "Git",
    art: (
      <>
        {sq("#f05133")}
        <g stroke="#fff" strokeWidth="2.6" strokeLinecap="round" fill="none">
          <path d="M18 15v19" />
          <path d="M18 28c0-5 4-7 11-7.4" />
        </g>
        <circle cx="18" cy="14" r="3.3" fill="#fff" />
        <circle cx="18" cy="34" r="3.3" fill="#fff" />
        <circle cx="30.6" cy="20.6" r="3.3" fill="#fff" />
      </>
    ),
  },
  {
    id: "linux", name: "Linux",
    art: (
      <>
        {sq("#ecebe6")}
        <ellipse cx="24" cy="27.5" rx="10" ry="11.5" fill="#18181b" />
        <ellipse cx="24" cy="15.5" rx="6.6" ry="7" fill="#18181b" />
        <ellipse cx="24" cy="29.5" rx="6.6" ry="8.4" fill="#fff" />
        <ellipse cx="21.6" cy="14.6" rx="1.6" ry="2" fill="#fff" />
        <ellipse cx="26.4" cy="14.6" rx="1.6" ry="2" fill="#fff" />
        <circle cx="21.9" cy="15" r=".8" fill="#18181b" />
        <circle cx="26.1" cy="15" r=".8" fill="#18181b" />
        <path d="M21 18.2q3-1.6 6 0-1.2 2.4-3 2.4t-3-2.4z" fill="#f5b400" />
        <ellipse cx="18.4" cy="38.6" rx="4.6" ry="2.2" fill="#f5b400" />
        <ellipse cx="29.6" cy="38.6" rx="4.6" ry="2.2" fill="#f5b400" />
      </>
    ),
  },
  {
    id: "pytorch", name: "PyTorch",
    art: (
      <>
        {sq("#1f1412")}
        <path d="M24 11.5l-6.6 6.6a9.4 9.4 0 1 0 13.3 0" fill="none" stroke="#ee4c2c" strokeWidth="3"
          strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="28.8" cy="15.2" r="1.8" fill="#ee4c2c" />
      </>
    ),
  },
];

/** Every skill maps to a mark, so the Tech Stack folder is all logos. */
export const TOOL_BY_NAME: Record<string, Tool> = Object.fromEntries(
  TOOLS.map(t => [t.name.toLowerCase(), t]),
);

export const findTool = (name: string) =>
  TOOL_BY_NAME[name.toLowerCase()] ?? null;

export function ToolIcon({ tool, size = 46 }: { tool: Tool; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden>
      {tool.art}
    </svg>
  );
}
