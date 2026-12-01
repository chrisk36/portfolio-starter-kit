'use client'

import { useEffect, useState } from 'react'
import type { Category, Heading } from 'app/blog/utils'

/**
 * Left rail for project posts on wide screens: every section (h2), with the sub-sections
 * (h3) of the one you're reading unfolded under it. Tracks the section in view and
 * highlights it in the post's category colour. Fixed in the left gutter beside the
 * article; hidden below the wide breakpoint, where the overview's "Jump to" row takes over.
 */
export default function PostToc({ headings, category }: { headings: Heading[]; category: Category }) {
  const [active, setActive] = useState<string>('at-a-glance')

  useEffect(() => {
    const ids = ['at-a-glance', ...headings.map((h) => h.id)]
    let raf = 0
    const update = () => {
      raf = 0
      // The active section is the last one whose heading has passed ~35% down the screen.
      const line = window.innerHeight * 0.35
      let current = ids[0]
      for (const id of ids) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= line) current = id
      }
      // At the very bottom, the last section wins even if its heading never reaches the line.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        current = ids[ids.length - 1]
      }
      setActive(current)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [headings])

  if (headings.filter((h) => h.depth === 2).length < 2) return null

  // Group: each h2 with the h3s that follow it.
  const groups: { h: Heading; subs: Heading[] }[] = []
  for (const h of headings) {
    if (h.depth === 2) groups.push({ h, subs: [] })
    else if (groups.length) groups[groups.length - 1].subs.push(h)
  }
  const activeGroup = groups.find((g) => g.h.id === active || g.subs.some((s) => s.id === active))

  return (
    <nav className={`sp-toc sp-toc-${category}`} aria-label="On this page">
      <p className="sp-toc-k">On this page</p>
      <ol>
        <li>
          <a href="#at-a-glance" className={active === 'at-a-glance' ? 'is-active' : undefined}>
            At a glance
          </a>
        </li>
        {groups.map((g) => (
          <li key={g.h.id}>
            <a
              href={`#${g.h.id}`}
              className={active === g.h.id ? 'is-active' : g === activeGroup ? 'is-parent' : undefined}
            >
              {g.h.text}
            </a>
            {g.subs.length > 0 && g === activeGroup && (
              <ol className="sp-toc-subs">
                {g.subs.map((s) => (
                  <li key={s.id}>
                    <a href={`#${s.id}`} className={active === s.id ? 'is-active' : undefined}>
                      {s.text}
                    </a>
                  </li>
                ))}
              </ol>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}
