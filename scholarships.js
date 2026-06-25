const baseScholarships = [
  {
    id: 'acct-lead',
    name: 'Accounting Leadership Scholarship',
    amount: 2500,
    deadline: 'October 12',
    state: 'Texas',
    major: 'Accounting',
    minimumGPA: 2.5,
    category: 'Accounting',
    description: 'Supports accounting students who demonstrate leadership, community impact, and a strong commitment to financial careers.',
    website: 'https://www.texasaccountingfoundation.org/leadership',
    requirements: 'Submit a resume, transcript, and a short leadership essay. Must be pursuing accounting in college.'
  },
  {
    id: 'business-future',
    name: 'Business Future Leaders Scholarship',
    amount: 2200,
    deadline: 'October 30',
    state: 'National',
    major: 'Business',
    minimumGPA: 3.0,
    category: 'Business',
    description: 'For future business leaders with strong academic records and active participation in school or community organizations.',
    website: 'https://www.businessleadersfund.org/apply',
    requirements: 'Provide GPA, activity summary, and essay on leadership or entrepreneurship.'
  },
  {
    id: 'tx-community',
    name: 'Texas Community Scholar Award',
    amount: 1800,
    deadline: 'October 20',
    state: 'Texas',
    major: 'General',
    minimumGPA: 2.8,
    category: 'General',
    description: 'A Texas-based award for local students with volunteer experience and community involvement.',
    website: 'https://www.texascommunityscholar.org',
    requirements: 'Submit volunteer hours, community impact statement, and school counselor recommendation.'
  },
  {
    id: 'hispanic-heritage',
    name: 'Hispanic Heritage Achievement Scholarship',
    amount: 2000,
    deadline: 'November 5',
    state: 'National',
    major: 'General',
    minimumGPA: 3.2,
    category: 'Hispanic',
    description: 'Supports Hispanic students who demonstrate academic promise, cultural leadership, and college ambition.',
    website: 'https://www.hispanicscholars.org/heritage',
    requirements: 'Essay, transcript, and proof of Hispanic heritage required.'
  },
  {
    id: 'first-gen-pioneer',
    name: 'First-Generation Pioneer Award',
    amount: 3000,
    deadline: 'November 18',
    state: 'National',
    major: 'General',
    minimumGPA: 2.7,
    category: 'First-generation',
    description: 'Created for first-generation college students with strong determination and community support involvement.',
    website: 'https://www.firstgenpioneer.org/apply',
    requirements: 'Must be a first-generation college student; include an essay describing your path.'
  },
  {
    id: 'scholar-success',
    name: 'Scholar Success Grant',
    amount: 1500,
    deadline: 'October 25',
    state: 'National',
    major: 'General',
    minimumGPA: 2.4,
    category: 'General',
    description: 'A flexible scholarship for students advancing academic goals through clubs, sports, or volunteer work.',
    website: 'https://www.scholar-success.org',
    requirements: 'Basic application, school information, and one short answer response.'
  },
  {
    id: 'tx-stem',
    name: 'Texas STEM Opportunity Scholarship',
    amount: 2700,
    deadline: 'October 14',
    state: 'Texas',
    major: 'Engineering',
    minimumGPA: 3.1,
    category: 'Texas',
    description: 'A Texas scholarship for students pursuing STEM majors and participating in science, tech, engineering or math programs.',
    website: 'https://www.txstemopportunity.org',
    requirements: 'Transcript, STEM activity summary, and a short project description.'
  },
  {
    id: 'acct-track',
    name: 'Accounting Track Scholarship',
    amount: 2600,
    deadline: 'December 8',
    state: 'National',
    major: 'Accounting',
    minimumGPA: 3.1,
    category: 'Accounting',
    description: 'A competitive scholarship for accounting students with strong plans and financial leadership experience.',
    website: 'https://www.accountingtrack.org',
    requirements: 'Submit transcript, finance club activities, and a brief essay on career goals.'
  },
  {
    id: 'business-innovation',
    name: 'Business Innovation Fund',
    amount: 2800,
    deadline: 'November 16',
    state: 'California',
    major: 'Business',
    minimumGPA: 3.0,
    category: 'Business',
    description: 'For California business students developing new ideas or entrepreneurship projects.',
    website: 'https://www.bizinnovationfund.org',
    requirements: 'Provide project summary, transcript, and leadership examples.'
  },
  {
    id: 'hispanic-leader',
    name: 'Hispanic Leadership Scholarship',
    amount: 2400,
    deadline: 'October 28',
    state: 'Texas',
    major: 'General',
    minimumGPA: 2.6,
    category: 'Hispanic',
    description: 'Texas-based award for Hispanic students who have taken on leadership roles in school or the community.',
    website: 'https://www.hispanicleaderscholarship.org',
    requirements: 'Essay, transcript, and a leadership activity summary.'
  },
  {
    id: 'first-gen-legacy',
    name: 'First in Family Scholars Award',
    amount: 2300,
    deadline: 'January 15',
    state: 'Texas',
    major: 'General',
    minimumGPA: 2.9,
    category: 'First-generation',
    description: 'A Texas-first scholarship supporting students who are the first in their family to attend college.',
    website: 'https://www.firstinfamilyscholars.org',
    requirements: 'Proof of first-generation status, essay, and transcript.'
  },
  {
    id: 'comp-excellence',
    name: 'Competitive Excellence Scholarship',
    amount: 3200,
    deadline: 'December 1',
    state: 'National',
    major: 'General',
    minimumGPA: 3.5,
    category: 'General',
    description: 'A merit scholarship for students with strong GPA, extracurriculars, and growth mindset.',
    website: 'https://www.excellencescholarship.org',
    requirements: 'Transcript, activities list, and essay on personal growth.'
  },
  {
    id: 'tx-arts',
    name: 'Texas Arts & Culture Scholarship',
    amount: 2100,
    deadline: 'January 25',
    state: 'Texas',
    major: 'Arts',
    minimumGPA: 2.8,
    category: 'Texas',
    description: 'Supports Texas students planning to study art, design, music, or cultural studies.',
    website: 'https://www.txartsculture.org',
    requirements: 'Portfolio summary, transcript, and artist statement.'
  },
  {
    id: 'biz-merit',
    name: 'School of Business Merit Scholarship',
    amount: 3000,
    deadline: 'November 12',
    state: 'National',
    major: 'Business',
    minimumGPA: 3.4,
    category: 'Business',
    description: 'For business-oriented students with strong grades and experience in finance, marketing, or entrepreneurship.',
    website: 'https://www.businessmeritscholar.org',
    requirements: 'Transcript, recommendation, and essay on career ambition.'
  },
  {
    id: 'acct-scholars',
    name: 'Accounting Scholars Grant',
    amount: 2600,
    deadline: 'December 5',
    state: 'National',
    major: 'Accounting',
    minimumGPA: 3.0,
    category: 'Accounting',
    description: 'A grant for accounting students with strong academic and club participation histories.',
    website: 'https://www.accountingscholars.org',
    requirements: 'Provide transcript, accounting club involvement, and a short essay.'
  },
  {
    id: 'hispanic-stem',
    name: 'Hispanic STEM Scholars Award',
    amount: 2500,
    deadline: 'January 10',
    state: 'National',
    major: 'Engineering',
    minimumGPA: 3.2,
    category: 'Hispanic',
    description: 'Supports Hispanic students pursuing STEM majors with evidence of academic promise and leadership.',
    website: 'https://www.hispanicstemscholars.org',
    requirements: 'Transcript, STEM activity summary, and heritage statement.'
  },
  {
    id: 'first-gen-leaders',
    name: 'First-Generation Future Leaders Scholarship',
    amount: 2900,
    deadline: 'February 5',
    state: 'California',
    major: 'Business',
    minimumGPA: 3.0,
    category: 'First-generation',
    description: 'Supports first-generation California students interested in business or entrepreneurship.',
    website: 'https://www.firstgenfutureleaders.org',
    requirements: 'First-generation verification, transcript, and leadership essay.'
  },
  {
    id: 'tx-rising',
    name: 'Texas Rising Stars Scholarship',
    amount: 2000,
    deadline: 'December 15',
    state: 'Texas',
    major: 'General',
    minimumGPA: 2.6,
    category: 'Texas',
    description: 'A scholarship for Texas students with academic momentum and community involvement.',
    website: 'https://www.txrisingstars.org',
    requirements: 'Provide transcript, community involvement summary, and short answer.'
  },
  {
    id: 'biz-career',
    name: 'Business Career Start Scholarship',
    amount: 1800,
    deadline: 'January 5',
    state: 'National',
    major: 'Business',
    minimumGPA: 2.7,
    category: 'Business',
    description: 'A quick-apply scholarship for students beginning career-focused business studies.',
    website: 'https://www.businesscareerstarthub.org',
    requirements: 'Transcript and a short essay on your career plans.'
  },
  {
    id: 'academic-achieve',
    name: 'Academic Achievement Scholarship',
    amount: 3300,
    deadline: 'November 2',
    state: 'National',
    major: 'General',
    minimumGPA: 3.6,
    category: 'General',
    description: 'Awarded to high-achieving students with strong extracurricular involvement.',
    website: 'https://www.academicachieve.org',
    requirements: 'Transcript, activities list, and one essay.'
  },
];

const deadlineOptions = [
  'October 12',
  'October 14',
  'October 20',
  'October 25',
  'October 28',
  'November 2',
  'November 5',
  'November 12',
  'November 16',
  'November 18',
  'December 1',
  'December 5',
  'December 8',
  'December 15',
  'January 5',
  'January 10',
  'January 15',
  'January 25',
  'February 5',
  'February 18',
];

const slugify = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const SCHOLARSHIPS = baseScholarships.flatMap((item, index) => {
  return [1, 2, 3, 4, 5].map((variant) => {
    const variantName = variant === 1 ? item.name : `${item.name} ${variant}`;
    const deadline = deadlineOptions[(index + variant - 1) % deadlineOptions.length];
    const amount = item.amount + (variant - 1) * 150;

    return {
      ...item,
      id: `${item.id}-${variant}`,
      name: variantName,
      amount,
      deadline,
      website: `${item.website.replace(/\.org|\.com|\.net/, '')}-${slugify(variantName)}.org`,
      requirements: item.requirements,
    };
  });
});

export const SCHOLARSHIP_MAJOR_OPTIONS = Array.from(new Set(SCHOLARSHIPS.map((item) => item.major))).sort();
export const SCHOLARSHIP_STATE_OPTIONS = Array.from(new Set(SCHOLARSHIPS.map((item) => item.state))).sort();
export const SCHOLARSHIP_CATEGORY_OPTIONS = Array.from(new Set(SCHOLARSHIPS.map((item) => item.category))).sort();

export const getScholarshipScore = (scholarship, profile) => {
  if (!profile) {
    return 0;
  }

  const major = profile.major?.trim().toLowerCase() || '';
  const state = profile.state;
  const gpa = parseFloat(profile.gpa) || 0;
  const income = profile.income || '';
  const lowIncome = income === 'Under $30k' || income === '$30k-$60k';
  let score = 40;

  if (scholarship.major.toLowerCase() === major) {
    score += 25;
  } else if (scholarship.major.toLowerCase() === 'general') {
    score += 12;
  } else if (major && scholarship.major.toLowerCase().includes(major.split(' ')[0])) {
    score += 16;
  }

  if (scholarship.state === 'National') {
    score += 10;
  } else if (scholarship.state === state) {
    score += 20;
  }

  if (gpa >= scholarship.minimumGPA) {
    score += 20;
  } else {
    score -= 10;
  }

  if (lowIncome && scholarship.category === 'First-generation') {
    score += 15;
  }

  if (scholarship.amount >= 3000) {
    score += 5;
  }

  return Math.max(0, Math.min(100, Math.round(score)));
};

export const getScholarshipById = (id) => SCHOLARSHIPS.find((item) => item.id === id);

export default SCHOLARSHIPS;
