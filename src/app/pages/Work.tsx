import { motion } from 'motion/react'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { lazy, Suspense, useEffect, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router'

import { bySlug, projects } from '../../data/site'
import { Lines, Parallax, Reveal } from '../components/motion'

const IphoneViewer = lazy(() => import('../components/IphoneViewer'))

const ease = [0.22, 1, 0.36, 1] as const

interface LatestCommit {
  message: string
  date: string
  url: string
}

function parseGitHubRepo(repoUrl?: string) {
  if (!repoUrl) return null
  const match = repoUrl.match(/^https?:\/\/github\.com\/([^/]+\/[^/]+?)(?:\.git|\/)?$/i)
  return match ? match[1] : null
}

export function Work() {
  const { slug } = useParams()
  const project = slug ? bySlug(slug) : undefined
  const [latestCommit, setLatestCommit] = useState<LatestCommit | null>(null)
  const repoPath = parseGitHubRepo(project?.repo)

  useEffect(() => {
    setLatestCommit(null)
    if (!repoPath) return
    let active = true
    fetch(`https://api.github.com/repos/${repoPath}/commits?per_page=1`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !Array.isArray(data) || !data[0]?.commit) return
        const rawMsg = String(data[0].commit.message ?? '').split('\n')[0]
        const rawDate = data[0].commit.author?.date
        if (!rawMsg || !rawDate) return
        const formatted = new Date(rawDate).toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        })
        setLatestCommit({
          message: rawMsg,
          date: formatted,
          url: String(data[0].html_url ?? project?.repo ?? ''),
        })
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [repoPath, project?.repo])

  if (!project) return <Navigate to="/" replace />
  const index = projects.findIndex((p) => p.slug === project.slug)
  const next = projects[(index + 1) % projects.length]

  return (
    <article className="mx-auto max-w-[1400px] px-5 pt-28 sm:px-8 sm:pt-36">
      <Link to="/#work" className="inline-flex h-9 items-center gap-1.5 text-[14px] text-muted transition-colors hover:text-fg">
        <ArrowLeft className="size-4" />
        All work
      </Link>

      <div className="mt-8 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <Lines as="h1" className="font-display text-[clamp(56px,10vw,150px)]" lines={[project.title]} />
        <Reveal delay={0.2} className="max-w-md text-pretty text-[17px] leading-relaxed text-muted lg:pb-4">
          {project.summary}
        </Reveal>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 1.1, delay: 0.2, ease }}
        className="mt-12 overflow-hidden rounded-[32px]"
        style={{ background: project.tint }}
      >
        {project.slug === 'iphone-3d' ? (
          <div className="h-[520px] sm:h-[620px]">
            <Suspense
              fallback={
                <div className="flex h-full items-center justify-center text-[14px] text-muted">
                  Loading interactive 3D iPhone...
                </div>
              }
            >
              <IphoneViewer />
            </Suspense>
          </div>
        ) : (
          <Parallax src={project.cover} alt={project.title} className="aspect-[16/10] sm:aspect-[16/9]" strength={5} />
        )}
      </motion.div>

      <div className="mt-16 grid gap-12 lg:grid-cols-[320px_1fr] lg:gap-24">
        <Reveal>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-8 text-[14px] lg:grid-cols-1">
            {[
              ['Type', project.context],
              ['Year', project.year],
              ['Role', project.role.join(', ')],
              ['Built with', project.stack.join(', ')],
            ].map(([label, value]) => (
              <div key={label} className="border-t border-line pt-3">
                <dt className="text-muted">{label}</dt>
                <dd className="mt-1 text-fg">{value}</dd>
              </div>
            ))}
            {(project.link || project.repo) && (
              <div className="border-t border-line pt-3">
                <div className="flex flex-wrap gap-x-5 gap-y-2">
                  {project.link && (
                    <a href={project.link} target="_blank" rel="noreferrer" className="link-draw inline-flex items-center gap-1 font-medium">
                      {project.repo ? 'Live site' : 'View project'}
                      <ArrowUpRight className="size-4" />
                    </a>
                  )}
                  {project.repo && (
                    <a href={project.repo} target="_blank" rel="noreferrer" className="link-draw inline-flex items-center gap-1 font-medium">
                      GitHub
                      <ArrowUpRight className="size-4" />
                    </a>
                  )}
                </div>
              </div>
            )}
            {latestCommit && (
              <div className="border-t border-line pt-3">
                <dt className="text-muted">Latest GitHub update</dt>
                <dd className="mt-1 text-fg">
                  <a href={latestCommit.url} target="_blank" rel="noreferrer" className="hover:underline">
                    {latestCommit.message}
                  </a>
                  <span className="mt-0.5 block text-[12.5px] text-muted">{latestCommit.date}</span>
                </dd>
              </div>
            )}
          </dl>
        </Reveal>
        <div className="max-w-2xl">
          {project.body.map((paragraph, i) => (
            <Reveal key={i} delay={i * 0.05}>
              <p className={`text-pretty leading-relaxed text-fg/90 ${i === 0 ? 'font-display text-[28px] leading-[1.2] sm:text-[36px]' : 'mt-6 text-[17px] text-muted'}`}>{paragraph}</p>
            </Reveal>
          ))}
        </div>
      </div>

      <div className="mt-16 grid gap-6 md:grid-cols-2">
        <Reveal>
          <div className="image-frame aspect-[4/3] rounded-image" style={{ background: project.tint }}>
            <img src={project.cover} alt="" className="size-full object-cover" style={{ transform: 'scale(1.6)', transformOrigin: '30% 40%' }} />
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <div className="image-frame aspect-[4/3] rounded-image" style={{ background: project.tint }}>
            <img src={project.cover} alt="" className="size-full object-cover" style={{ transform: 'scale(2.2)', transformOrigin: '70% 65%' }} />
          </div>
        </Reveal>
      </div>

      <Link to={`/work/${next.slug}`} className="group mt-32 block border-t border-line pt-10">
        <p className="text-[14px] text-muted">Next project</p>
        <div className="mt-3 flex items-end justify-between gap-6">
          <h2 className="font-display text-[clamp(44px,8vw,120px)] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-3">{next.title}</h2>
          <span className="image-frame hidden aspect-[4/3] w-[260px] shrink-0 rounded-[20px] sm:block" style={{ background: next.tint }}>
            <img src={next.cover} alt="" className="size-full object-cover transition-transform duration-700 group-hover:scale-105" />
          </span>
        </div>
      </Link>
    </article>
  )
}
