export interface DatabaseLab {
  slug: string;
  name: string;
  tagline: string;
  skills: string[];
  features: string[];
  sampleData: string;
  accentClass: string;
  env: {
    enabled: string;
    url: string;
  };
}

export const LABS_INDEX_LINK = { href: '/labs', label: 'Database Labs' } as const;

export const DATABASE_LABS: DatabaseLab[] = [
  {
    slug: 'oracle',
    name: 'Oracle SQL Studio',
    tagline: 'Practice relational querying and schema design with Oracle SQL.',
    skills: ['SQL querying', 'Schema navigation', 'DDL', 'Query planning'],
    features: ['SQL worksheet', 'Schema browser', 'DDL tools', 'Explain plan', 'Guided lessons'],
    sampleData: 'A LEARNING sample schema with practice data.',
    accentClass: 'text-rose-700 bg-rose-50 ring-rose-200',
    env: { enabled: 'ORACLE_LAB_ENABLED', url: 'ORACLE_LAB_URL' },
  },
  {
    slug: 'postgres',
    name: 'Postgres SQL Studio',
    tagline: 'Explore PostgreSQL queries, objects, and execution plans.',
    skills: ['SQL querying', 'Object browsing', 'DDL', 'Query planning'],
    features: ['SQL worksheet', 'Schema and object browser', 'DDL tools', 'Explain plan', 'Guided lessons'],
    sampleData: 'A learning schema containing sample data.',
    accentClass: 'text-sky-700 bg-sky-50 ring-sky-200',
    env: { enabled: 'POSTGRES_LAB_ENABLED', url: 'POSTGRES_LAB_URL' },
  },
  {
    slug: 'mongodb',
    name: 'MongoDB Studio',
    tagline: 'Learn document queries and aggregation with a sample database.',
    skills: ['Document queries', 'Aggregation', 'Indexes', 'Explain plans'],
    features: [
      'Collection and document browser',
      'JSON find',
      'Aggregation builder',
      'Indexes and explain',
      'Guided lessons',
    ],
    sampleData: 'A learning database populated with sample documents.',
    accentClass: 'text-emerald-700 bg-emerald-50 ring-emerald-200',
    env: { enabled: 'MONGODB_LAB_ENABLED', url: 'MONGODB_LAB_URL' },
  },
];

export function findDatabaseLab(slug: string): DatabaseLab | undefined {
  return DATABASE_LABS.find((lab) => lab.slug === slug);
}
