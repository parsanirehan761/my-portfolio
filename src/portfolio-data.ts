export type ProjectCategory = 'Web apps' | 'Tools' | 'Java'

export type PortfolioProject = {
  name: string
  description: string
  category: ProjectCategory
  number: string
  accent: string
  image: string
  technologies: string[]
  demoUrl: string
  githubUrl: string
}

export const githubUsername = 'parsanirehan761'

export const projects: PortfolioProject[] = [
  { name: 'LearnSphere', description: 'Interactive learning platform.', category: 'Web apps', number: '01', accent: 'mint', image: '', technologies: [], demoUrl: '', githubUrl: '' },
  { name: 'QuizMaster', description: 'An AI-powered quiz application for learning and practice.', category: 'Web apps', number: '02', accent: 'coral', image: '/projects/quiz-master.png', technologies: ['React', 'JavaScript', 'Supabase'], demoUrl: 'https://quizmaster-pro-eta.vercel.app/', githubUrl: 'https://github.com/parsanirehan761/QuizMaster' },
  { name: 'GitHub Profile Finder', description: 'Explore developer profiles, repositories, and activity.', category: 'Tools', number: '03', accent: 'blue', image: '/projects/github-profile-finder.png', technologies: ['React', 'Next.js', 'GitHub API'], demoUrl: 'https://gitnexus-developer-search.vercel.app/', githubUrl: 'https://github.com/parsanirehan761/GitNexus' },
  { name: 'Travel Planner', description: 'Explore destinations, plan trips, and organize itineraries.', category: 'Web apps', number: '04', accent: 'gold', image: '/projects/travel-planner.png', technologies: ['React', 'JavaScript'], demoUrl: 'https://travelmateplaner.netlify.app/', githubUrl: 'https://github.com/parsanirehan761/travelplanner' },
  { name: 'Premium Countdown Timer', description: 'A premium countdown timer and milestone tracker.', category: 'Tools', number: '05', accent: 'violet', image: '/projects/premium-countdown-timer.png', technologies: ['JavaScript', 'HTML', 'CSS'], demoUrl: 'https://premiumcountdowner.netlify.app/', githubUrl: 'https://github.com/parsanirehan761/PREMIUM-COUNTDOWN-TIMER' },
  { name: 'React SaaS Dashboard', description: 'A responsive admin dashboard with interactive analytics.', category: 'Web apps', number: '06', accent: 'sky', image: '/projects/react-saas-dashboard.png', technologies: ['React', 'TypeScript', 'Tailwind CSS'], demoUrl: 'https://nexusadminpage.netlify.app/', githubUrl: 'https://github.com/parsanirehan761/-Nexus-Admin-Page' },
  { name: 'Java Programming Library', description: 'A learning library of Java programs, from fundamentals to advanced topics.', category: 'Java', number: '07', accent: 'orange', image: '/projects/java-programming-library.png', technologies: ['Java', 'HTML', 'CSS', 'JavaScript'], demoUrl: 'https://javaprogramhub.netlify.app/#p1', githubUrl: 'https://github.com/parsanirehan761/Java-program-library' },
  { name: 'Library Management System', description: 'A library interface for book discovery, loans, and member administration.', category: 'Web apps', number: '08', accent: 'rose', image: '/projects/library-management-system.png', technologies: ['React', 'TypeScript', 'Tailwind CSS'], demoUrl: 'https://library-search-engine-zeta.vercel.app/', githubUrl: 'https://github.com/parsanirehan761/Library-Search-Engine' },
]

export const technologyGroups = [
  { name: 'Frontend', items: ['React.js', 'JavaScript', 'TypeScript', 'HTML5', 'CSS3', 'Tailwind CSS'] },
  { name: 'Backend', items: ['Node.js', 'Express.js', 'Java'] },
  { name: 'Database', items: ['MySQL', 'MongoDB', 'PostgreSQL', 'Supabase'] },
  { name: 'Tools', items: ['Git', 'GitHub', 'VS Code', 'Figma', 'Vercel'] },
  { name: 'Exploring', items: ['Python', 'AI / ML', 'Data Structures & Algorithms', 'System Design'] },
]

export const journey = [
  { label: '01 / Learn', title: 'Build the fundamentals.', copy: 'A practice-led approach to programming: understand the building blocks, ask better questions, and keep learning in public.' },
  { label: '02 / Make', title: 'Turn ideas into working things.', copy: 'Personal projects are a place to explore, test assumptions, and make the details feel as considered as the first impression.' },
  { label: '03 / Refine', title: 'Make the experience matter.', copy: 'The next pass is always an opportunity: improve clarity, accessibility, performance, and the small moments people remember.' },
  { label: '04 / Next', title: 'Build with thoughtful people.', copy: 'Looking forward to contributing to a team that values curiosity, craft, and technology used with intention.' },
]