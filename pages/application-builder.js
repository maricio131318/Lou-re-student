import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import SCHOLARSHIPS, { getScholarshipById, getScholarshipScore } from '../scholarships';

const STORAGE_KEY = 'louReStudentVault';
const STORAGE_PROFILE = 'louReStudentProfile';

const initialVault = {
  personal: {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: 'Texas',
    zip: '',
    birthday: '',
  },
  academic: {
    schoolName: '',
    college: '',
    graduationYear: '2026',
    gpa: '',
    classRank: '',
    satScore: '',
    actScore: '',
    intendedMajor: '',
    householdIncome: 'Under $30k',
  },
  activities: [],
  awards: [],
  workExperience: [],
  essays: {
    careerGoals: '',
    personalStatement: '',
    communityService: '',
    leadershipExperience: '',
  },
  documents: {
    resume: '',
    transcript: '',
    recommendationLetter: '',
  },
};

const statusOptions = ['Not Started', 'In Progress', 'Ready to Submit', 'Submitted', 'Won', 'Rejected'];

const pick = (choices, seed = 0) => choices[seed % choices.length];

const ApplicationBuilder = () => {
  const router = useRouter();
  const [vault, setVault] = useState(initialVault);
  const [profile, setProfile] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const [selectedScholarshipId, setSelectedScholarshipId] = useState('');
  const [statusMap, setStatusMap] = useState({});
  const [essaySeeds, setEssaySeeds] = useState({
    careerGoals: 0,
    leadership: 0,
    communityService: 0,
    whyIDeserve: 0,
    personalChallenge: 0,
  });

  useEffect(() => {
    const storedVault = window.localStorage.getItem(STORAGE_KEY);
    if (storedVault) {
      try {
        setVault(JSON.parse(storedVault));
      } catch (error) {
        setVault(initialVault);
      }
    }

    const storedProfile = window.localStorage.getItem(STORAGE_PROFILE);
    if (storedProfile) {
      try {
        setProfile(JSON.parse(storedProfile));
      } catch (error) {
        setProfile(null);
      }
    }

    setLoaded(true);
  }, []);

  useEffect(() => {
    if (router.query.id) {
      setSelectedScholarshipId(router.query.id);
    } else if (!selectedScholarshipId) {
      setSelectedScholarshipId(SCHOLARSHIPS[0]?.id || '');
    }
  }, [router.query.id, selectedScholarshipId]);

  useEffect(() => {
    if (!loaded) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(vault));
  }, [vault, loaded]);

  const selectedScholarship = useMemo(() => {
    return getScholarshipById(selectedScholarshipId) || SCHOLARSHIPS[0] || {};
  }, [selectedScholarshipId]);

  const studentName = `${vault.personal.firstName.trim()} ${vault.personal.lastName.trim()}`.trim() || 'No name provided';
  const major = vault.academic.intendedMajor.trim() || 'No major provided';
  const gpa = vault.academic.gpa.trim() || 'N/A';
  const graduationYear = vault.academic.graduationYear.trim() || 'N/A';

  const activitiesSummary = useMemo(() => {
    if (!vault.activities.length) return 'No activities listed yet.';
    return vault.activities.map((item) => `${item.name}${item.position ? ` (${item.position})` : ''}`).join(', ');
  }, [vault.activities]);

  const awardsSummary = useMemo(() => {
    if (!vault.awards.length) return 'No awards listed yet.';
    return vault.awards.map((item) => item.name).join(', ');
  }, [vault.awards]);

  const workSummary = useMemo(() => {
    if (!vault.workExperience.length) return 'No work experience listed yet.';
    return vault.workExperience.map((item) => `${item.position} at ${item.employer}`).join(', ');
  }, [vault.workExperience]);

  const essaysCompleted = useMemo(() => Object.values(vault.essays).filter((value) => value.trim()).length, [vault.essays]);

  const personalReady = Object.values(vault.personal).every((value) => value.trim());
  const academicReady = ['schoolName', 'graduationYear', 'gpa', 'intendedMajor', 'college', 'householdIncome'].every((field) => vault.academic[field]?.trim());
  const activitiesReady = vault.activities.length > 0;
  const awardsReady = vault.awards.length > 0;
  const workReady = vault.workExperience.length > 0;
  const documentsReady = vault.documents.resume.trim() && vault.documents.transcript.trim();
  const essaysReady = essaysCompleted > 0;

  const applicationStrength = useMemo(() => {
    const parsedGpa = Math.min(4, Math.max(0, parseFloat(vault.academic.gpa) || 0));
    const gpaScore = Math.round((parsedGpa / 4) * 35);
    const activityScore = Math.min(vault.activities.length * 5, 20);
    const awardScore = Math.min(vault.awards.length * 4, 15);
    const workScore = Math.min(vault.workExperience.length * 4, 15);
    const essayScore = Math.min(essaysCompleted * 5, 15);
    const docScore = documentsReady ? 10 : 0;
    return Math.min(100, gpaScore + activityScore + awardScore + workScore + essayScore + docScore);
  }, [vault, essaysCompleted, documentsReady]);

  const readinessScore = useMemo(() => {
    const checks = [personalReady, academicReady, activitiesReady, awardsReady, workReady, documentsReady, essaysReady];
    const complete = checks.filter(Boolean).length;
    return Math.round((complete / checks.length) * 100);
  }, [personalReady, academicReady, activitiesReady, awardsReady, workReady, documentsReady, essaysReady]);

  const matchScore = getScholarshipScore(selectedScholarship, {
    gpa: vault.academic.gpa,
    major: vault.academic.intendedMajor,
    state: vault.personal.state,
    income: vault.academic.householdIncome,
    grade: '12',
  });

  const estimatedChance = useMemo(() => {
    let chance = matchScore * 0.5 + readinessScore * 0.38;
    if (selectedScholarship.state !== 'National' && vault.personal.state === selectedScholarship.state) chance += 5;
    if (selectedScholarship.needBased && vault.academic.householdIncome?.includes('Under')) chance += 4;
    return Math.min(96, Math.round(chance));
  }, [matchScore, readinessScore, selectedScholarship, vault]);

  const chanceReasons = useMemo(() => {
    const reasons = [];
    const majorMatch = selectedScholarship.major === 'General' || vault.academic.intendedMajor?.toLowerCase()?.includes(selectedScholarship.major.toLowerCase().split(' ')[0]);
    if (majorMatch) reasons.push(`Strong ${selectedScholarship.major.toLowerCase()} match`);
    if (vault.personal.state === selectedScholarship.state && selectedScholarship.state !== 'National') reasons.push(`${vault.personal.state} resident`);
    if (parseFloat(vault.academic.gpa) >= (selectedScholarship.minimumGPA || selectedScholarship.minGPA || 0)) reasons.push('GPA meets the requirement');
    if (selectedScholarship.needBased && vault.academic.householdIncome?.includes('Under')) reasons.push('Need-based fit');
    if (!reasons.length) reasons.push('Solid application structure with room to strengthen essays');
    return reasons;
  }, [selectedScholarship, vault]);

  const essayDrafts = useMemo(() => {
    const name = vault.personal.firstName || 'The applicant';
    const majorText = vault.academic.intendedMajor || 'your chosen major';
    const activityText = activitiesSummary !== 'No activities listed yet.' ? `I participate in ${activitiesSummary}.` : '';
    const awardsText = awardsSummary !== 'No awards listed yet.' ? `I earned ${awardsSummary}.` : '';
    const workText = workSummary !== 'No work experience listed yet.' ? `I have work experience at ${workSummary}.` : '';
    const goalText = vault.essays.careerGoals.trim() ? `My career goals are: ${vault.essays.careerGoals.trim()}.` : '';

    const careerGoalsTemplates = [
      `I am pursuing ${majorText} because I want to solve real problems and make a difference. ${activityText} ${awardsText} ${goalText}`,
      `My path in ${majorText} is driven by curiosity and a desire to contribute. ${workText} ${goalText}`,
      `As a future ${majorText} student, I am focused on building knowledge and leadership in my field. ${activityText} ${awardsText}`,
    ];

    const leadershipTemplates = [
      `Leadership is about action and accountability. ${activityText} ${workText} I have guided teams and supported peers to reach shared goals.`,
      `I lead by listening and by taking initiative. ${activityText} ${awardsText} This experience has shaped how I approach challenges.`,
      `Leading others means creating trust and momentum. ${workText} ${goalText} I bring that mindset to every opportunity.`,
    ];

    const communityTemplates = [
      `Community service is central to who I am. ${activityText} I work to support others and build stronger spaces around me.`,
      `I invest in my community through consistent service and teamwork. ${awardsText} This has helped me grow and stay focused on impact.`,
      `Serving others has taught me empathy and resilience. ${workText} I want to continue making a difference through my education.`,
    ];

    const deserveTemplates = [
      `${name} deserves this scholarship because of academic strength, leadership, and clear goals. ${activityText} ${awardsText} `,
      `I deserve this scholarship because I am motivated to succeed and prepared to contribute. ${goalText} ${workText}`,
      `This scholarship will help me stay focused on school and leadership. ${activityText} ${awardsText}`,
    ];

    const challengeTemplates = [
      `Balancing school and responsibilities has taught me resilience and steady focus.`,
      `I have overcome obstacles by staying organized and asking for support when needed.`,
      `Facing challenges has helped me grow stronger, more adaptable, and more determined.`,
    ];

    return {
      careerGoals: pick(careerGoalsTemplates, essaySeeds.careerGoals),
      leadership: pick(leadershipTemplates, essaySeeds.leadership),
      communityService: pick(communityTemplates, essaySeeds.communityService),
      whyIDeserve: pick(deserveTemplates, essaySeeds.whyIDeserve),
      personalChallenge: pick(challengeTemplates, essaySeeds.personalChallenge),
    };
  }, [activitiesSummary, awardsSummary, workSummary, essaySeeds, vault.academic.intendedMajor, vault.essays.careerGoals, vault.personal.firstName]);

  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch (error) {
      console.warn('Copy failed', error);
    }
  };

  const fieldRows = [
    { label: 'First Name', value: vault.personal.firstName },
    { label: 'Last Name', value: vault.personal.lastName },
    { label: 'Email', value: vault.personal.email },
    { label: 'Phone', value: vault.personal.phone },
    { label: 'Address', value: vault.personal.address },
    { label: 'City', value: vault.personal.city },
    { label: 'State', value: vault.personal.state },
    { label: 'ZIP', value: vault.personal.zip },
    { label: 'Birthday', value: vault.personal.birthday },
    { label: 'School', value: vault.academic.schoolName },
    { label: 'College', value: vault.academic.college },
    { label: 'Graduation Year', value: vault.academic.graduationYear },
    { label: 'GPA', value: vault.academic.gpa },
    { label: 'Major', value: vault.academic.intendedMajor },
    { label: 'Household Income', value: vault.academic.householdIncome },
    { label: 'Activities', value: activitiesSummary },
    { label: 'Awards', value: awardsSummary },
    { label: 'Work Experience', value: workSummary },
    { label: 'Resume', value: vault.documents.resume },
    { label: 'Transcript', value: vault.documents.transcript },
    { label: 'Recommendation Letter', value: vault.documents.recommendationLetter },
  ];

  const checklist = [
    { label: 'Personal Information', ready: personalReady },
    { label: 'Academic Information', ready: academicReady },
    { label: 'Activities', ready: activitiesReady },
    { label: 'Awards', ready: awardsReady },
    { label: 'Work Experience', ready: workReady },
    { label: 'Documents', ready: documentsReady },
    { label: 'Essay Notes', ready: essaysReady },
  ];
  const completedChecklist = checklist.filter((item) => item.ready).length;

  if (!loaded) {
    return (
      <main className="page-shell">
        <div className="panel">
          <h1>Loading scholarship application builder…</h1>
        </div>
      </main>
    );
  }

  return (
    <main className="page-shell">
      <div className="panel dashboard-panel">
        <header className="dashboard-header">
          <div>
            <p className="eyebrow">Application Builder</p>
            <h1>Scholarship Application Workspace</h1>
          </div>
          <div className="nav-tabs">
            <button className="nav-tab" onClick={() => router.push('/')}>Home</button>
            <button className="nav-tab" onClick={() => router.push('/vault')}>Vault</button>
            <button className="nav-tab" onClick={() => router.push('/roadmap')}>Scholarship Matches</button>
            <button className="nav-tab active">Application Builder</button>
          </div>
        </header>

        <section className="overview-card card">
          <div>
            <p className="eyebrow">Scholarship Overview</p>
            <h2>{selectedScholarship.name}</h2>
            <p className="scholarship-desc">{selectedScholarship.description}</p>
          </div>
          <div className="overview-grid">
            <div>
              <span>Award Amount</span>
              <strong>${selectedScholarship.amount?.toLocaleString() || 'N/A'}</strong>
            </div>
            <div>
              <span>Deadline</span>
              <strong>{selectedScholarship.deadline || 'TBD'}</strong>
            </div>
            <div>
              <span>Estimated Completion Time</span>
              <strong>{selectedScholarship.timeRequired || '25 minutes'}</strong>
            </div>
            <div>
              <span>Official Website</span>
              <strong>{selectedScholarship.website || 'N/A'}</strong>
            </div>
            <div>
              <span>Match Score</span>
              <strong>{matchScore}%</strong>
            </div>
            <div>
              <span>Readiness Score</span>
              <strong>{readinessScore}%</strong>
            </div>
          </div>
        </section>

        <section className="card application-section">
          <h2>Auto-Filled Student Information</h2>
          <div className="info-grid">
            {fieldRows.map((field) => {
              const ready = Boolean(field.value && field.value.toString().trim());
              return (
                <div className="field-row" key={field.label}>
                  <div>
                    <div className="field-label">{field.label}</div>
                    <div className="field-value">{field.value || 'Not provided'}</div>
                  </div>
                  <div className="field-status">
                    <span className={ready ? 'badge-ready' : 'badge-missing'}>{ready ? '✓ Ready' : '⚠ Missing'}</span>
                    <button className="copy-button" type="button" onClick={() => copyText(field.value || field.label)}>
                      Copy
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="card application-section">
          <div className="section-header">
            <h2>Application Checklist</h2>
            <span>{completedChecklist} of {checklist.length} complete</span>
          </div>
          <ul className="checklist">
            {checklist.map((item) => (
              <li key={item.label}>{item.ready ? '✓' : '⚠'} {item.label}</li>
            ))}
          </ul>
        </section>

        <section className="card application-section">
          <h2>Essay Generator</h2>
          <div className="essay-grid">
            {Object.entries(essayDrafts).map(([key, text]) => {
              const titles = {
                careerGoals: 'Career Goals',
                leadership: 'Leadership',
                communityService: 'Community Service',
                whyIDeserve: 'Why I Deserve This Scholarship',
                personalChallenge: 'Personal Challenge',
              };
              return (
                <div className="essay-card" key={key}>
                  <h3>{titles[key]}</h3>
                  <pre className="comment-box">{text}</pre>
                  <div className="essay-actions">
                    <button className="secondary-button" type="button" onClick={() => copyText(text)}>
                      Copy Essay
                    </button>
                    <button className="secondary-button" type="button" onClick={() => setEssaySeeds((current) => ({ ...current, [key]: current[key] + 1 }))}>
                      Regenerate
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="grid-2 card application-section">
          <div>
            <h2>AI Application Review</h2>
            <div className="strength-score">
              <span>{applicationStrength}</span>
              <small>/ 100</small>
            </div>
            <div className="review-row">
              <div>
                <strong>Strengths</strong>
                <ul>
                  {vault.academic.gpa && parseFloat(vault.academic.gpa) >= 3.5 && <li>High GPA</li>}
                  {vault.activities.length > 0 && <li>Leadership and activities listed</li>}
                  {documentsReady && <li>Documents prepared</li>}
                  {essaysReady && <li>Essay notes available</li>}
                </ul>
              </div>
              <div>
                <strong>Weaknesses</strong>
                <ul>
                  {!documentsReady && <li>Resume or transcript missing</li>}
                  {!vault.activities.length && <li>Activities missing</li>}
                  {!vault.awards.length && <li>Awards missing</li>}
                  {!vault.workExperience.length && <li>Work experience missing</li>}
                </ul>
              </div>
            </div>
          </div>
          <div>
            <h2>Estimated Chance</h2>
            <div className="strength-score">
              <span>{estimatedChance}</span>
              <small>%</small>
            </div>
            <p>Why this estimate?</p>
            <ul className="missing-list">
              {chanceReasons.map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="card application-section">
          <h2>Open Official Application</h2>
          <button className="primary-button large-button" type="button" onClick={() => window.open(selectedScholarship.website, '_blank')}>
            Open Official Scholarship Website
          </button>
          <p className="help-copy">Your answers, essays, and documents are ready before you leave Lou-re.</p>
        </section>
      </div>
    </main>
  );
};

export default ApplicationBuilder;
