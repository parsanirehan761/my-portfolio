import { AnimatePresence, motion, useMotionValue, useReducedMotion, useScroll, useSpring } from 'motion/react'
import { ArrowDown, ArrowDownRight, ArrowRight, ArrowUpRight, Check, Command, Copy, ExternalLink, GitBranch, Menu, Moon, Send, Sun, X } from 'lucide-react'
import { type FormEvent, type ReactNode, useEffect, useMemo, useState } from 'react'
import { githubUsername, journey, projects, technologyGroups, type PortfolioProject } from './portfolio-data'
import './Portfolio.css'

const githubUrl = `https://github.com/${githubUsername}`
const linkedinUrl = 'https://www.linkedin.com/in/rehan-parsani-206166453/'
const contactEndpoint = import.meta.env.VITE_CONTACT_ENDPOINT as string | undefined
const contactEmail = (import.meta.env.VITE_CONTACT_EMAIL as string | undefined) || 'parsanirehanbhai@gmail.com'

function Reveal({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const reducedMotion = useReducedMotion()
  return <motion.div className={className} initial={reducedMotion ? false : { opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.18 }} transition={{ duration: 0.62, delay, ease: [0.22, 1, 0.36, 1] }}>{children}</motion.div>
}

function Intro({ onComplete }: { onComplete: () => void }) {
  const [progress, setProgress] = useState(0)
  useEffect(() => {
    const started = Date.now()
    const timer = window.setInterval(() => {
      const next = Math.min(100, Math.round(((Date.now() - started) / 620) * 100))
      setProgress(next)
      if (next === 100) {
        window.clearInterval(timer)
        window.setTimeout(onComplete, 120)
      }
    }, 24)
    return () => window.clearInterval(timer)
  }, [onComplete])
  return <motion.div className="intro" initial={{ opacity: 1 }} exit={{ opacity: 0, y: '-100%' }} transition={{ duration: 0.66, ease: [0.76, 0, 0.24, 1] }}><div className="intro-inner"><motion.div className="intro-mark" initial={{ scale: 0.72, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.7 }}>RP</motion.div><div className="intro-caption"><span>REHAN PARSANI</span><span>INDEPENDENT DEVELOPER</span></div><div className="intro-progress"><span style={{ width: `${progress}%` }} /><b>{String(progress).padStart(2, '0')}</b></div></div></motion.div>
}

function ProjectArtwork({ project, index }: { project: PortfolioProject; index: number }) {
  return <div className={`project-art art-${project.accent} ${project.image ? 'has-project-image' : ''}`} aria-hidden="true">{project.image ? <img className="project-preview-image" src={project.image} alt="" loading="lazy" decoding="async" /> : <div className="art-window"><div className="art-topbar"><i /><i /><i /><span>REHAN / STUDIO</span><b>↗</b></div><div className={`art-content art-content-${index + 1}`}><div className="art-mock-head"><span>{project.category.toUpperCase()} / {project.number}</span><strong>{project.name}</strong></div><div className="art-mock-body"><div className="art-mock-visual"><i /><i /><i /><i /></div><div className="art-mock-lines"><i /><i /><i /><i /><i /></div></div><div className="art-mock-footer"><span>RESEARCH</span><span>DESIGN</span><span>BUILD</span></div></div></div>}<span className="art-stamp">{project.number}<small>SELECTED<br />WORK</small></span></div>
}

type GitHubProfile = { public_repos: number; followers: number; html_url: string; avatar_url: string; name: string | null }
type GitHubRepo = { id: number; name: string; description: string | null; html_url: string; language: string | null; updated_at: string; fork: boolean }
type Contribution = { date: string; count: number; level: number }
type ContributionData = { total: Record<string, number>; contributions: Contribution[] }

function GitHubActivity() {
  const [profile, setProfile] = useState<GitHubProfile | null>(null)
  const [repos, setRepos] = useState<GitHubRepo[]>([])
  const [profileState, setProfileState] = useState<'loading' | 'ready' | 'error'>('loading')
  const [activity, setActivity] = useState<Contribution[]>([])
  const [contributionTotal, setContributionTotal] = useState<number | null>(null)
  const [activityState, setActivityState] = useState<'loading' | 'ready' | 'error'>('loading')
  useEffect(() => {
    const controller = new AbortController()
    Promise.all([fetch(`https://api.github.com/users/${githubUsername}`, { signal: controller.signal }), fetch(`https://api.github.com/users/${githubUsername}/repos?sort=updated&per_page=100`, { signal: controller.signal })]).then(async ([profileResponse, repoResponse]) => {
      if (!profileResponse.ok || !repoResponse.ok) throw new Error('GitHub profile unavailable')
      const profileData = await profileResponse.json() as GitHubProfile
      const repoData = await repoResponse.json() as GitHubRepo[]
      setProfile(profileData)
      setRepos(repoData.filter((repo) => !repo.fork).sort((a, b) => Date.parse(b.updated_at) - Date.parse(a.updated_at)).slice(0, 4))
      setProfileState('ready')
    }).catch((error: unknown) => { if (!(error instanceof Error && error.name === 'AbortError')) setProfileState('error') })
    fetch(`https://github-contributions-api.jogruber.de/v4/${githubUsername}?y=last`, { signal: controller.signal }).then(async (response) => {
      if (!response.ok) throw new Error('Contribution data unavailable')
      return await response.json() as ContributionData
    }).then((data) => {
      setActivity(data.contributions)
      setContributionTotal(data.total['lastYear'] ?? Object.values(data.total).reduce((sum, total) => sum + total, 0))
      setActivityState('ready')
    }).catch((error: unknown) => { if (!(error instanceof Error && error.name === 'AbortError')) setActivityState('error') })
    return () => controller.abort()
  }, [])
  const weeks = useMemo(() => {
    const days = [...activity]
    const offset = days.length ? new Date(`${days[0].date}T00:00:00`).getDay() : 0
    for (let day = 0; day < offset; day += 1) days.unshift({ date: '', count: 0, level: 0 })
    const result: Contribution[][] = []
    for (let day = 0; day < days.length; day += 7) result.push(days.slice(day, day + 7))
    return result
  }, [activity])
  return <div className="github-panel"><div className="github-panel-top"><span className="micro-label">A WINDOW INTO THE WORK</span><a className="inline-link" href={githubUrl} target="_blank" rel="noreferrer">Open GitHub <ArrowUpRight size={14} /></a></div>
    {profileState === 'loading' && <p className="github-state"><i className="loading-dot" /> Loading public GitHub data…</p>}{profileState === 'error' && <p className="github-state">Public profile data is temporarily unavailable. The profile link remains open.</p>}
    {profileState === 'ready' && profile && <div className="github-stats"><div className="github-person"><img src={profile.avatar_url} alt="" /><div><strong>{profile.name || 'Rehan Parsani'}</strong><span>@{githubUsername}</span></div></div><div><b>{profile.public_repos}</b><span>PUBLIC REPOSITORIES</span></div><div><b>{profile.followers}</b><span>FOLLOWERS</span></div><a className="github-visit" href={profile.html_url} target="_blank" rel="noreferrer" aria-label="Visit GitHub profile"><ArrowUpRight size={18} /></a></div>}
    <div className="contribution-wrap"><div className="contribution-head"><span className="micro-label">PUBLIC CONTRIBUTION ACTIVITY</span><span>{activityState === 'ready' && contributionTotal !== null ? `${contributionTotal.toLocaleString()} contributions` : 'Last 12 months'}</span></div>
      {activityState === 'loading' && <div className="contribution-loading">Retrieving contribution activity…</div>}{activityState === 'error' && <div className="contribution-loading">Contribution data could not be loaded from the public activity service.</div>}
      {activityState === 'ready' && <div className="contribution-scroll"><div className="contribution-grid" role="img" aria-label={`GitHub contribution activity over the last year${contributionTotal === null ? '' : `, ${contributionTotal} contributions`}`}>{weeks.map((week, weekIndex) => <div className="contribution-week" key={weekIndex}>{week.map((day, dayIndex) => <span key={`${day.date}-${dayIndex}`} className={`contribution-cell level-${day.level}`} title={day.date ? `${day.count} contributions on ${day.date}` : undefined} />)}</div>)}</div></div>}
      <div className="contribution-legend"><span>Less</span>{[0, 1, 2, 3, 4].map((level) => <i className={`contribution-cell level-${level}`} key={level} />)}<span>More</span></div>
    </div><div className="repo-heading"><span className="micro-label">RECENT PUBLIC REPOSITORIES</span><span>Sorted by latest update</span></div>
    {profileState === 'ready' && repos.length === 0 && <p className="repo-empty">No public repositories are available to show yet.</p>}{profileState === 'ready' && repos.length > 0 && <div className="repo-list">{repos.map((repo) => <a className="repo-row" href={repo.html_url} target="_blank" rel="noreferrer" key={repo.id}><div><strong>{repo.name}</strong><span>{repo.description || 'No description provided.'}</span></div><small>{repo.language || 'Repository'}<ArrowUpRight size={13} /></small></a>)}</div>}
  </div>
}

function App() {
  const [loading, setLoading] = useState(true)
  const [theme, setTheme] = useState<'dark' | 'light'>('dark')
  const [mobileMenu, setMobileMenu] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [projectFilter, setProjectFilter] = useState('All work')
  const [activeProject, setActiveProject] = useState<PortfolioProject | null>(null)
  const [selectedGroup, setSelectedGroup] = useState(technologyGroups[0].name)
  const [toast, setToast] = useState('')
  const [isNotFound] = useState(() => !['/', '/index.html'].includes(window.location.pathname))
  const reducedMotion = useReducedMotion()
  const pointerX = useMotionValue(-100)
  const pointerY = useMotionValue(-100)
  const cursorX = useSpring(pointerX, { stiffness: 500, damping: 36, mass: 0.18 })
  const cursorY = useSpring(pointerY, { stiffness: 500, damping: 36, mass: 0.18 })
  const { scrollYProgress } = useScroll()
  const filters = ['All work', 'Web apps', 'Tools', 'Java']
  const filteredProjects = projects.filter((project) => projectFilter === 'All work' || project.category === projectFilter)

  useEffect(() => {
    const handleKeys = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); setPaletteOpen((open) => !open) }
      if (event.key === 'Escape') { setPaletteOpen(false); setActiveProject(null); setMobileMenu(false) }
    }
    window.addEventListener('keydown', handleKeys)
    return () => window.removeEventListener('keydown', handleKeys)
  }, [])
  useEffect(() => {
    if (reducedMotion) return
    const move = (event: MouseEvent) => { pointerX.set(event.clientX); pointerY.set(event.clientY); document.documentElement.style.setProperty('--pointer-x', `${event.clientX}px`); document.documentElement.style.setProperty('--pointer-y', `${event.clientY}px`) }
    window.addEventListener('mousemove', move, { passive: true })
    return () => window.removeEventListener('mousemove', move)
  }, [pointerX, pointerY, reducedMotion])
  useEffect(() => { document.body.classList.toggle('overlay-open', paletteOpen || Boolean(activeProject)); return () => document.body.classList.remove('overlay-open') }, [paletteOpen, activeProject])

  const notify = (message: string) => { setToast(message); window.setTimeout(() => setToast(''), 3200) }
  const copyEmail = async () => {
    if (!contactEmail) return
    try { await navigator.clipboard.writeText(contactEmail); notify('Email address copied.') } catch { notify('Copy was blocked by the browser. Use the email link instead.') }
  }
  const handleContact = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    if (!contactEndpoint) { notify('The contact form service is not configured. Please connect via email or LinkedIn.'); return }
    try {
      const response = await fetch(contactEndpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
      if (!response.ok) throw new Error('Message was rejected')
      form.reset()
      notify('Your message was delivered. Thank you.')
    } catch { notify('Message delivery failed. Please try again or reach out via email or LinkedIn.') }
  }
  if (isNotFound) return <main className="not-found"><a className="brand-mark" href="/">RP<span>.</span></a><span className="micro-label">404 / PAGE NOT FOUND</span><h1>This page took<br /><em>a different route.</em></h1><p>The page you’re looking for isn’t here.</p><a className="button button-gold" href="/">Return home <ArrowUpRight size={15} /></a></main>

  return <div className={`site-shell theme-${theme}`}><motion.div className="scroll-progress" style={{ scaleX: scrollYProgress }} /><AnimatePresence>{loading && <Intro onComplete={() => setLoading(false)} />}</AnimatePresence>{!reducedMotion && <motion.div className="custom-cursor" style={{ x: cursorX, y: cursorY }} aria-hidden="true"><span /></motion.div>}
    <header className="site-header"><a className="brand-mark" href="#home" aria-label="Rehan Parsani home">RP<span>.</span></a><nav className={`desktop-nav ${mobileMenu ? 'nav-open' : ''}`} aria-label="Main navigation">{[['About', 'about'], ['Work', 'work'], ['Journey', 'journey'], ['GitHub', 'github']].map(([label, id]) => <a href={`#${id}`} onClick={() => setMobileMenu(false)} key={id}>{label}</a>)}<a className="nav-connect" href="#contact" onClick={() => setMobileMenu(false)}>Let’s talk <ArrowUpRight size={14} /></a></nav><div className="header-actions"><button className="icon-button theme-toggle" type="button" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}>{theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}</button><button className="icon-button command-trigger" type="button" onClick={() => setPaletteOpen(true)} aria-label="Open command palette"><Command size={15} /><span>K</span></button><button className="icon-button mobile-menu-toggle" type="button" onClick={() => setMobileMenu(!mobileMenu)} aria-label={mobileMenu ? 'Close navigation' : 'Open navigation'}>{mobileMenu ? <X size={19} /> : <Menu size={19} />}</button></div></header>

    <main><section className="hero-section" id="home"><div className="hero-grain" aria-hidden="true" /><div className="hero-grid" aria-hidden="true" /><div className="hero-content"><motion.div className="hero-kicker" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .78, duration: .6 }}><span className="availability"><i /> OPEN TO OPPORTUNITIES</span><span>SOFTWARE DEVELOPER <b>·</b> INDIA</span></motion.div><h1 className="hero-title"><motion.span initial={{ y: '110%' }} animate={{ y: 0 }} transition={{ delay: .72, duration: .82, ease: [0.22, 1, 0.36, 1] }}>Building digital</motion.span><motion.span initial={{ y: '110%' }} animate={{ y: 0 }} transition={{ delay: .84, duration: .82, ease: [0.22, 1, 0.36, 1] }}>experiences that</motion.span><motion.span className="hero-last-line" initial={{ y: '110%' }} animate={{ y: 0 }} transition={{ delay: .96, duration: .82, ease: [0.22, 1, 0.36, 1] }}>move <em>beyond</em> limits<span className="hero-period">.</span></motion.span></h1><div className="hero-bottom"><motion.div className="hero-intro" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.18, duration: .7 }}><p>Think deeper. Build smarter.<br />Innovate beyond limits.</p><span>Frontend & Full-Stack Engineer</span></motion.div><motion.div className="hero-actions" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.24, duration: .6 }}><a className="button button-gold" href="#work">Explore my work <ArrowDownRight size={16} /></a><a className="button button-text" href="#contact">Let’s connect <ArrowUpRight size={15} /></a></motion.div></div></div><div className="hero-object" aria-label="Abstract orbital illustration"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="orbit orbit-three" /><div className="object-core"><div className="core-cut" /><span>RP</span></div><div className="object-glint glint-one" /><div className="object-glint glint-two" /><span className="object-note note-one">DESIGN <i>×</i> ENGINEERING</span><span className="object-note note-two">BUILD / 001</span></div><a className="scroll-cue" href="#about"><span>SCROLL TO EXPLORE</span><i><ArrowDown size={14} /></i></a><div className="hero-index"><span>01</span><i /><span>05</span></div></section>
      <section className="intro-strip" aria-label="Introduction"><p>Curiosity, shaped into <em>digital craft.</em></p><span>INDEPENDENT BY NATURE · ALWAYS LEARNING</span></section>

      <section className="section about-section" id="about"><div className="section-heading"><Reveal><span className="section-number">01 / THE PERSON</span><h2>A little about<br /><em>how I think.</em></h2></Reveal><Reveal delay={.12}><p className="section-aside">A developer’s mindset, with a designer’s eye for how it all comes together.</p></Reveal></div><div className="about-grid"><Reveal className="about-copy"><span className="micro-label">HELLO, I’M REHAN</span><p className="about-lead">I’m a software developer in India, drawn to the space where thoughtful interfaces meet dependable engineering.</p><p>I like working through a problem from the first question to the final detail: making it useful, clear, and genuinely pleasant to use. I’m curious about the full picture, from frontend craft to the systems that support it.</p><p>My goal is to keep growing alongside people who care about what they make, and to build digital experiences with intention.</p><a className="inline-link" href={linkedinUrl} target="_blank" rel="noreferrer">More about my work <ArrowUpRight size={14} /></a></Reveal><Reveal className="about-visual" delay={.14}><div className="about-monogram"><span>REHAN<br />PARSANI</span><strong>R<span>P</span></strong><i>CREATIVE ENGINEER<br />BASED IN INDIA</i></div><div className="about-caption"><span>DETAIL IS A<br />FORM OF RESPECT.</span><ArrowDownRight size={17} /></div></Reveal></div><div className="stat-row"><Reveal><b>08</b><span>SELECTED<br />PROJECTS</span></Reveal><Reveal delay={.08}><b>05</b><span>TECH<br />DOMAINS</span></Reveal><Reveal delay={.16}><b>∞</b><span>ROOM TO<br />KEEP LEARNING</span></Reveal><Reveal delay={.24}><b>IN</b><span>BASED IN<br />INDIA</span></Reveal></div></section>

      <section className="section tech-section" id="technology"><div className="section-heading"><Reveal><span className="section-number">02 / THE TOOLKIT</span><h2>Tools for<br /><em>what’s next.</em></h2></Reveal><Reveal delay={.12}><p className="section-aside">A growing toolkit, chosen for the problems each technology helps solve.</p></Reveal></div><div className="tech-layout"><div className="tech-orbit" aria-label="Interactive technology map"><div className="tech-orbit-ring ring-a" /><div className="tech-orbit-ring ring-b" /><div className="tech-orbit-core"><span>R<span>P</span></span><small>THE<br />TOOLKIT</small></div><span className="orbit-label orbit-label-a">FRONTEND</span><span className="orbit-label orbit-label-b">SYSTEMS</span><span className="orbit-label orbit-label-c">CRAFT</span><div className="orbit-satellite satellite-one">&lt;/&gt;</div><div className="orbit-satellite satellite-two">✳</div><div className="orbit-satellite satellite-three">{ }</div></div><div className="tech-catalog"><div className="tech-category-list" role="tablist" aria-label="Technology categories">{technologyGroups.map((group) => <button key={group.name} type="button" role="tab" aria-selected={selectedGroup === group.name} className={selectedGroup === group.name ? 'selected' : ''} onClick={() => setSelectedGroup(group.name)}><span>{group.name}</span><span>{String(group.items.length).padStart(2, '0')} <ArrowUpRight size={12} /></span></button>)}</div><div className="tech-selected"><span className="micro-label">EXPLORE THE ECOSYSTEM</span>{technologyGroups.map((group) => <div className={`tech-items ${selectedGroup === group.name ? 'active' : ''}`} key={group.name} aria-hidden={selectedGroup !== group.name}>{group.items.map((tech, index) => <span className="tech-item" key={tech}><span className="tech-index">{String(index + 1).padStart(2, '0')}</span><span>{tech}</span><ArrowUpRight size={13} /></span>)}</div>)}<p className="tech-note">A current snapshot of tools I use, and topics I’m exploring.</p></div></div></div></section>

      <section className="section work-section" id="work"><div className="section-heading work-heading"><Reveal><span className="section-number">03 / SELECTED WORK</span><h2>Made with<br /><em>intention.</em></h2></Reveal><Reveal delay={.12}><p className="section-aside">A selection of ideas I’ve been shaping into digital experiences.</p></Reveal></div><div className="project-controls"><span className="micro-label">PROJECT INDEX <b>({String(filteredProjects.length).padStart(2, '0')})</b></span><div className="filter-tabs" role="group" aria-label="Filter projects">{filters.map((filter) => <button type="button" className={projectFilter === filter ? 'active' : ''} onClick={() => setProjectFilter(filter)} key={filter}>{filter}</button>)}</div></div><motion.div className="project-grid" layout>{filteredProjects.map((project) => <motion.button className="project-card" key={project.name} type="button" layout onClick={() => setActiveProject(project)} whileHover={reducedMotion ? undefined : { y: -5 }} transition={{ duration: .28 }}><ProjectArtwork project={project} index={projects.indexOf(project)} /><div className="project-card-info"><div><span className="project-category">{project.category} <i>·</i> {project.number}</span><h3>{project.name}</h3><p>{project.description}</p><div className="project-tech-tags">{project.technologies.map((technology) => <span key={technology}>{technology}</span>)}</div></div><span className="project-open"><ArrowUpRight size={17} /></span></div></motion.button>)}</motion.div><div className="work-outro"><span>CURIOUS ABOUT THE DETAILS?</span><p>Let’s talk about the thinking behind the work.</p><a href="#contact" className="inline-link">Start a conversation <ArrowUpRight size={14} /></a></div></section>

      <section className="section journey-section" id="journey"><div className="section-heading"><Reveal><span className="section-number">04 / THE JOURNEY</span><h2>Always in<br /><em>progress.</em></h2></Reveal><Reveal delay={.12}><p className="section-aside">A practice-led path. No borrowed milestones, just the work and what comes next.</p></Reveal></div><div className="journey-layout"><div className="journey-rail"><span>THE PRACTICE</span><i /><span>ONGOING</span></div><div className="journey-list">{journey.map((item, index) => <Reveal className="journey-item" delay={index * .06} key={item.label}><div className="journey-marker"><span>{item.label.slice(0, 2)}</span></div><div className="journey-copy"><span className="micro-label">{item.label}</span><h3>{item.title}</h3><p>{item.copy}</p></div><span className="journey-arrow"><ArrowUpRight size={17} /></span></Reveal>)}</div></div></section>

      <section className="section github-section" id="github"><div className="section-heading"><Reveal><span className="section-number">05 / OPEN SOURCE</span><h2>Work in<br /><em>the open.</em></h2></Reveal><Reveal delay={.12}><p className="section-aside">A live view of public activity, pulled directly from GitHub.</p></Reveal></div><Reveal className="github-reveal"><GitHubActivity /></Reveal></section>

      <section className="contact-section" id="contact"><div className="contact-backdrop" aria-hidden="true">LET’S BUILD</div><div className="contact-top"><span className="section-number">06 / THE NEXT THING</span><span className="availability"><i /> OPEN TO OPPORTUNITIES</span></div><div className="contact-content"><Reveal><h2>Have an idea?<br /><em>Let’s build something</em><br />extraordinary<span>.</span></h2></Reveal><Reveal className="contact-side" delay={.12}><p>Good work starts with a good conversation. Tell me what you’re thinking.</p><div className="contact-links">{contactEmail && <div className="email-link-wrap"><a href={`mailto:${contactEmail}`}><span>EMAIL</span>{contactEmail}<ArrowUpRight size={15} /></a><button type="button" className="icon-button copy-email" onClick={copyEmail} aria-label="Copy email address"><Copy size={15} /></button></div>}<a href={linkedinUrl} target="_blank" rel="noreferrer"><span>LINKEDIN</span>Let’s connect<ArrowUpRight size={15} /></a><a href={githubUrl} target="_blank" rel="noreferrer"><span>GITHUB</span>See what I’m building<ArrowUpRight size={15} /></a></div></Reveal></div><Reveal className="contact-form-wrap" delay={.15}><form className="contact-form" onSubmit={handleContact}><div className="form-heading"><span className="micro-label">SEND A NOTE</span><span>{contactEndpoint ? 'Replies go straight to the inbox.' : 'Form service not connected'}</span></div><div className="form-fields"><label><span>YOUR NAME</span><input name="name" type="text" placeholder="Name" autoComplete="name" required /></label><label><span>YOUR EMAIL</span><input name="email" type="email" placeholder="you@example.com" autoComplete="email" required /></label><label className="message-field"><span>WHAT’S ON YOUR MIND?</span><textarea name="message" placeholder="A little about your project or idea…" rows={3} required /></label></div><div className="form-footer"><p>{contactEndpoint ? 'Your message is sent through the configured form endpoint.' : 'Use email or LinkedIn while the form service is disconnected.'}</p><button className="button button-gold" type="submit">Send message <Send size={14} /></button></div></form></Reveal><footer className="site-footer"><a className="brand-mark" href="#home">RP<span>.</span></a><span>© {new Date().getFullYear()} REHAN PARSANI</span><span>DESIGNED WITH INTENTION / BUILT WITH CARE</span><a href="#home" className="back-top">BACK TO TOP <ArrowUpRight size={13} /></a></footer></section>
    </main>

    <AnimatePresence>{activeProject && <motion.div className="modal-backdrop" role="presentation" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => { if (event.target === event.currentTarget) setActiveProject(null) }}><motion.section className="project-modal" role="dialog" aria-modal="true" aria-labelledby="project-modal-title" initial={{ opacity: 0, y: 28, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 14, scale: .98 }} transition={{ duration: .24 }}><div className="modal-top"><span className="micro-label">PROJECT / {activeProject.number}</span><button className="icon-button" type="button" onClick={() => setActiveProject(null)} aria-label="Close project details"><X size={18} /></button></div><ProjectArtwork project={activeProject} index={projects.indexOf(activeProject)} /><div className="modal-copy"><span className="project-category">{activeProject.category}</span><h2 id="project-modal-title">{activeProject.name}</h2><p>{activeProject.description}</p><div className="project-tech-tags project-tech-modal">{activeProject.technologies.map((technology) => <span key={technology}>{technology}</span>)}</div><div className="modal-links">{activeProject.demoUrl ? <a href={activeProject.demoUrl} className="button button-gold" target="_blank" rel="noreferrer">Live demo <ExternalLink size={14} /></a> : <span className="modal-link-muted">Demo link not configured</span>}{activeProject.githubUrl ? <a href={activeProject.githubUrl} className="button button-outline" target="_blank" rel="noreferrer"><GitBranch size={15} /> Source code</a> : <span className="modal-link-muted">Repository link not configured</span>}</div></div></motion.section></motion.div>}</AnimatePresence>
    <AnimatePresence>{paletteOpen && <motion.div className="modal-backdrop command-backdrop" role="presentation" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => { if (event.target === event.currentTarget) setPaletteOpen(false) }}><motion.div className="command-palette" role="dialog" aria-modal="true" aria-label="Command palette" initial={{ opacity: 0, y: -12, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8 }}><div className="command-search"><Command size={17} /><input autoFocus aria-label="Search portfolio sections" placeholder="Jump to a section…" onKeyDown={(event) => { if (event.key === 'Enter') { const target = document.querySelector<HTMLElement>(`#${event.currentTarget.value.toLowerCase()}`); target?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' }); if (target) setPaletteOpen(false) } }} /><kbd>ESC</kbd><button className="icon-button" type="button" onClick={() => setPaletteOpen(false)} aria-label="Close command palette"><X size={16} /></button></div><div className="command-options"><span className="micro-label">NAVIGATION</span>{[['About', 'about'], ['Selected work', 'work'], ['Technology', 'technology'], ['Journey', 'journey'], ['GitHub activity', 'github'], ['Contact', 'contact']].map(([label, id], index) => <button type="button" key={id} onClick={() => { document.getElementById(id)?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' }); setPaletteOpen(false) }}><span>{label}</span><kbd>{index < 4 ? `0${index + 1}` : '↵'}</kbd><ArrowRight size={14} /></button>)}</div></motion.div></motion.div>}</AnimatePresence>
    <AnimatePresence>{toast && <motion.div className="toast-message" role="status" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}><Check size={15} />{toast}</motion.div>}</AnimatePresence>
  </div>
}

export default App