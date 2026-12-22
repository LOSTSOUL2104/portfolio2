// Everything about you lives here. The pages read from this file.

export const site = {
  name: 'Priyansh Arora',
  role: 'Front-end and full-stack developer',
  location: 'Haryana, India',
  timezone: 'Asia/Kolkata',
  email: 'godinvoker0221@gmail.com',
  available: true,
  availability: 'Reporting Analyst at EXL Analytics',
  intro: 'I build web interfaces and full-stack apps with React, Node.js and MongoDB. Computer Science graduate from Chitkara University and Reporting Analyst at EXL Analytics.',
  socials: [
    { label: 'GitHub', href: 'https://github.com/LOSTSOUL2104' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/priyansh-arora-38a1b42b1' },
    { label: 'Email', href: 'mailto:godinvoker0221@gmail.com' },
  ],
  marquee: ['Front-end development', 'React', 'Full-stack', 'Three.js', 'Tailwind CSS', 'MongoDB'],
}

export interface Project {
  slug: string
  title: string
  context: string
  category: string
  year: string
  cover: string
  tint: string
  summary: string
  role: string[]
  stack: string[]
  link?: string
  repo?: string
  body: string[]
  size: 'large' | 'small'
}

export const projects: Project[] = [
  {
    slug: 'pulsecsv',
    title: 'PulseCSV',
    context: 'Data analytics web app',
    category: 'Self-serve CSV analytics',
    year: '2026',
    cover: '/images/pulsecsv.jpg',
    tint: '#e3e9f4',
    summary: 'A browser-based CSV analytics dashboard for instant data profiling, outlier detection, pivot charts and Excel-ready exports.',
    role: ['Frontend development', 'Data profiling engine', 'Visualization'],
    stack: ['React.js', 'JavaScript', 'Tailwind CSS', 'GSAP', 'HTML', 'CSS'],
    link: 'https://pulse-csv.vercel.app',
    repo: 'https://github.com/LOSTSOUL2104/pulseCSV',
    body: [
      'PulseCSV turns any raw Excel CSV export into an interactive analytics studio right inside the browser — with zero backend, so sensitive datasets never leave the user’s computer.',
      'A custom pure JavaScript parser handles quoted fields, line endings, missing-value tokens and automatic type inference across numeric, date, categorical and text columns. The profiling engine computes completeness, duplicate rows, descriptive statistics, Pearson correlations, period-over-period deltas and IQR-based outliers in real time.',
      'Every visualization is hand-coded in SVG and CSS with GSAP transitions: click-to-cross-filter bar charts, time-series trend lines with hover tooltips, histograms and a correlation heatmap. Cleaned CSVs and summary profiles export directly back to Microsoft Excel, alongside a print-to-PDF report view.',
    ],
    size: 'large',
  },
  {
    slug: 'propertease',
    title: 'PropertEase',
    context: 'Full-stack project',
    category: 'Real estate marketplace',
    year: '2025',
    cover: '/images/propertease.webp',
    tint: '#dbe0f5',
    summary: 'A full-stack real estate marketplace where users list, browse and manage properties.',
    role: ['Full-stack development', 'Authentication', 'UI design'],
    stack: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'Tailwind CSS', 'Axios'],
    body: [
      'PropertEase is a real estate marketplace with two sides: buyers who search for a home, and owners who list one. The app covers the full loop from sign-up to contacting an owner.',
      'User authentication and profile management sit on top of property listings. Buyers can search by location and price range, bookmark properties, open a detail page and contact the owner directly.',
      'Small tools make the product more useful: a mortgage calculator for quick price checks and a featured section for highlighted listings. The front end is built in React with Tailwind CSS, and it talks to an Express API backed by MongoDB.',
    ],
    size: 'large',
  },
  {
    slug: 'iphone-3d',
    title: 'TrinityPhone – 3D iPhone Showcase',
    context: 'Interactive 3D web',
    category: '3D landing page',
    year: '2024',
    cover: '/images/iphone.webp',
    tint: '#d9d7e0',
    summary: 'A scroll-driven product landing page where a 3D phone model turns as the page moves.',
    role: ['Frontend development', 'Interactive 3D experience', 'Scroll animation'],
    stack: ['React', 'Three.js', 'React Three Fiber', 'Drei', 'GSAP', 'Tailwind CSS'],
    repo: 'https://github.com/LOSTSOUL2104/3D-IPHONE',
    body: [
      'This project asks a simple question: can a product page feel like the product itself? The phone is a real 3D model, rendered live in the browser instead of shown in flat images.',
      'React Three Fiber and Drei handle the scene and lighting, and the model takes colour accents from the section it sits in. GSAP scroll animation moves the phone, the copy and the highlight videos at different speeds.',
      'The rest of the page follows the same idea: a hero, feature cards, a how-it-works section and a carousel for highlight videos, all built in React with Tailwind CSS.',
    ],
    size: 'small',
  },
  {
    slug: 'clothing-store',
    title: 'Clothing E-Commerce Website',
    context: 'Personal project',
    category: 'E-commerce storefront',
    year: '2024',
    cover: '/images/store.webp',
    tint: '#e8e2d6',
    summary: 'A responsive clothing and sneaker storefront with filters, product cards and a live cart.',
    role: ['Frontend development', 'Cart and checkout logic', 'Performance'],
    stack: ['React', 'JavaScript', 'Tailwind CSS', 'HTML', 'CSS'],
    repo: 'https://github.com/LOSTSOUL2104/.sneaker',
    body: [
      'A responsive storefront built with React and Tailwind CSS. It works the same on desktop and mobile, with reusable pieces for product cards, filter panels, the cart and checkout.',
      'The cart keeps a live total as users add or remove items. React state and hooks handle the selections, and the price updates on every change.',
      'I treated speed as a feature: page responsiveness improved by about 40% on Lighthouse audits after the cleanup. The code is split into small modules and deployed with GitHub Pages.',
    ],
    size: 'small',
  },
  {
    slug: 'healthcare-platform',
    title: 'Healthcare Platform',
    context: 'Full-stack project',
    category: 'Healthcare platform',
    year: '2024',
    cover: '/images/healthcare.webp',
    tint: '#d9e6dc',
    summary: 'A healthcare app with separate user and doctor flows, secure accounts and file uploads.',
    role: ['Backend development', 'Authentication', 'API design'],
    stack: ['React', 'Node.js', 'Express.js', 'MongoDB', 'Mongoose', 'JWT', 'bcrypt'],
    repo: 'https://github.com/LOSTSOUL2104/healthcare_project',
    body: [
      'A healthcare web app split into two sides: a client app for users and a server that handles accounts, doctors and uploaded files.',
      'Accounts are protected with JSON Web Tokens, and passwords are hashed with bcrypt before they reach the database. Separate user and doctor routes keep each role pointed at the data it needs.',
      'The API is built with Express and Mongoose, with CORS and environment-based configuration. Multer handles file uploads for profile and document images.',
    ],
    size: 'small',
  },
  {
    slug: 'portfolio',
    title: 'Portfolio Website',
    context: 'Personal site',
    category: 'Portfolio',
    year: '2024',
    cover: '/images/portfolio.webp',
    tint: '#ebe3d6',
    summary: 'My earlier portfolio: projects, skills and a simple way to get in touch.',
    role: ['Design', 'Frontend development'],
    stack: ['React', 'Tailwind CSS', 'Vite', 'Vercel'],
    link: 'https://portfolio-ten-kappa-91.vercel.app/',
    body: [
      'Before this site, I built a portfolio that collects my projects and experience in one place. It lists work by category, with a short description for each project.',
      'It is built with React and Tailwind CSS and deployed on Vercel, so it stays online and updates with every push.',
    ],
    size: 'small',
  },
]

export const bySlug = (slug: string) => projects.find((p) => p.slug === slug)

export const services = [
  {
    title: 'Front-end',
    body: 'React, JavaScript, HTML, CSS and Tailwind CSS. Responsive layouts, reusable components and state that behaves the same on desktop and mobile.',
  },
  {
    title: 'Back-end',
    body: 'Node.js, Express.js and JWT authentication. REST APIs, user accounts and server logic kept simple and readable.',
  },
  {
    title: 'Databases',
    body: 'MongoDB. Data models, queries and storage for full-stack applications.',
  },
  {
    title: '3D and motion',
    body: 'Three.js and GSAP. Interactive 3D scenes and scroll-driven animation on the web.',
  },
]

export const certifications = [
  { name: 'Leading People and Teams Specialization', issuer: 'University of Michigan' },
  { name: 'Social Media Management', issuer: 'Meta' },
  { name: 'Fundamentals of Social Media Advertising', issuer: 'Meta' },
  { name: 'Advertising with Meta', issuer: 'Meta' },
]

export const experience = [
  {
    period: 'Nov 2026 to present',
    title: 'Reporting Analyst, EXL Analytics',
    detail: 'Reporting and data analysis.',
  },
]

export const education = [
  { period: 'Sept 2022 to May 2026', title: 'Chitkara University', detail: 'Bachelor of Technology in Computer Science Engineering (CGPA: 7.45) · Punjab, India' },
  { period: 'March 2022', title: 'SD Vidya School', detail: 'Senior Secondary Education (CBSE) – 82.8% · Haryana, India' },
  { period: 'March 2020', title: 'SD Vidya School', detail: 'Secondary Education (CBSE) – 90.8% · Haryana, India' },
]

export const leadership = [
  {
    period: '2024 to present',
    title: 'Organizing Team Member, DGIT Squad',
    detail: 'Planned and coordinated gaming tournaments: logistics, registrations and team coordination.',
  },
  {
    period: '2023 to 2024',
    title: 'Volunteer Coordinator, Japanese Film Festival',
    detail: 'Helped organize three film festivals; managed setup, guest handling and the audience experience.',
  },
]
