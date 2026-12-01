import type { Heading, Metadata } from 'app/blog/utils'
import { parseHighlights } from 'app/blog/utils'

/**
 * "At a glance" card at the top of a project post: a one-line summary, the role facts,
 * the key results (stat tiles or short points) and jump links to every section. On wide
 * screens the jump links are replaced by the left rail (PostToc), so CSS hides them there.
 */
export default function PostOverview({ meta, headings }: { meta: Metadata; headings: Heading[] }) {
  const facts = [
    ['Role', meta.role],
    ['When', meta.timeline],
    ['Team', meta.team],
  ].filter((f): f is [string, string] => Boolean(f[1]))
  const tools = meta.tools ? meta.tools.split(',').map((t) => t.trim()).filter(Boolean) : []
  const highlights = parseHighlights(meta.highlights)
  const stats = highlights.filter((h) => h.stat)
  const points = highlights.filter((h) => !h.stat)
  const sections = headings.filter((h) => h.depth === 2)

  return (
    <section className={`sp-ov sp-ov-${meta.category}`} id="at-a-glance" aria-label="At a glance">
      <p className="sp-ov-eyebrow">At a glance</p>
      <p className="sp-ov-tldr">{meta.tldr || meta.summary}</p>

      {facts.length > 0 && (
        <dl className="sp-ov-facts">
          {facts.map(([k, v]) => (
            <div key={k} className={k === 'Role' ? 'is-role' : undefined}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      )}

      {tools.length > 0 && (
        <ul className="sp-ov-tools" aria-label="Tools">
          {tools.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      )}

      {stats.length > 0 && (
        <ul className="sp-ov-stats">
          {stats.map((s) => (
            <li key={s.label}>
              <span className="sp-ov-stat">{s.stat}</span>
              <span className="sp-ov-stat-label">{s.label}</span>
            </li>
          ))}
        </ul>
      )}

      {points.length > 0 && (
        <ul className="sp-ov-points">
          {points.map((p) => (
            <li key={p.label}>{p.label}</li>
          ))}
        </ul>
      )}

      {sections.length > 1 && (
        <nav className="sp-ov-jump" aria-label="Sections">
          <span className="sp-ov-jump-k">Jump to</span>
          {sections.map((h) => (
            <a key={h.id} href={`#${h.id}`}>
              {h.text}
            </a>
          ))}
        </nav>
      )}
    </section>
  )
}
