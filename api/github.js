// Backup for /github when a visitor's network has used up GitHub's free lookups. Needs GH_TOKEN (a token with no permissions) in Vercel.
export default async function handler(req, res) {
  const u = String(req.query.u || "");
  if (!/^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(u)) return res.status(400).json({ error: "username" });
  if (!process.env.GH_TOKEN) return res.status(503).json({ error: "off" });
  const since = new Date(Date.now() - 365 * 864e5).toISOString().slice(0, 10);
  const get = async (p) => {
    const r = await fetch("https://api.github.com/" + p, { headers: { accept: "application/vnd.github+json", authorization: `Bearer ${process.env.GH_TOKEN}`, "user-agent": "abhistcodes-report-card" } });
    if (!r.ok) throw Object.assign(new Error("github"), { status: r.status });
    return r.json();
  };
  try {
    const [user, repos, prs, commits] = await Promise.all([
      get(`users/${u}`), get(`users/${u}/repos?per_page=100&sort=pushed&type=owner`),
      get(`search/issues?q=author:${u}+type:pr+is:merged+-user:${u}&per_page=1`), get(`search/commits?q=author:${u}+author-date:%3E=${since}&per_page=1`),
    ]);
    res.setHeader("Cache-Control", "s-maxage=21600, stale-while-revalidate=86400");
    res.json({
      user: { login: user.login, name: user.name, avatar_url: user.avatar_url, created_at: user.created_at, type: user.type },
      repos: repos.map((r) => ({ fork: r.fork, description: r.description ? 1 : 0, created_at: r.created_at, pushed_at: r.pushed_at, stargazers_count: r.stargazers_count })),
      prs: prs.total_count, commits: commits.total_count,
    });
  } catch (e) { res.status(e.status === 404 ? 404 : 502).json({ error: "github" }); }
}
