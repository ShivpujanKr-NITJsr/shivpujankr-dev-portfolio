export const PROFILE = {
  name: 'Shivpujan Kumar',
  shortName: 'SK',
  headline: 'Software Engineer',
  subRoles: [
    'Golang & Distributed Systems Developer',
    'Full Stack Engineer (MERN • NestJS • Next.js)',
    'Hyperledger Fabric Blockchain Builder',
    'Java & Spring Boot Backend Engineer',
    'Senior React Native & Android Developer',
  ],
  location: 'Mohali, Chandigarh • Jharkhand, India',
  email: 'spnk6204783696@gmail.com',
  phone: '+91-6204783696',
  availability: 'Open to impactful backend, full-stack & Golang roles',
  summary:
    'I am a Software Engineer with experience building scalable backend systems, full-stack applications, and distributed software solutions. My expertise spans Golang, MERN Stack, Java/Spring Boot, NestJS, React Native, and Hyperledger Fabric — focused on clean architecture, reliability, and high performance.',
  aboutParagraphs: [
    'Throughout my professional journey, I have built production full-stack applications, RESTful APIs, database-driven systems, healthcare mobile apps, and real-time platforms. I also bring strong experience across Java technologies (Spring Boot, Hibernate, Servlets, JSP) and Android application development.',
    'I am particularly passionate about designing scalable backend architectures with Golang, developing enterprise blockchain networks with Hyperledger Fabric (Go Chaincode, Fabric Gateway), and shipping end-to-end products using the MERN stack and TypeScript.',
    'I enjoy solving complex engineering challenges, diving deep into system internals, and continuously sharpening my craft around concurrency, database optimization, and clean system design.',
  ],
  socials: {
    github: 'https://github.com/ShivpujanKr-NITJsr',
    linkedin: 'https://www.linkedin.com/in/shiv-p-kumar-008003198/',
    npm: 'https://www.npmjs.com/package/yojan',
    portfolioV1: 'https://shivag-dev-portfolio.vercel.app',
  },
  stats: [
    { label: 'Full-Stack Experience', value: '3+ yrs', note: 'Production web & mobile' },
    { label: 'DSA Problems Solved', value: '900+', note: 'Strong problem solving' },
    { label: 'Public GitHub Repos', value: '55+', note: 'Go, TS, Java, MERN' },
    { label: 'HackerRank SQL', value: '5★', note: 'Gold Badge' },
  ],
  hobbies: [
    { name: 'Chess', category: 'Strategy (Indoor)' },
    { name: 'Football', category: 'Sport (Outdoor)' },
    { name: 'Sci-Fi & Adventure Movies', category: 'Cinema' },
    { name: 'Poems, Shayari & Quotes', category: 'Creative Writing' },
  ],
};

export const FOCUS_TRACKS = [
  {
    id: 'all',
    label: 'Full Stack (All)',
    fileSuffix: 'FullStack',
    headline: 'Software Engineer | Golang • MERN Stack • Java & Spring Boot • Hyperledger Fabric',
    summary:
      'Software Engineer with 3+ years of experience building scalable backend systems, full-stack web & mobile applications, and distributed software solutions across Golang, MERN Stack, TypeScript/NestJS, Java/Spring Boot, and Hyperledger Fabric.',
    skillOrder: ['Languages', 'Backend', 'Frontend', 'Blockchain', 'Databases', 'DevOps & Cloud', 'CS Core'],
    keywords: [],
  },
  {
    id: 'golang',
    label: 'Golang Developer',
    fileSuffix: 'Golang',
    headline: 'Golang & Backend Engineer | Distributed Systems • REST APIs • Hyperledger Fabric',
    summary:
      'Backend-focused Software Engineer specializing in Golang, concurrent RESTful APIs, microservices, and enterprise distributed systems with Hyperledger Fabric (Go Chaincode, Fabric Gateway). Experienced across PostgreSQL, MySQL, CouchDB, Redis/KeyDB, Docker, AWS, and production web integrations.',
    skillOrder: ['Languages', 'Backend', 'Blockchain', 'Databases', 'DevOps & Cloud', 'CS Core', 'Frontend'],
    keywords: ['go', 'golang', 'gin', 'chaincode', 'fabric', 'rest', 'api', 'backend', 'microservices', 'couchdb', 'redis', 'keydb', 'postgres', 'docker', 'aws'],
  },
  {
    id: 'mern',
    label: 'MERN Stack',
    fileSuffix: 'MERN',
    headline: 'MERN & Full Stack Developer | TypeScript • React • Next.js • Node.js • NestJS',
    summary:
      'Full Stack Software Engineer with 3+ years of production experience delivering end-to-end web and mobile applications using React.js, Next.js, React Native, TypeScript, Node.js, Express.js, NestJS, MongoDB, PostgreSQL, and MySQL with AWS & CI/CD.',
    skillOrder: ['Frontend', 'Backend', 'Languages', 'Databases', 'DevOps & Cloud', 'CS Core', 'Blockchain'],
    keywords: ['mern', 'react', 'next', 'node', 'express', 'nest', 'typescript', 'javascript', 'mongo', 'redux', 'websocket', 'tailwind', 'razorpay', 'vite', 'npm'],
  },
  {
    id: 'java',
    label: 'Java & Spring Boot',
    fileSuffix: 'Java',
    headline: 'Java Backend Engineer | Spring Boot • Hibernate • REST APIs • SQL • Android',
    summary:
      'Software Engineer with strong server-side Java experience in Spring Boot, Spring Data JPA, Hibernate, Servlets, JSP, and Android development — backed by 900+ DSA problems solved, 5-Star HackerRank SQL, relational database optimization (MySQL, PostgreSQL), and scalable microservices architecture.',
    skillOrder: ['Languages', 'Backend', 'Databases', 'CS Core', 'DevOps & Cloud', 'Frontend', 'Blockchain'],
    keywords: ['java', 'spring', 'hibernate', 'jpa', 'servlet', 'jsp', 'android', 'mysql', 'postgresql', 'sql', 'rest', 'backend', 'microservices', 'dsa', 'postman'],
  },
  {
    id: 'blockchain',
    label: 'Blockchain / HLF',
    fileSuffix: 'Blockchain',
    headline: 'Blockchain & Golang Engineer | Hyperledger Fabric • Go Chaincode • Fabric Gateway',
    summary:
      'Software Engineer focused on enterprise permissioned blockchain solutions using Hyperledger Fabric, Go Chaincode, Fabric Gateway, CouchDB, and RESTful backend services. Hands-on building multi-organization land registry networks with RBAC, React.js frontends, and verifiable audit trails.',
    skillOrder: ['Blockchain', 'Languages', 'Backend', 'Databases', 'DevOps & Cloud', 'Frontend', 'CS Core'],
    keywords: ['hyperledger', 'fabric', 'chaincode', 'blockchain', 'ledger', 'couchdb', 'gateway', 'go', 'golang', 'smart contract', 'rbac', 'rest'],
  },
];

export const EXPERIENCE = [
  {
    id: 'anventolabs',
    company: 'AnventoLabs (Anvento IT Pvt. Ltd.)',
    role: 'AI Engineer / Full Stack & Golang Developer',
    period: 'April 2026 — Present',
    location: 'Mohali, Chandigarh, India',
    type: 'Full-time',
    current: true,
    visible: true,
    tracks: ['golang', 'mern', 'blockchain', 'java'],
    summary:
      'Building production full-stack applications and backend integrations for GameLiftMedia — AdOps.',
    highlights: [
      {
        project: 'GameLiftMedia — AdOps Application',
        points: [
          'Developing modular, maintainable UI features with React Hooks, Functional Components, and Redux/Context API.',
          'Integrating REST APIs and real-time data pipelines alongside Python and AWS Lambda services.',
          'Driving performance optimization, debugging, and complex UI/UX workflows for production traffic.',
          'Collaborating closely with backend, QA, and product teams to ship reliable releases.',
        ],
      },
    ],
    subtleNote:
      'Ongoing focus (work in progress): Golang backend development, REST APIs, and Hyperledger Fabric (Go Chaincode, Fabric Gateway).',
    tags: ['React.js', 'Redux', 'REST APIs', 'Python', 'AWS Lambda', 'Golang (WIP)', 'Hyperledger Fabric (WIP)'],
  },
  {
    id: 'gbtech',
    company: 'GBTECH SERVICE',
    role: 'MERN Stack / Full Stack Developer',
    period: 'December 2023 — March 2026',
    location: 'Kolkata, India',
    type: 'Full-time',
    current: false,
    visible: true,
    tracks: ['mern', 'golang', 'java'],
    summary:
      'Delivered scalable web portals and cross-platform healthcare mobile apps using TypeScript, NestJS, React, and React Native.',
    highlights: [
      {
        project: 'NexCaliber Portal (Admin & Member Portal, NexCaliber Web — TypeScript, NestJS)',
        points: [
          'Developed and integrated backend report generation features and designed admin portal report UI.',
          'Implemented REST APIs and integrated multiple features across the full system.',
          'Problem-solved and implemented data masking features for compliance.',
          'Led bug-fixing efforts to significantly improve performance and stability.',
        ],
      },
      {
        project: 'NexCal Enrollment Microsite & IDR NexCaliber Portal (TypeScript)',
        points: [
          'Implemented an advanced PDF viewer with interactive tools.',
          'Engineered filters with union/intersection logic, optimizing data retrieval and UX.',
        ],
      },
      {
        project: 'ENTIRA Clinic Frontend',
        points: ['Contributed to UI development and added new production features.'],
      },
      {
        project: 'Mobile Application | Senior React Native Developer | Healthcare Domain',
        points: [
          '2+ years hands-on React Native building cross-platform healthcare applications.',
          'Expertise in React Hooks, Redux/Context API, modular architecture, REST APIs, real-time data, and secure authentication.',
          'Familiar with HIPAA-compliant practices, data security standards, and performance optimization.',
        ],
      },
    ],
    tags: ['TypeScript', 'NestJS', 'React.js', 'React Native', 'MERN Stack', 'REST APIs', 'HIPAA'],
  },
  {
    id: 'sharpnertech',
    company: 'SharpnerTech',
    role: 'MERN Stack Developer Trainee (Remote)',
    period: 'January 2023 — December 2023',
    location: 'Kolkata, India',
    type: 'Training & Build',
    current: false,
    visible: true,
    tracks: ['mern', 'java'],
    summary:
      'Built production-style full-stack apps with real-time messaging, cloud deployments, CI/CD, and payment integrations.',
    highlights: [
      {
        project: 'Real-Time Group Chat App',
        points: [
          'User authentication, admin-controlled groups, and WebSocket live messaging.',
          'Multimedia storage on AWS S3; deployed on AWS EC2, RDS, NGINX, and Jenkins automated CI/CD.',
          'Used MySQL (Sequelize ORM) for relational data and MongoDB for sessions/metadata.',
        ],
      },
      {
        project: 'Expense Tracker App',
        points: [
          'Expense management with auth, leaderboard, and Razorpay API premium subscriptions.',
          'Built with MongoDB (Mongoose), Bootstrap, and modular service-based architecture.',
        ],
      },
    ],
    tags: ['Node.js', 'Express.js', 'WebSocket', 'MySQL', 'MongoDB', 'AWS EC2/S3/RDS', 'Jenkins', 'Razorpay'],
  },
  {
    id: 'freelancing',
    company: 'Freelancing',
    role: 'Full Stack Developer',
    period: 'December 2019 — Present',
    location: 'Remote, India',
    type: 'Freelance',
    current: true,
    visible: true,
    tracks: ['golang', 'mern', 'java', 'blockchain'],
    summary:
      'Partnering with clients to architect backends, optimize databases, automate deployments, and solve production issues.',
    highlights: [
      {
        project: 'Backend, Microservices & DevOps Engagements',
        points: [
          'Developed scalable MERN / Java / Spring Boot / Python backends with secure REST APIs and auth.',
          'Built an E-commerce web application in a microservices architecture including its frontend.',
          'Optimized MySQL, PostgreSQL, and MongoDB queries and resolved production-level issues.',
          'Managed deployments and CI/CD pipelines using AWS, Jenkins, Linux, and Python scripting.',
        ],
      },
    ],
    tags: ['MERN', 'Spring Boot', 'Python', 'PostgreSQL', 'AWS', 'Jenkins', 'Linux', 'Microservices'],
  },
  {
    id: 'kec',
    company: 'KEC Private International Limited',
    role: 'Civil Engineer',
    period: 'March 2022 — December 2022',
    location: 'India',
    type: 'Engineering',
    current: false,
    visible: true,
    tracks: ['java'],
    summary:
      'Gained hands-on field engineering experience while simultaneously solving ~900–1000 DSA problems and transitioning into software engineering.',
    highlights: [
      {
        project: 'Engineering & Self-Taught CS Transition',
        points: [
          'Contributed to civil engineering project operations before pivoting full-time to software.',
          'Built Android apps in Java/Android Studio and mastered Core CS, DSA, and backend fundamentals.',
        ],
      },
    ],
    tags: ['DSA', 'Java', 'Android Studio', 'Problem Solving'],
  },
];

export const EDUCATION = [
  {
    degree: 'B.Tech. in Civil Engineering',
    school: 'National Institute of Technology Jamshedpur',
    location: 'Jharkhand, India',
    period: 'July 2018 — June 2022',
    highlight: 'Premier Institute of National Importance',
  },
  {
    degree: 'JAC Sr. Secondary School (PCM + Computer Science)',
    school: 'Govt Girls +2 High School, Bariatu',
    location: 'Ranchi, India',
    period: 'Oct 2016 — May 2018',
    highlight: 'Science & Computer Science focus',
  },
  {
    degree: 'Matriculation',
    school: '+2 Model School Birni, Palaunjia',
    location: 'Giridih, Jharkhand',
    period: 'May 2015 — April 2016',
    highlight: 'Foundation in Mathematics & Science',
  },
];

export const SKILL_CATEGORIES = [
  'All',
  'Languages',
  'Backend',
  'Frontend',
  'Blockchain',
  'Databases',
  'DevOps & Cloud',
  'CS Core',
];

export const SKILLS = [
  { name: 'Go (Golang)', category: 'Languages', level: 'Core', detail: 'Concurrent services, Gin, REST APIs' },
  { name: 'TypeScript', category: 'Languages', level: 'Expert', detail: 'NestJS, React, Next.js, npm tooling' },
  { name: 'JavaScript (ES6+)', category: 'Languages', level: 'Expert', detail: 'Full-stack async systems & CLI tools' },
  { name: 'Java', category: 'Languages', level: 'Strong', detail: 'Spring Boot, Hibernate, Servlets, JSP' },
  { name: 'C++', category: 'Languages', level: 'Strong', detail: 'DSA & competitive problem solving' },
  { name: 'Python', category: 'Languages', level: 'Strong', detail: 'AWS Lambda, scripting, automation' },
  { name: 'SQL', category: 'Languages', level: 'Expert', detail: '5★ HackerRank, query optimization' },

  { name: 'Gin (Golang)', category: 'Backend', level: 'Core', detail: 'High-throughput HTTP APIs' },
  { name: 'Node.js & Express.js', category: 'Backend', level: 'Expert', detail: 'JWT, WebSockets, modular APIs' },
  { name: 'NestJS', category: 'Backend', level: 'Strong', detail: 'Enterprise TypeScript backends' },
  { name: 'Spring Boot & Hibernate', category: 'Backend', level: 'Strong', detail: 'REST APIs, JPA, ORM mapping' },
  { name: 'Microservices & REST', category: 'Backend', level: 'Expert', detail: 'Auth, RBAC, data masking, reporting' },

  { name: 'React.js', category: 'Frontend', level: 'Expert', detail: 'Hooks, Redux/Context, perf tuning' },
  { name: 'Next.js', category: 'Frontend', level: 'Strong', detail: 'SSR/SSG/CSR/ISR web apps' },
  { name: 'React Native', category: 'Frontend', level: 'Strong', detail: '2+ yrs healthcare cross-platform apps' },
  { name: 'Tailwind & Bootstrap', category: 'Frontend', level: 'Expert', detail: 'Responsive design systems' },
  { name: 'HTML5 & CSS3', category: 'Frontend', level: 'Expert', detail: 'Accessible, modern web UI' },

  { name: 'Hyperledger Fabric', category: 'Blockchain', level: 'Focus', detail: 'Permissioned enterprise networks' },
  { name: 'Go Chaincode', category: 'Blockchain', level: 'Focus', detail: 'Smart contracts & asset lifecycle' },
  { name: 'Fabric Gateway', category: 'Blockchain', level: 'Focus', detail: 'Secure ledger interaction APIs' },
  { name: 'Distributed Ledger Tech', category: 'Blockchain', level: 'Focus', detail: 'Multi-org consensus & CouchDB' },

  { name: 'PostgreSQL', category: 'Databases', level: 'Strong', detail: 'Schema design & tuning' },
  { name: 'MySQL', category: 'Databases', level: 'Expert', detail: 'Sequelize, JPA, relational modeling' },
  { name: 'MongoDB', category: 'Databases', level: 'Expert', detail: 'Mongoose, document pipelines' },
  { name: 'CouchDB', category: 'Databases', level: 'Strong', detail: 'Hyperledger Fabric state DB' },
  { name: 'Redis & KeyDB', category: 'Databases', level: 'Strong', detail: 'Caching & low-latency lookups' },

  { name: 'Docker', category: 'DevOps & Cloud', level: 'Strong', detail: 'Containerized dev & deployments' },
  { name: 'AWS (EC2, S3, RDS, Lambda)', category: 'DevOps & Cloud', level: 'Strong', detail: 'Cloud compute, storage & serverless' },
  { name: 'Jenkins & CI/CD', category: 'DevOps & Cloud', level: 'Strong', detail: 'Automated build & release pipelines' },
  { name: 'Linux & NGINX', category: 'DevOps & Cloud', level: 'Strong', detail: 'Reverse proxy, servers, shell' },
  { name: 'Git, GitHub & Postman', category: 'DevOps & Cloud', level: 'Expert', detail: 'Version control & API testing' },

  { name: 'Data Structures & Algorithms', category: 'CS Core', level: 'Expert', detail: '~900 problems solved' },
  { name: 'System Design', category: 'CS Core', level: 'Strong', detail: 'Scalable APIs & distributed flows' },
  { name: 'Concurrency & OOP', category: 'CS Core', level: 'Strong', detail: 'Goroutines, clean patterns' },
  { name: 'DBMS', category: 'CS Core', level: 'Expert', detail: 'Indexing, transactions, normalization' },
];

export const PROJECT_CATEGORIES = [
  'All',
  'Blockchain & Go',
  'Full Stack',
  'Tools & npm',
  'Mobile & Java',
];

export const PROJECTS = [
  {
    id: 'land-registry-hlf',
    title: 'Land Registry — Hyperledger Fabric',
    category: 'Blockchain & Go',
    tracks: ['golang', 'blockchain', 'mern'],
    visible: true,
    featured: true,
    mediaType: 'video',
    videoSrc: '/media/land-registry-demo.mp4',
    imageSrc: '',
    shortDesc:
      'Permissioned blockchain land registry with Go Chaincode, Fabric Gateway, CouchDB, REST APIs, and React frontend.',
    description:
      'Developed a blockchain-based Land Registry Management System using Hyperledger Fabric, Golang, and React.js to deliver secure, transparent, and tamper-resistant land ownership management. The permissioned network models state authorities and land operators as separate organizations for controlled access and trusted transaction processing.',
    highlights: [
      'Custom Go Chaincode smart contracts for land registration, ownership transfers, and record verification.',
      'Integrated Hyperledger Fabric Gateway for ledger interaction with CouchDB as the world-state database.',
      'Separate relational database for application-level metadata paired with role-based access control (RBAC) REST services.',
      'Interactive React.js web interface backed by verifiable immutable audit trails.',
    ],
    tags: ['Hyperledger Fabric', 'Golang', 'Go Chaincode', 'CouchDB', 'React.js', 'REST API'],
    links: [
      {
        type: 'github',
        label: 'GitHub',
        url: 'https://github.com/ShivpujanKr-NITJsr/land_registery_hlf',
      },
    ],
  },
  {
    id: 'yojan-router',
    title: 'Yojan — CLI + Vite Router Plugin',
    category: 'Tools & npm',
    tracks: ['mern'],
    visible: true,
    featured: true,
    mediaType: 'image',
    imageSrc: '',
    shortDesc:
      'Published open-source npm package (v1.0.41) generating dynamic routes for Vite with SSR/SSG/CSR/ISR support.',
    description:
      'Developed and published `yojan` (`yojan-router`) on npm — a powerful Vite plugin and CLI tool that scans source pages (like `src/pages`) and auto-generates dynamic route maps with Next.js-style route grouping, eliminating boilerplate and accelerating developer workflows.',
    highlights: [
      'Published on npm (v1.0.41) with documentation and open-source support.',
      'Supports SSR, SSG, CSR, and ISR distinctions, file watchers, and code generation.',
      'Clean plugin architecture built with TypeScript and JavaScript (ESM/CLI).',
    ],
    tags: ['TypeScript', 'JavaScript', 'Vite Plugin', 'CLI Tooling', 'npm', 'Codegen'],
    links: [
      {
        type: 'github',
        label: 'GitHub',
        url: 'https://github.com/ShivpujanKr-NITJsr/yojan',
      },
      {
        type: 'npm',
        label: 'npm Package',
        url: 'https://www.npmjs.com/package/yojan',
      },
    ],
  },
  {
    id: 'smart-notes-ai',
    title: 'Smart Notes AI Dashboard',
    category: 'Full Stack',
    tracks: ['mern'],
    visible: true,
    featured: true,
    mediaType: 'image',
    imageSrc: '',
    shortDesc:
      'Full-stack notes dashboard powered by OpenAI API for automatic note summaries and smart tag suggestions.',
    description:
      'A sleek full-stack Notes Dashboard enhanced with OpenAI API integration to automatically generate concise summaries and contextual tag suggestions, backed by MongoDB persistence.',
    highlights: [
      'AI-powered auto summary and intelligent tag generation via OpenAI API.',
      'RESTful Node.js + Express.js backend with MongoDB data persistence.',
      'Deployed live on Vercel for instant access.',
    ],
    tags: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'OpenAI API'],
    links: [
      {
        type: 'github',
        label: 'GitHub',
        url: 'https://github.com/ShivpujanKr-NITJsr/notes-dashboard-app',
      },
      {
        type: 'live',
        label: 'Live Demo',
        url: 'https://notes-dashboard-app.vercel.app',
      },
    ],
  },
  {
    id: 'next-ts-project',
    title: 'Next-Ts Marketing Web App',
    category: 'Full Stack',
    tracks: ['mern'],
    visible: true,
    featured: false,
    mediaType: 'image',
    imageSrc: '',
    shortDesc:
      'Responsive modern marketing website built with Next.js, TypeScript, and Tailwind CSS, deployed on Vercel.',
    description:
      'Designed and built a fast, SEO-friendly marketing web application using Next.js, TypeScript, React, and Tailwind CSS with responsive layouts and production Vercel deployment.',
    highlights: [
      'Type-safe Next.js component architecture with Tailwind CSS styling.',
      'Fast static/optimized rendering hosted on Vercel.',
    ],
    tags: ['Next.js', 'TypeScript', 'Tailwind CSS', 'React.js', 'Vercel'],
    links: [
      {
        type: 'github',
        label: 'GitHub',
        url: 'https://github.com/ShivpujanKr-NITJsr/next-ts-project',
      },
      {
        type: 'live',
        label: 'Live Site',
        url: 'https://next-ts-project-lake.vercel.app',
      },
    ],
  },
  {
    id: 'notes-you-make',
    title: 'Notes You Make — Android App',
    category: 'Mobile & Java',
    tracks: ['java'],
    visible: true,
    featured: true,
    mediaType: 'image',
    imageSrc: '/media/nymss.png',
    shortDesc:
      'Published Play Store Android app for notes, folders, drawing/painting, floating window, and PDF screenshot export.',
    description:
      'Native Android note-taking application built from scratch in Java and Android Studio. Includes folder organization, read mode, canvas drawing/painting, floating overlay window with opacity controls, screenshot sorting, and PDF export.',
    highlights: [
      'Published on Google Play Store for Android devices.',
      'Custom drawing/painting canvas, folder management, and settings menu.',
      'Floating window utility with adjustable opacity and screenshot-to-PDF export.',
    ],
    tags: ['Java', 'Android Studio', 'Mobile App', 'PDF Export'],
    links: [
      {
        type: 'playstore',
        label: 'Play Store',
        url: 'https://play.google.com/store/apps/details?id=com.spnkowncomp.notesyoumake&pcampaignid=web_share',
      },
    ],
  },
  {
    id: 'group-chat-app',
    title: 'Real-Time Group Chat App',
    category: 'Full Stack',
    tracks: ['mern', 'golang', 'java'],
    visible: true,
    featured: false,
    mediaType: 'image',
    imageSrc: '/media/groupchatss.png',
    shortDesc:
      'WebSocket group messaging platform with JWT auth, admin controls, AWS S3 media, MySQL, and Jenkins CI/CD.',
    description:
      'Real-time group chat platform supporting user authentication, admin-controlled rooms, live WebSocket messaging, and multimedia sharing via AWS S3. Deployed on AWS EC2, RDS, and NGINX with automated Jenkins CI/CD.',
    highlights: [
      'Low-latency live communication with WebSockets and bcrypt/JWT auth.',
      'Hybrid persistence using MySQL (Sequelize ORM) and MongoDB.',
      'Full cloud deployment on AWS EC2, S3, RDS, NGINX & Jenkins CI/CD.',
    ],
    tags: ['Node.js', 'WebSocket', 'MySQL', 'AWS S3/EC2', 'Sequelize', 'Jenkins'],
    links: [
      {
        type: 'github',
        label: 'GitHub',
        url: 'https://github.com/ShivpujanKr-NITJsr/GroupChatApp',
      },
    ],
  },
  {
    id: 'expense-tracker',
    title: 'Expense Tracker App (NoSQL)',
    category: 'Full Stack',
    tracks: ['mern'],
    visible: true,
    featured: false,
    mediaType: 'image',
    imageSrc: '/media/expensetrackerss.png',
    shortDesc:
      'Personal finance tracker featuring analytics, leaderboard, JWT auth, MongoDB, and Razorpay subscriptions.',
    description:
      'Full-featured expense management platform helping users track spending, view trends, unlock premium features via Razorpay API, and compete on a savings leaderboard with MongoDB + Mongoose persistence.',
    highlights: [
      'Razorpay payment gateway integration for seamless premium unlocks.',
      'User leaderboards, analytics views, and modular service architecture.',
    ],
    tags: ['Node.js', 'Express.js', 'MongoDB', 'Mongoose', 'Razorpay', 'Bootstrap'],
    links: [
      {
        type: 'github',
        label: 'GitHub',
        url: 'https://github.com/ShivpujanKr-NITJsr/NoSqlExpenseTrackerApp',
      },
    ],
  },
  {
    id: 'golang-students-api',
    title: 'Golang Students REST API',
    category: 'Blockchain & Go',
    tracks: ['golang', 'blockchain'],
    visible: true,
    featured: false,
    mediaType: 'image',
    imageSrc: '',
    shortDesc:
      'Clean RESTful backend service written in Go exploring idiomatic routing, handlers, and persistence.',
    description:
      'Backend API service crafted in Golang focusing on idiomatic project structure, clean HTTP handlers, request validation, and maintainable REST endpoint design.',
    highlights: [
      'Clean idiomatic Go HTTP service architecture.',
      'Part of ongoing Go backend & systems engineering portfolio.',
    ],
    tags: ['Go (Golang)', 'REST API', 'Backend'],
    links: [
      {
        type: 'github',
        label: 'GitHub',
        url: 'https://github.com/ShivpujanKr-NITJsr/golang_students_api',
      },
    ],
  },
  {
    id: 'shirt-shop-react',
    title: 'Shirt Shop Order App',
    category: 'Full Stack',
    tracks: ['mern'],
    visible: true,
    featured: false,
    mediaType: 'image',
    imageSrc: '/media/reacttshirtss.png',
    shortDesc:
      'Responsive React app for browsing apparel designs, selecting sizes/quantities, and managing orders.',
    description:
      'React-based ordering application enabling users to browse shirt designs, configure sizes and quantities, authenticate, track orders, and manage inventory cleanly.',
    highlights: [
      'Intuitive cart, size selection, and order management workflow.',
      'Clean responsive React component architecture.',
    ],
    tags: ['React.js', 'JavaScript', 'CSS3'],
    links: [
      {
        type: 'github',
        label: 'GitHub',
        url: 'https://github.com/ShivpujanKr-NITJsr/React-Shirt-Shop-order-App',
      },
    ],
  },
  {
    id: 'spring-boot-rest-api',
    title: 'Spring Boot JPA REST API',
    category: 'Mobile & Java',
    tracks: ['java'],
    visible: true,
    featured: false,
    mediaType: 'image',
    imageSrc: '/media/springapiss.png',
    shortDesc:
      'Java Spring Boot RESTful APIs built with JPA and MySQL, thoroughly tested using Postman.',
    description:
      'Demonstrates clean server-side Java engineering with Spring Boot, Spring Data JPA, and MySQL — implementing full CRUD REST endpoints, entity relationships, and Postman API verification.',
    highlights: [
      'Layered Controller / Service / Repository Spring Boot architecture.',
      'Verified REST endpoints with Postman test suites.',
    ],
    tags: ['Java', 'Spring Boot', 'JPA', 'MySQL', 'Postman'],
    links: [
      {
        type: 'github',
        label: 'GitHub',
        url: 'https://github.com/ShivpujanKr-NITJsr/RestApiUsingSpringBootJpaMysql',
      },
    ],
  },
];

export const ACHIEVEMENTS = [
  {
    title: 'JCECEB — 4th General Rank',
    detail: 'Secured 4th rank across the state engineering entrance examination.',
    badge: 'Rank #4',
  },
  {
    title: 'JEE Advanced Qualified',
    detail: 'Cleared JEE Advanced in the very first attempt.',
    badge: '1st Attempt',
  },
  {
    title: 'Akanksha 40 Fellowship Exam 2016',
    detail: 'Achieved State Rank 2 (Prelims) and State Rank 5 (Mains).',
    badge: 'State Rank 2 & 5',
  },
  {
    title: 'HackerRank 5-Star SQL Badge',
    detail: 'Demonstrated strong mastery of relational queries, joins, and optimizations.',
    badge: '5★ Gold',
  },
  {
    title: '900+ DSA Problems Solved',
    detail: 'Consistent problem-solving track record across core data structures and algorithms.',
    badge: '900+ Solved',
  },
  {
    title: 'Backend Certified — SharpnerTech',
    detail: 'Certified for completing intensive backend engineering & cloud deployment training.',
    badge: 'Certified',
  },
];

export const TERMINAL_TABS = {
  'profile.go': `package engineer

type Developer struct {
    Name     string
    Role     string
    Company  string
    AlmaMater string
    Focus    []string
}

func Shivpujan() Developer {
    return Developer{
        Name:      "Shivpujan Kumar",
        Role:      "Software Engineer",
        Company:   "AnventoLabs (Mohali, India)",
        AlmaMater: "NIT Jamshedpur (B.Tech '22)",
        Focus: []string{
            "Golang & RESTful Microservices",
            "MERN Stack / TypeScript / NestJS",
            "Hyperledger Fabric (Go Chaincode)",
            "Java & Spring Boot",
        },
    }
}`,
  'stack.json': `{
  "languages": ["Go", "TypeScript", "JavaScript", "Java", "C++", "Python", "SQL"],
  "backend": ["Gin", "Node.js", "Express", "NestJS", "Spring Boot", "Hibernate"],
  "frontend": ["React", "Next.js", "React Native", "Tailwind CSS"],
  "blockchain": ["Hyperledger Fabric", "Go Chaincode", "Fabric Gateway"],
  "databases": ["PostgreSQL", "MySQL", "MongoDB", "CouchDB", "Redis", "KeyDB"],
  "cloud": ["AWS (EC2/S3/RDS/Lambda)", "Docker", "Jenkins", "Linux", "NGINX"]
}`,
  'milestones.sh': `$ whoami --highlights
✔ 3+ yrs shipping production web & healthcare mobile apps
✔ Published open-source Vite plugin: npm i yojan
✔ Built Land Registry on Hyperledger Fabric (Go Chaincode)
✔ Published Android app "Notes You Make" on Play Store
✔ Solved ~900 DSA problems | 5★ HackerRank SQL
✔ JCECEB State Rank #4 | JEE Advanced (1st attempt)`,
};
