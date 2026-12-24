import mongoose from 'mongoose';
import { pathToFileURL } from 'node:url';
import User from '../models/User.js';
import Job from '../models/Job.js';
import Application from '../models/Application.js';
import { connectDB } from '../config/db.js';

const DEMO_PASSWORD = 'password123';
const daysAgo = (days) => new Date(Date.now() - days * 86_400_000);

const employers = [
  {
    key: 'sarah',
    name: 'Sarah Lin',
    email: 'sarah@acme.dev',
    headline: 'Talent lead at Acme Labs',
    location: 'San Francisco, CA',
    companyName: 'Acme Labs',
    companyWebsite: 'https://acmelabs.example.com',
    companySize: '51–200 people',
    companyIndustry: 'Product & AI',
    companyAbout:
      'Acme Labs is a small product studio building thoughtful tools for modern teams. We prototype fast, care deeply about craft, and ship work we are proud of. Our team is remote-friendly with a home base in San Francisco.',
    website: 'https://acmelabs.example.com',
  },
  {
    key: 'marcus',
    name: 'Marcus Reed',
    email: 'talent@northwind.dev',
    headline: 'People lead at Northwind',
    location: 'Austin, TX',
    companyName: 'Northwind',
    companyWebsite: 'https://northwind.example.com',
    companySize: '201–500 people',
    companyIndustry: 'Logistics technology',
    companyAbout:
      'Northwind builds the operating system for modern freight. We help thousands of carriers move goods with less friction and fewer spreadsheets. Our engineers work across a reliable, event-driven platform.',
    website: 'https://northwind.example.com',
  },
  {
    key: 'aisha',
    name: 'Aisha Patel',
    email: 'people@lumenhealth.dev',
    headline: 'Recruiting at Lumen Health',
    location: 'Remote (US)',
    companyName: 'Lumen Health',
    companyWebsite: 'https://lumenhealth.example.com',
    companySize: '51–200 people',
    companyIndustry: 'Digital health',
    companyAbout:
      'Lumen Health makes care feel more human. Our patient platform helps clinicians spend less time on admin and more time with people. We are a fully remote team across the United States.',
    website: 'https://lumenhealth.example.com',
  },
  {
    key: 'jonah',
    name: 'Jonah Kim',
    email: 'hello@brightline.dev',
    headline: 'Studio partner at Brightline',
    location: 'New York, NY',
    companyName: 'Brightline Studio',
    companyWebsite: 'https://brightline.example.com',
    companySize: '11–50 people',
    companyIndustry: 'Design & branding',
    companyAbout:
      'Brightline is an independent design studio partnering with ambitious founders and cultural institutions. We believe good design is clear, useful, and a little unexpected. We work hybrid from Brooklyn.',
    website: 'https://brightline.example.com',
  },
  {
    key: 'sofia',
    name: 'Sofia Alvarez',
    email: 'jobs@orbital.dev',
    headline: 'Head of people at Orbital',
    location: 'Remote (Global)',
    companyName: 'Orbital',
    companyWebsite: 'https://orbital.example.com',
    companySize: '51–200 people',
    companyIndustry: 'Fintech',
    companyAbout:
      'Orbital is rebuilding global payments for internet businesses. We are remote-first, async by default, and obsessed with making money movement feel instant and invisible.',
    website: 'https://orbital.example.com',
  },
];

const seekers = [
  {
    key: 'alex',
    name: 'Alex Morgan',
    email: 'alex@demo.dev',
    headline: 'Frontend engineer building fast, accessible interfaces',
    location: 'San Francisco, CA',
    experienceYears: 5,
    skills: ['React', 'TypeScript', 'Next.js', 'Tailwind CSS', 'JavaScript', 'GraphQL', 'Figma'],
    website: 'https://alexmorgan.example.com',
    resumeUrl: 'https://alexmorgan.example.com/resume.pdf',
    bio: 'I turn complex product ideas into calm, fast interfaces. Five years across early-stage startups and design systems, with a soft spot for accessibility and performance.',
  },
  {
    key: 'priya',
    name: 'Priya Raman',
    email: 'priya@demo.dev',
    headline: 'Product designer focused on research and systems',
    location: 'Austin, TX',
    experienceYears: 4,
    skills: ['Figma', 'UI Design', 'UX Research', 'Prototyping', 'Design Systems', 'HTML/CSS'],
    website: 'https://priyaraman.example.com',
    resumeUrl: 'https://priyaraman.example.com/resume.pdf',
    bio: 'Product designer who starts with the problem and ends with a system. I enjoy maker weeks, usability testing, and making complicated flows feel obvious.',
  },
  {
    key: 'marco',
    name: 'Marco Silva',
    email: 'marco@demo.dev',
    headline: 'Backend engineer working on reliable Node.js systems',
    location: 'Austin, TX',
    experienceYears: 6,
    skills: ['Node.js', 'Express', 'MongoDB', 'PostgreSQL', 'AWS', 'Docker', 'REST APIs', 'TypeScript'],
    website: 'https://marcosilva.example.com',
    resumeUrl: 'https://marcosilva.example.com/resume.pdf',
    bio: 'Six years building APIs and data pipelines that stay up. I like boring infrastructure, clear contracts, and tests that actually catch things.',
  },
  {
    key: 'elena',
    name: 'Elena Petrova',
    email: 'elena@demo.dev',
    headline: 'Machine learning engineer with an NLP focus',
    location: 'Remote (US)',
    experienceYears: 3,
    skills: ['Python', 'SQL', 'PyTorch', 'Pandas', 'NLP', 'Machine Learning', 'Tableau'],
    website: 'https://elenapetrova.example.com',
    resumeUrl: 'https://elenapetrova.example.com/resume.pdf',
    bio: 'I build models that make text useful — search, summarization, and classification. Previously a data analyst, so I care as much about the question as the model.',
  },
];

const jobs = [
  {
    employerKey: 'sarah',
    title: 'Senior Frontend Engineer',
    location: 'San Francisco, CA',
    remote: false,
    type: 'Full-time',
    level: 'Senior',
    minExperience: 4,
    salaryMin: 140000,
    salaryMax: 180000,
    posted: 1,
    featured: true,
    skills: ['React', 'TypeScript', 'Next.js', 'GraphQL', 'Tailwind CSS'],
    description:
      'Acme Labs is looking for a senior frontend engineer to lead the craft of our product surfaces. You will work closely with design and product to turn ambiguous ideas into polished, accessible experiences that feel effortless.\n\nThis is a hands-on role. You will own features end to end, raise the bar on code quality, and help shape our frontend platform as the team grows. We care about shipping small, learning fast, and keeping the product calm.',
    responsibilities: [
      'Lead frontend design and implementation for core product areas',
      'Partner with designers to turn prototypes into production UI',
      'Improve performance, accessibility, and design-system consistency',
      'Mentor engineers through thoughtful code review and pairing',
      'Help define frontend architecture and testing practices',
    ],
    requirements: [
      '5+ years building production web applications',
      'Deep experience with React and TypeScript',
      'A strong eye for interaction detail and accessibility',
      'Comfort working with design systems and component APIs',
      'Clear written communication in a small, collaborative team',
    ],
  },
  {
    employerKey: 'sarah',
    title: 'Product Designer',
    location: 'Remote (US)',
    remote: true,
    type: 'Full-time',
    level: 'Mid level',
    minExperience: 3,
    salaryMin: 110000,
    salaryMax: 145000,
    posted: 2,
    skills: ['Figma', 'UI Design', 'UX Research', 'Prototyping', 'Design Systems'],
    description:
      'We are hiring a product designer to shape how teams experience Acme. You will own problems from early research through polished interface design, working in tight loops with engineering and product.\n\nOur design team is small and opinionated about craft, but we are not precious about ideas. The best one wins. You will have real ownership over a product area and the space to test bold directions.',
    responsibilities: [
      'Lead design for a core product area from concept to launch',
      'Run lightweight research and usability sessions',
      'Create flows, wireframes, and high-fidelity prototypes in Figma',
      'Contribute to and maintain our design system',
      'Present work clearly and incorporate feedback with grace',
    ],
    requirements: [
      '3+ years designing digital products',
      'A portfolio showing end-to-end product thinking',
      'Strong interaction and visual design fundamentals',
      'Comfort with ambiguity and rapid iteration',
      'Experience collaborating closely with engineers',
    ],
  },
  {
    employerKey: 'sarah',
    title: 'Full Stack Engineer',
    location: 'San Francisco, CA',
    remote: false,
    type: 'Full-time',
    level: 'Mid level',
    minExperience: 2,
    salaryMin: 120000,
    salaryMax: 160000,
    posted: 4,
    skills: ['React', 'Node.js', 'PostgreSQL', 'AWS', 'TypeScript'],
    description:
      'Join a small, senior team shipping product across the stack. You will move between React interfaces, Node services, and the data model that connects them — with enough context to make good decisions and enough autonomy to act on them.\n\nWe are looking for engineers who enjoy the whole path from an unclear ticket to a clean release. You do not need to be an expert in every layer, but you should be curious about all of them.',
    responsibilities: [
      'Build features across React, Node.js, and PostgreSQL',
      'Design pragmatic APIs and data models',
      'Write tests for the paths that matter',
      'Deploy and observe services on AWS',
      'Collaborate with design and product in weekly cycles',
    ],
    requirements: [
      '2+ years of professional full-stack development',
      'Strong JavaScript or TypeScript fundamentals',
      'Experience with a modern frontend framework and relational database',
      'Comfort operating basic cloud infrastructure',
      'A bias toward shipping and learning',
    ],
  },
  {
    employerKey: 'marcus',
    title: 'Backend Engineer (Node.js)',
    location: 'Austin, TX',
    remote: true,
    type: 'Full-time',
    level: 'Mid level',
    minExperience: 3,
    salaryMin: 115000,
    salaryMax: 150000,
    posted: 2,
    featured: true,
    skills: ['Node.js', 'Express', 'MongoDB', 'AWS', 'REST APIs'],
    description:
      'Northwind is looking for a backend engineer to help scale the services that power our freight platform. You will design APIs, improve reliability, and untangle the interesting problems that appear when real-world logistics meets software.\n\nOur stack is Node.js and TypeScript on AWS, with MongoDB and PostgreSQL where each fits. The team is pragmatic, test-driven, and serious about production health without being dramatic about it.',
    responsibilities: [
      'Design and build APIs used by internal and customer-facing apps',
      'Improve service reliability, observability, and performance',
      'Model data for a fast-growing logistics domain',
      'Review code and share ownership of production systems',
      'Work with operations teams to understand real workflows',
    ],
    requirements: [
      '3+ years building backend services in Node.js',
      'Strong grasp of API design, data modeling, and testing',
      'Experience with MongoDB or a relational database',
      'Comfort with AWS and container-based deployment',
      'Clear communication in a distributed team',
    ],
  },
  {
    employerKey: 'marcus',
    title: 'Data Analyst',
    location: 'Austin, TX',
    remote: false,
    type: 'Full-time',
    level: 'Entry level',
    minExperience: 1,
    salaryMin: 75000,
    salaryMax: 95000,
    posted: 6,
    skills: ['SQL', 'Python', 'Tableau', 'Excel', 'Data Visualization'],
    description:
      'Help Northwind make better decisions with data. You will partner with operations, product, and customer teams to answer questions, build dashboards, and turn messy data into a clear story.\n\nThis is a great role for someone early in their analytics career who wants range: one week you are digging into carrier behavior, the next you are defining a metric that shapes a roadmap.',
    responsibilities: [
      'Write SQL to answer operational and product questions',
      'Build and maintain dashboards in Tableau',
      'Clean and explore data with Python and spreadsheets',
      'Partner with stakeholders to define useful metrics',
      'Present findings clearly to non-technical teams',
    ],
    requirements: [
      '1+ year of analytics experience or a strong portfolio',
      'Confident with SQL and spreadsheets',
      'Basic Python for data analysis',
      'Curiosity and care for data quality',
      'Ability to explain findings simply',
    ],
  },
  {
    employerKey: 'marcus',
    title: 'DevOps Engineer',
    location: 'Remote (US)',
    remote: true,
    type: 'Full-time',
    level: 'Senior',
    minExperience: 5,
    salaryMin: 130000,
    salaryMax: 170000,
    posted: 3,
    skills: ['Kubernetes', 'Docker', 'Terraform', 'AWS', 'CI/CD'],
    description:
      'We are looking for a DevOps engineer to make delivery at Northwind boring in the best way. You will own the paved road from commit to production: infrastructure as code, deployments, observability, and the guardrails that keep teams moving safely.\n\nYou will work closely with backend engineers and have real authority to simplify our platform. We value automation over heroics and documentation over tribal knowledge.',
    responsibilities: [
      'Design and maintain infrastructure with Terraform on AWS',
      'Operate Kubernetes workloads and improve deployment workflows',
      'Build CI/CD pipelines that are fast and trustworthy',
      'Improve monitoring, alerting, and incident readiness',
      'Partner with engineers on reliability and cost',
    ],
    requirements: [
      '5+ years in DevOps, SRE, or platform engineering',
      'Strong experience with AWS, Docker, and Kubernetes',
      'Infrastructure-as-code experience with Terraform',
      'Fluency with CI/CD and observability tooling',
      'A calm, systematic approach to production incidents',
    ],
  },
  {
    employerKey: 'marcus',
    title: 'QA Automation Engineer',
    location: 'Austin, TX',
    remote: true,
    type: 'Contract',
    level: 'Mid level',
    minExperience: 2,
    salaryMin: 90000,
    salaryMax: 115000,
    posted: 8,
    skills: ['Cypress', 'Jest', 'TypeScript', 'CI/CD', 'Playwright'],
    description:
      'Northwind is adding a QA automation engineer to our product engineering team. You will build the test layer that lets us ship quickly with confidence, from focused component tests to end-to-end journeys across the platform.\n\nThis is a six-month contract with the option to extend. You will own test strategy for a product area, not just write scripts.',
    responsibilities: [
      'Build and maintain end-to-end tests with Cypress or Playwright',
      'Define test strategy for new and existing features',
      'Partner with engineers to make testing part of the workflow',
      'Investigate flaky tests and improve suite reliability',
      'Report on quality signals in a useful, low-noise way',
    ],
    requirements: [
      '2+ years in QA automation',
      'Hands-on experience with a modern E2E framework',
      'Comfort reading and writing TypeScript',
      'Understanding of CI/CD and test environments',
      'A product-minded approach to quality',
    ],
  },
  {
    employerKey: 'aisha',
    title: 'Mobile Engineer (React Native)',
    location: 'Remote (US)',
    remote: true,
    type: 'Full-time',
    level: 'Mid level',
    minExperience: 3,
    salaryMin: 120000,
    salaryMax: 150000,
    posted: 1,
    featured: true,
    skills: ['React Native', 'TypeScript', 'iOS', 'Android', 'REST APIs'],
    description:
      'Lumen Health is hiring a mobile engineer to help patients and clinicians get more out of every visit. You will own features in our React Native app on both platforms, from the first screen to the notification that brings someone back.\n\nWe care deeply about clarity and accessibility in healthcare software. The work is practical, high-trust, and designed to reduce stress rather than add it.',
    responsibilities: [
      'Build patient-facing features in React Native',
      'Ship to the App Store and Play Store with care',
      'Work with backend and design on API and interaction details',
      'Improve app performance, reliability, and accessibility',
      'Participate in a light on-call rotation',
    ],
    requirements: [
      '3+ years building mobile apps with React Native',
      'Strong TypeScript and component fundamentals',
      'Experience shipping to iOS and Android stores',
      'Care for accessibility and edge cases',
      'Clear communication in a remote team',
    ],
  },
  {
    employerKey: 'aisha',
    title: 'Machine Learning Engineer',
    location: 'Remote (US)',
    remote: true,
    type: 'Full-time',
    level: 'Senior',
    minExperience: 4,
    salaryMin: 150000,
    salaryMax: 190000,
    posted: 5,
    skills: ['Python', 'PyTorch', 'NLP', 'Machine Learning', 'AWS'],
    description:
      'Lumen Health is looking for an ML engineer to make clinical text easier to navigate. You will take models from notebook to production, measure what actually helps clinicians, and improve them with real feedback.\n\nYou will be our second ML hire, working alongside a data scientist and backend engineers. Expect broad ownership, honest measurement, and room to shape the roadmap.',
    responsibilities: [
      'Build and deploy NLP models for clinical text',
      'Design evaluation that reflects real clinician outcomes',
      'Own training and inference pipelines on AWS',
      'Collaborate on data quality, privacy, and safety',
      'Communicate model limits clearly to product partners',
    ],
    requirements: [
      '4+ years in machine learning or applied NLP',
      'Strong Python and PyTorch experience',
      'Experience taking models into production',
      'Sound judgment about evaluation and data quality',
      'Comfort working with sensitive health data',
    ],
  },
  {
    employerKey: 'aisha',
    title: 'Customer Success Engineer',
    location: 'Remote (US)',
    remote: true,
    type: 'Full-time',
    level: 'Entry level',
    minExperience: 2,
    salaryMin: 85000,
    salaryMax: 105000,
    posted: 9,
    skills: ['SQL', 'SaaS', 'Communication', 'Problem Solving', 'APIs'],
    description:
      'You will be the technical voice our customers rely on. Customer success engineers help clinic teams get set up, investigate tricky questions, and connect what they need back to our product team.\n\nThis role sits between support and engineering. You should enjoy debugging, explaining technical ideas simply, and noticing patterns that could become product improvements.',
    responsibilities: [
      'Onboard and support clinic teams using Lumen',
      'Investigate customer issues with SQL and our APIs',
      'Write clear help content and internal notes',
      'Surface recurring friction to product and engineering',
      'Maintain a calm, helpful tone in every interaction',
    ],
    requirements: [
      '2+ years in a customer-facing technical role',
      'Working knowledge of SQL and web APIs',
      'Excellent written communication',
      'Comfort with ambiguity and careful follow-through',
      'Interest in healthcare and product support',
    ],
  },
  {
    employerKey: 'aisha',
    title: 'Technical Writer',
    location: 'Remote (US)',
    remote: true,
    type: 'Part-time',
    level: 'Mid level',
    minExperience: 3,
    salaryMin: 60000,
    salaryMax: 85000,
    posted: 12,
    skills: ['Technical Writing', 'API Documentation', 'Markdown', 'Editing'],
    description:
      'We are looking for a part-time technical writer to make Lumen’s product and API documentation genuinely useful. You will work with engineers and customer success to turn how-it-works knowledge into clear, durable writing.\n\nThis is a flexible 20–25 hour per week role. You will own the docs experience end to end, from information architecture to the sentence on the page.',
    responsibilities: [
      'Write and maintain product and API documentation',
      'Build a simple, navigable docs structure',
      'Interview engineers and turn notes into clear guides',
      'Keep examples tested and current',
      'Improve consistency across help content',
    ],
    requirements: [
      '3+ years writing developer or product documentation',
      'Ability to read code and explain technical concepts',
      'Strong editing instincts and care for structure',
      'Experience with Markdown-based docs',
      'Self-directed work in a remote environment',
    ],
  },
  {
    employerKey: 'jonah',
    title: 'UI/UX Designer',
    location: 'New York, NY',
    remote: false,
    type: 'Full-time',
    level: 'Mid level',
    minExperience: 3,
    salaryMin: 100000,
    salaryMax: 130000,
    posted: 3,
    skills: ['Figma', 'UI Design', 'UX Research', 'Design Systems', 'Prototyping'],
    description:
      'Brightline is looking for a UI/UX designer to join our studio in Brooklyn. You will work across two or three client engagements at a time, shaping brand-led digital products from early concepts to detailed design.\n\nThe studio values range and taste. One project might be a cultural institution’s ticketing flow, another a fintech onboarding experience. You should be comfortable finding the right answer for each, not applying one house style.',
    responsibilities: [
      'Lead UI and UX design on client projects',
      'Translate brand direction into usable product systems',
      'Facilitate working sessions and design reviews',
      'Prototype ideas for testing and stakeholder buy-in',
      'Document patterns and collaborate with developers',
    ],
    requirements: [
      '3+ years in product or digital design',
      'A strong portfolio across varied industries',
      'Fluency in Figma and design systems',
      'Comfort presenting work to clients',
      'Hybrid availability in New York',
    ],
  },
  {
    employerKey: 'jonah',
    title: 'Content Strategist',
    location: 'New York, NY',
    remote: true,
    type: 'Contract',
    level: 'Mid level',
    minExperience: 3,
    salaryMin: 70000,
    salaryMax: 90000,
    posted: 7,
    skills: ['Content Strategy', 'SEO', 'Copywriting', 'Social Media', 'Analytics'],
    description:
      'Brightline is looking for a content strategist for a six-month engagement with a consumer brand we love. You will shape the editorial point of view, plan the calendar, and write copy that sounds like a person rather than a press release.\n\nYou will work directly with our strategy lead and the client. The right person can move between the big idea, the channel plan, and the final line without losing the thread.',
    responsibilities: [
      'Develop an editorial strategy and content calendar',
      'Write and edit copy for web, email, and social',
      'Define tone of voice and messaging guidelines',
      'Use analytics to refine what gets made',
      'Coordinate with design and client stakeholders',
    ],
    requirements: [
      '3+ years in content strategy or brand writing',
      'A portfolio of clear, distinctive writing',
      'Working knowledge of SEO and social channels',
      'Strong editing and stakeholder skills',
      'Available for a six-month contract',
    ],
  },
  {
    employerKey: 'jonah',
    title: 'Frontend Developer',
    location: 'New York, NY',
    remote: true,
    type: 'Full-time',
    level: 'Entry level',
    minExperience: 1,
    salaryMin: 85000,
    salaryMax: 110000,
    posted: 11,
    skills: ['React', 'Tailwind CSS', 'CSS', 'JavaScript', 'HTML'],
    description:
      'We are looking for a frontend developer who cares about the last ten percent. You will work with our designers to bring studio projects to life, building interfaces that are faithful to the design and pleasant to use.\n\nThis is a great first or second role for someone who wants exposure to many kinds of projects. You will have support, but you will also own real work in front of real users.',
    responsibilities: [
      'Build responsive interfaces from Figma designs',
      'Translate motion and interaction details into code',
      'Work within React and Tailwind-based systems',
      'Test across browsers and devices',
      'Collaborate with designers in regular reviews',
    ],
    requirements: [
      '1+ year building websites or web apps',
      'Solid HTML, CSS, and JavaScript fundamentals',
      'Some React experience',
      'A care for detail and accessibility',
      'A portfolio or public work to share',
    ],
  },
  {
    employerKey: 'jonah',
    title: 'Project Manager',
    location: 'New York, NY',
    remote: false,
    type: 'Full-time',
    level: 'Mid level',
    minExperience: 4,
    salaryMin: 95000,
    salaryMax: 120000,
    posted: 15,
    skills: ['Agile', 'Jira', 'Communication', 'Planning', 'Stakeholder Management'],
    description:
      'Brightline is hiring a project manager to keep studio work moving without sanding off the craft. You will run the operating rhythm across a portfolio of client projects, spot risks early, and make sure the right people are talking to each other.\n\nThis is not a ticket-pusher role. You will help teams make good trade-offs and protect the space they need to do their best work.',
    responsibilities: [
      'Plan and run project timelines across the studio',
      'Facilitate kickoffs, standups, and reviews',
      'Surface risks and help teams resolve them',
      'Keep budgets and scopes honest',
      'Improve how the studio works over time',
    ],
    requirements: [
      '4+ years managing digital or creative projects',
      'Comfort with agile and hybrid delivery models',
      'Strong facilitation and written communication',
      'Calm judgment when plans change',
      'Hybrid availability in New York',
    ],
  },
  {
    employerKey: 'sofia',
    title: 'Security Engineer',
    location: 'Remote (Global)',
    remote: true,
    type: 'Full-time',
    level: 'Senior',
    minExperience: 5,
    salaryMin: 150000,
    salaryMax: 195000,
    posted: 6,
    skills: ['Application Security', 'OWASP', 'Go', 'AWS', 'Penetration Testing'],
    description:
      'Orbital is looking for a security engineer to help us build payments people can trust. You will work across product and infrastructure, finding the problems before anyone else does and helping teams fix them well.\n\nWe want someone practical: equally comfortable reviewing a pull request, threat-modeling a new flow, and improving detection. Security here is a product feature, not a compliance afterthought.',
    responsibilities: [
      'Threat-model new payment flows and product changes',
      'Review code and infrastructure for security risks',
      'Lead application and infrastructure security testing',
      'Improve detection, response, and security education',
      'Partner with engineers on practical fixes',
    ],
    requirements: [
      '5+ years in application or product security',
      'Hands-on experience with web security and OWASP',
      'Fluency in at least one backend language',
      'Experience with cloud security on AWS',
      'Clear, low-ego collaboration with engineers',
    ],
  },
  {
    employerKey: 'sofia',
    title: 'Backend Engineer (Go)',
    location: 'Remote (Global)',
    remote: true,
    type: 'Full-time',
    level: 'Mid level',
    minExperience: 3,
    salaryMin: 125000,
    salaryMax: 160000,
    posted: 9,
    skills: ['Go', 'PostgreSQL', 'gRPC', 'Docker', 'Distributed Systems'],
    description:
      'Orbital is hiring a backend engineer to work on the core ledger and payment orchestration services. You will build systems where correctness matters, latency is visible, and the edge cases are the job.\n\nYou will join a small, senior backend team working in Go and PostgreSQL. We value clear design, small changes, and a healthy respect for money movement.',
    responsibilities: [
      'Build and maintain Go services for payment flows',
      'Design idempotent, well-observed APIs',
      'Work with PostgreSQL and event-driven systems',
      'Write tests for failure modes and concurrency',
      'Participate in a humane on-call rotation',
    ],
    requirements: [
      '3+ years building backend services',
      'Production experience with Go or strong systems fundamentals',
      'Comfort with relational databases and transactions',
      'Understanding of distributed systems trade-offs',
      'Remote communication that is clear and proactive',
    ],
  },
  {
    employerKey: 'sofia',
    title: 'Product Manager',
    location: 'Remote (Global)',
    remote: true,
    type: 'Full-time',
    level: 'Senior',
    minExperience: 5,
    salaryMin: 135000,
    salaryMax: 175000,
    posted: 2,
    skills: ['Roadmaps', 'Analytics', 'Communication', 'User Research', 'Agile'],
    description:
      'Orbital is looking for a product manager to own a core area of our payments platform. You will work with engineering, design, and compliance to turn messy real-world problems into clear, shippable product direction.\n\nWe are looking for someone who can hold the whole picture without over-planning. You should be comfortable talking to customers, reading the data, and making a call with incomplete information.',
    responsibilities: [
      'Own the strategy and roadmap for a product area',
      'Work with customers to find the problems worth solving',
      'Define, measure, and iterate on outcomes',
      'Partner with design and engineering through delivery',
      'Communicate context and trade-offs clearly',
    ],
    requirements: [
      '5+ years in product management, ideally in fintech or B2B',
      'A track record of shipping and learning',
      'Comfort with data, APIs, and technical trade-offs',
      'Strong written communication and async habits',
      'Sound product judgment in ambiguous spaces',
    ],
  },
];

async function createPeople() {
  const employerDocs = {};
  for (const { key, ...data } of employers) {
    employerDocs[key] = await User.create({
      ...data,
      role: 'employer',
      password: DEMO_PASSWORD,
      bio: data.companyAbout,
    });
  }

  const seekerDocs = {};
  for (const { key, ...data } of seekers) {
    seekerDocs[key] = await User.create({ ...data, role: 'seeker', password: DEMO_PASSWORD });
  }

  return { employerDocs, seekerDocs };
}

export async function seedDatabase({ reset = false } = {}) {
  if (reset) {
    await Promise.all([Application.deleteMany({}), Job.deleteMany({}), User.deleteMany({})]);
    console.log('[seed] cleared existing data');
  } else {
    const count = await User.countDocuments();
    if (count > 0) {
      console.log('[seed] database already has data — skipping');
      return { skipped: true };
    }
  }

  const { employerDocs, seekerDocs } = await createPeople();

  const jobDocs = [];
  for (const { employerKey, posted, ...data } of jobs) {
    const employer = employerDocs[employerKey];
    const job = await Job.create({
      ...data,
      employer: employer._id,
      company: employer.companyName,
      salaryMax: data.salaryMax || data.salaryMin,
    });
    await Job.collection.updateOne({ _id: job._id }, { $set: { createdAt: daysAgo(posted) } });
    jobDocs.push(job);
  }

  const jobByTitle = new Map(jobDocs.map((job) => [job.title, job]));

  const applications = [
    {
      applicant: 'alex',
      title: 'Senior Frontend Engineer',
      status: 'shortlisted',
      days: 2,
      coverLetter:
        'I have spent the last five years building React and TypeScript products with a strong focus on accessibility and performance. The chance to own frontend craft at Acme — and work this closely with design — is exactly the kind of role I have been looking for. I would love to walk you through a design-system project I led last year.',
    },
    {
      applicant: 'alex',
      title: 'Full Stack Engineer',
      status: 'reviewing',
      days: 4,
      coverLetter:
        'I have worked across React and Node services in my last two roles and enjoy owning a feature end to end. Acme’s product sensibility makes this an especially appealing next step.',
    },
    {
      applicant: 'priya',
      title: 'Product Designer',
      status: 'shortlisted',
      days: 3,
      coverLetter:
        'As a designer who starts with research and ends with a system, Acme’s approach resonates with me. I have led discovery and shipped design systems for two B2B products, and I would love to share the work.',
    },
    {
      applicant: 'priya',
      title: 'UI/UX Designer',
      status: 'pending',
      days: 2,
      coverLetter:
        'Studio work is where I do my best thinking. I enjoy the range of clients and the pressure to find a distinct answer for each brief. Brightline’s work for cultural clients is particularly exciting to me.',
    },
    {
      applicant: 'marco',
      title: 'Backend Engineer (Node.js)',
      status: 'reviewing',
      days: 3,
      coverLetter:
        'I have six years of Node.js and PostgreSQL experience, much of it in operational domains where uptime is non-negotiable. Northwind’s problem space is a natural fit for how I like to work.',
    },
    {
      applicant: 'marco',
      title: 'DevOps Engineer',
      status: 'pending',
      days: 2,
      coverLetter:
        'I have been the person who owns deployment and reliability in small teams, and I would like to focus that work more fully. I am comfortable with AWS, Docker, and making CI feel dependable.',
    },
    {
      applicant: 'marco',
      title: 'Backend Engineer (Go)',
      status: 'pending',
      days: 1,
      coverLetter:
        'Most of my backend work has been in Node, but I have been building in Go on the side and would welcome a role where correctness and clarity matter this much. I learn fast and care about production behavior.',
    },
    {
      applicant: 'elena',
      title: 'Machine Learning Engineer',
      status: 'reviewing',
      days: 4,
      coverLetter:
        'I build NLP systems and care deeply about evaluating whether they actually help the people using them. Lumen’s focus on reducing clinical admin is the kind of applied ML problem I want to spend my time on.',
    },
    {
      applicant: 'elena',
      title: 'Data Analyst',
      status: 'pending',
      days: 3,
      coverLetter:
        'Before moving into ML, I spent two years as a data analyst. I would bring strong SQL and a habit of asking what decision the data is meant to support.',
    },
  ];

  for (const app of applications) {
    const applicant = seekerDocs[app.applicant];
    const job = jobByTitle.get(app.title);
    if (!applicant || !job) continue;
    const created = await Application.create({
      job: job._id,
      applicant: applicant._id,
      employer: job.employer,
      status: app.status,
      coverLetter: app.coverLetter,
      resumeUrl: applicant.resumeUrl,
    });
    await Application.collection.updateOne(
      { _id: created._id },
      { $set: { createdAt: daysAgo(app.days), updatedAt: daysAgo(Math.max(0, app.days - 1)) } }
    );
  }

  const alex = seekerDocs.alex;
  alex.savedJobs = [
    jobByTitle.get('Product Designer')?._id,
    jobByTitle.get('Mobile Engineer (React Native)')?._id,
    jobByTitle.get('Backend Engineer (Node.js)')?._id,
    jobByTitle.get('Product Manager')?._id,
  ].filter(Boolean);
  await alex.save();

  const priya = seekerDocs.priya;
  priya.savedJobs = [
    jobByTitle.get('Product Designer')?._id,
    jobByTitle.get('Content Strategist')?._id,
  ].filter(Boolean);
  await priya.save();

  console.log(
    `[seed] created ${employers.length} employers, ${seekers.length} seekers, ${jobDocs.length} jobs, ${applications.length} applications`
  );

  return { skipped: false };
}

export async function seedIfEmpty() {
  const count = await User.countDocuments();
  if (count > 0) return false;
  console.log('[seed] empty database detected — loading sample data…');
  await seedDatabase();
  return true;
}

const isDirectRun =
  process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url;

if (isDirectRun) {
  const reset = process.argv.includes('--reset');
  try {
    await connectDB();
    await seedDatabase({ reset });
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('[seed] failed', err);
    process.exit(1);
  }
}
