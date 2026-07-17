import type { ResumeData } from './types';
import { DEFAULT_SECTION_ORDER, customKey } from './types';

export function emptyResume(): ResumeData {
  return {
    personal: {
      fullName: '',
      jobTitle: '',
      email: '',
      phone: '',
      location: '',
      website: '',
      linkedin: '',
      github: '',
    },
    summary: '',
    experience: [],
    education: [],
    skills: [],
    projects: [],
    certifications: [],
    languages: [],
    customSections: [],
    sectionConfig: DEFAULT_SECTION_ORDER.map((key) => ({ key, visible: true })),
  };
}

const VOLUNTEERING_ID = 'sample-volunteering';

export const sampleResume: ResumeData = {
  personal: {
    fullName: 'Priya Sharma',
    jobTitle: 'Senior Software Engineer',
    email: 'priya.sharma@example.com',
    phone: '+1 (415) 555-0187',
    location: 'San Francisco, CA',
    website: 'priyasharma.dev',
    linkedin: 'linkedin.com/in/priya-sharma',
    github: 'github.com/priyasharma',
  },
  summary:
    'Software engineer with 8+ years of experience designing and shipping data-intensive web applications. Led the platform team that scaled Northwind Analytics from 40k to 2M monthly users. Passionate about clean architecture, developer experience, and mentoring.',
  experience: [
    {
      id: 'exp-1',
      role: 'Senior Software Engineer',
      company: 'Northwind Analytics',
      location: 'San Francisco, CA',
      startDate: 'Jan 2021',
      endDate: 'Present',
      bullets: [
        'Led migration of a monolithic Django backend to event-driven microservices on AWS, cutting deploy time from 45 to 8 minutes',
        'Reduced p95 dashboard query latency by 63% by introducing a columnar cache layer (ClickHouse) serving 40M queries/day',
        'Mentored 4 engineers to promotion; ran the team’s interview loop and onboarding program',
        'Drove adoption of typed API contracts (OpenAPI + TypeScript codegen), eliminating an entire class of integration bugs',
      ].join('\n'),
    },
    {
      id: 'exp-2',
      role: 'Software Engineer',
      company: 'BrightCart',
      location: 'San Francisco, CA',
      startDate: 'Jun 2017',
      endDate: 'Dec 2020',
      bullets: [
        'Built the checkout experience used by 300+ merchant storefronts (React, Node.js), lifting conversion by 11%',
        'Designed a real-time inventory sync pipeline processing 5M events/day with Kafka and PostgreSQL',
        'Introduced end-to-end testing with Playwright, cutting production regressions in half',
      ].join('\n'),
    },
    {
      id: 'exp-3',
      role: 'Software Developer',
      company: 'Techwave Solutions',
      location: 'Pune, India',
      startDate: 'Jul 2015',
      endDate: 'May 2017',
      bullets: [
        'Developed REST APIs and dashboards for logistics clients using Python and AngularJS',
        'Automated a manual reporting workflow, saving the operations team 20 hours per week',
      ].join('\n'),
    },
  ],
  education: [
    {
      id: 'edu-1',
      school: 'Georgia Institute of Technology',
      degree: 'M.S. in Computer Science',
      location: 'Online (OMSCS)',
      startDate: '2018',
      endDate: '2020',
      details: 'Specialization in Machine Learning',
    },
    {
      id: 'edu-2',
      school: 'University of Pune',
      degree: 'B.E. in Computer Engineering',
      location: 'Pune, India',
      startDate: '2011',
      endDate: '2015',
      details: 'First Class with Distinction',
    },
  ],
  skills: [
    { id: 'sk-1', label: 'Languages', items: 'Python, TypeScript, SQL, Go' },
    { id: 'sk-2', label: 'Frameworks & Tools', items: 'React, Node.js, FastAPI, Kafka, Docker, Kubernetes' },
    { id: 'sk-3', label: 'Data & Cloud', items: 'PostgreSQL, ClickHouse, Redis, AWS (Lambda, ECS, S3), Airflow' },
    { id: 'sk-4', label: 'Practices', items: 'CI/CD, observability, A/B testing, technical mentorship' },
  ],
  projects: [
    {
      id: 'prj-1',
      name: 'OpenBudget',
      link: 'github.com/priyasharma/openbudget',
      tech: 'React, D3, Supabase',
      description: [
        'Open-source personal budgeting app with 2,300+ GitHub stars and 40 contributors',
        'Featured in the Console.dev developer tools newsletter (2024)',
      ].join('\n'),
    },
    {
      id: 'prj-2',
      name: 'CityTransit API',
      link: 'citytransit.dev',
      tech: 'Go, GTFS, PostGIS',
      description: 'Public REST API serving real-time transit data for 12 cities; 1M+ requests/month',
    },
  ],
  certifications: [
    {
      id: 'cert-1',
      name: 'AWS Certified Solutions Architect – Associate',
      issuer: 'Amazon Web Services',
      date: '2023',
    },
    { id: 'cert-2', name: 'Certified Kubernetes Administrator (CKA)', issuer: 'CNCF', date: '2022' },
  ],
  languages: [
    { id: 'lang-1', name: 'English', level: 'Native' },
    { id: 'lang-2', name: 'Hindi', level: 'Native' },
    { id: 'lang-3', name: 'Spanish', level: 'Conversational' },
  ],
  customSections: [
    {
      id: VOLUNTEERING_ID,
      title: 'Volunteering',
      items: [
        {
          id: 'vol-1',
          heading: 'Code for San Francisco',
          subheading: 'Volunteer Developer',
          date: '2019 – Present',
          description:
            'Build civic tech tools with a team of volunteer engineers; maintain the food-bank locator used by 10k residents monthly',
        },
      ],
    },
  ],
  sectionConfig: [
    ...DEFAULT_SECTION_ORDER.map((key) => ({ key, visible: true })),
    { key: customKey(VOLUNTEERING_ID), visible: true },
  ],
};
