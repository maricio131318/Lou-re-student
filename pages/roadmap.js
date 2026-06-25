import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import SCHOLARSHIPS, { getScholarshipScore } from '../scholarships';

const STORAGE_PROFILE = 'louReStudentProfile';
const STORAGE_STATUS = 'louReStudentMatchStatus';
const STORAGE_VAULT = 'louReStudentVault';

const STATISTICS = {
  fundingFound: 47500,
  scholarshipsMatched: 17,
  highProbability: 6,
  deadlines: 4,
};

const formatAmount = (amount) => `$${amount.toLocaleString()}`;

const getEligibilitySummary = (scholarship) => {
  const parts = [];
  if (scholarship.major !== 'General') {
    parts.push(`${scholarship.major} Major`);
  } else {
    parts.push('Open Major');
  }
  if (scholarship.state === 'National') {
    parts.push('National');
  } else {
    parts.push(`${scholarship.state} Resident`);
  }
  parts.push(`GPA ${scholarship.minGPA || scholarship.minimumGPA}+`);
  if (scholarship.needBased) {
    parts.push('Need-based');
  }
  return parts.join(' · ');
};

const getReadinessScore = (scholarship, vault) => {
  if (!vault) return 18;
  const requiredFields = [
    vault.personal.firstName,
    vault.personal.lastName,
    vault.personal.email,
    vault.personal.phone,
    vault.personal.address,
    vault.personal.city,
    vault.personal.state,
    vault.personal.zip,
    vault.personal.birthday,
    vault.academic.schoolName,
    vault.academic.graduationYear,
    vault.academic.gpa,
    vault.academic.intendedMajor,
    vault.academic.college,
    vault.academic.householdIncome,
    vault.documents.resume,
    vault.documents.transcript,
  ];
  const filled = requiredFields.filter((value) => value?.trim()).length;
  const alignment = scholarship.major !== 'General' && vault.academic.intendedMajor?.toLowerCase()?.includes(scholarship.major.toLowerCase().split(' ')[0]) ? 8 : 0;
  return Math.min(100, Math.round((filled / requiredFields.length) * 100) + alignment);
};

const getWinningProbability = (scholarship, profile, vault, matchScore, readinessScore) => {
  let value = matchScore * 0.56 + readinessScore * 0.34;
  const reasons = [];
  if (profile.state === scholarship.state && scholarship.state !== 'National') {
    value += 5;
    reasons.push('Resident advantage');
  }
  if (vault?.academic?.gpa && parseFloat(vault.academic.gpa) >= (scholarship.minGPA || scholarship.minimumGPA || 0)) {
    value += 5;
    reasons.push('GPA requirement met');
  }
  if (scholarship.needBased && vault?.academic?.householdIncome?.includes('Under')) {
    value += 5;
    reasons.push('Need-based fit');
  }
  if (!reasons.length) {
    reasons.push('Strong application structure with room to strengthen essays');
  }
  return {
    chance: Math.min(98, Math.round(value)),
    reasons,
  };
};

const getScholarshipMissingItems = (scholarship, vault) => {
  const items = [];
  if (!vault) {
    items.push('Complete your vault profile');
    return items;
  }
  if (!vault.personal.firstName || !vault.personal.lastName) items.push('Add your full name');
  if (!vault.personal.email) items.push('Add email');
  if (!vault.personal.phone) items.push('Add phone number');
  if (!vault.personal.address) items.push('Add address');
  if (!vault.academic.schoolName) items.push('Add school name');
  if (!vault.academic.gpa) items.push('Add GPA');
  if (!vault.academic.intendedMajor) items.push('Add intended major');
  if (!vault.activities.length) items.push('Add activities');
  if (!vault.awards.length) items.push('Add awards');
  if (!vault.documents.resume) items.push('Upload resume');
  if (!vault.documents.transcript) items.push('Upload transcript');
  if (scholarship.major !== 'General' && vault.academic.intendedMajor && !vault.academic.intendedMajor.toLowerCase().includes(scholarship.major.toLowerCase().split(' ')[0])) {
    items.push('Align your major');
  }
  return items.slice(0, 3);
};

const getAiRecommendation = (profile) => {
  const score = parseFloat(profile.gpa) || 0;
  const categories = [];
  const major = profile.major?.trim().toLowerCase() || '';
  if (major.includes('accounting')) categories.push('accounting scholarships');
  if (major.includes('business')) categories.push('business awards');
  if (profile.state === 'Texas') categories.push('Texas-based awards');
  if (score >= 3.5) categories.push('merit scholarships');
  if (score < 3.0) categories.push('essay and local awards');
  if (profile.income === 'Under $30k' || profile.income === '$30k-$60k') categories.push('need-based grants');
  const categoryText = categories.length ? categories.join(', ').replace(/, ([^,]*)$/, ' and $1') : 'smart scholarship matches';
  return `Based on your GPA, major, and location, your strongest opportunities are ${categoryText}. Start with high-match applications that require 30 minutes or less.`;
};

const Roadmap = () => {
  const router = useRouter();
  const [profile, setProfile] = useState(null);
  const [vault, setVault] = useState(null);
  const [statuses, setStatuses] = useState({});

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_PROFILE);
    if (!stored) {
      router.replace('/');
      return;
    }
    setProfile(JSON.parse(stored));

    const storedVault = window.localStorage.getItem(STORAGE_VAULT);
    if (storedVault) {
      try {
        setVault(JSON.parse(storedVault));
      } catch (error) {
        setVault(null);
      }
    }

    const storedStatuses = window.localStorage.getItem(STORAGE_STATUS);
    if (storedStatuses) {
      try {
        setStatuses(JSON.parse(storedStatuses));
      } catch (error) {
        setStatuses({});
      }
    }
  }, [router]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_STATUS, JSON.stringify(statuses));
  }, [statuses]);

  const enrichedScholarships = useMemo(() => {
    if (!profile) return [];
    return SCHOLARSHIPS.map((scholarship) => {
      const matchScore = getScholarshipScore(scholarship, profile);
      const readinessScore = getReadinessScore(scholarship, vault);
      const winning = getWinningProbability(scholarship, profile, vault, matchScore, readinessScore);
      return {
        ...scholarship,
        matchScore,
        readinessScore,
        winningChance: winning.chance,
        winningReasons: winning.reasons,
        missingItems: getScholarshipMissingItems(scholarship, vault),
        eligibilitySummary: getEligibilitySummary(scholarship),
      };
    })
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, STATISTICS.scholarshipsMatched);
  }, [profile, vault]);

  const submittedCount = Object.values(statuses).filter((value) => value === 'Submitted').length;
  const inProgressCount = Object.values(statuses).filter((value) => value === 'In Progress').length;
  const savedCount = Object.values(statuses).filter((value) => value === 'Saved').length;
  const progressPercent = enrichedScholarships.length ? Math.round((submittedCount / enrichedScholarships.length) * 100) : 0;

  const profileMajor = profile?.major ? profile.major.trim().replace(/^./, (char) => char.toUpperCase()) : 'N/A';
  const activitiesText = profile?.activities?.trim() ? profile.activities.trim() : 'None added';

  if (!profile) {
    return (
      <main className="page-shell">
        <div className="panel">
          <h1>Loading your scholarship matches...</h1>
        </div>
      </main>
    );
  }

  const aiRecommendation = getAiRecommendation(profile);

  return (
    <main className="page-shell">
      <div className="panel dashboard-panel">
        <header className="dashboard-header">
          <div>
            <p className="eyebrow">Your Scholarship Matches</p>
            <h1>Scholarship Matches</h1>
          </div>
          <div className="nav-tabs">
            <button className="nav-tab" onClick={() => router.push('/')}>Home</button>
            <button className="nav-tab" onClick={() => router.push('/vault')}>Vault</button>
            <button className="nav-tab active">Scholarship Matches</button>
            <button className="nav-tab" onClick={() => router.push('/application-builder')}>Application Builder</button>
          </div>
        </header>

        <section className="stats-grid">
          <div className="stat-card">
            <span>Potential Funding Found</span>
            <strong>${STATISTICS.fundingFound.toLocaleString()}</strong>
          </div>
          <div className="stat-card">
            <span>Scholarships Matched</span>
            <strong>{STATISTICS.scholarshipsMatched}</strong>
          </div>
          <div className="stat-card">
            <span>High Probability Matches</span>
            <strong>{STATISTICS.highProbability}</strong>
          </div>
          <div className="stat-card">
            <span>Application Deadlines</span>
            <strong>{STATISTICS.deadlines}</strong>
          </div>
        </section>

        <section className="tracker-card card">
          <div className="tracker-header">
            <div>
              <h2>Application Tracker</h2>
              <p>Submitted {submittedCount} of {enrichedScholarships.length} applications</p>
            </div>
            <div>
              <strong>{progressPercent}%</strong>
              <p>{submittedCount} submitted</p>
            </div>
          </div>
          <div className="tracker-bar-background">
            <div className="tracker-bar-fill" style={{ width: `${progressPercent}%` }} />
          </div>
          <div className="tracker-meta">
            <span>{submittedCount} Submitted</span>
            <span>{inProgressCount} In Progress</span>
            <span>{savedCount} Saved</span>
          </div>
        </section>

        <section className="ai-card card">
          <h2>AI Recommendation</h2>
          <p>{aiRecommendation}</p>
        </section>

        <section className="card">
          <h2>Best Opportunities First</h2>
          <div className="match-list">
            {enrichedScholarships.map((item) => {
              const status = statuses[item.id] || 'Not Started';
              return (
                <div className="scholarship-card" key={item.id}>
                  <div className="scholarship-row">
                    <div>
                      <h3>{item.name}</h3>
                      <p className="scholarship-desc">{item.description}</p>
                    </div>
                    <span className={`status-badge status-${status.toLowerCase().replace(/\s+/g, '-')}`}>{status}</span>
                  </div>
                  <div className="scholarship-grid">
                    <div>
                      <span>Amount</span>
                      <strong>{formatAmount(item.amount)}</strong>
                    </div>
                    <div>
                      <span>Match Score</span>
                      <strong>{item.matchScore}%</strong>
                    </div>
                    <div>
                      <span>Readiness</span>
                      <strong>{item.readinessScore}%</strong>
                    </div>
                    <div>
                      <span>Win Probability</span>
                      <strong>{item.winningChance}%</strong>
                    </div>
                  </div>
                  <div className="eligibility-row">
                    <strong>Eligibility:</strong>
                    <span>{item.eligibilitySummary}</span>
                  </div>
                  <div className="missing-row">
                    <strong>Missing:</strong>
                    <span>{item.missingItems.length ? item.missingItems.join(', ') : 'No critical gaps found'}</span>
                  </div>
                  <div className="button-row">
                    <button
                      className="primary-button"
                      onClick={() => {
                        setStatuses((current) => ({ ...current, [item.id]: 'In Progress' }));
                        router.push(`/scholarship/${item.id}`);
                      }}
                    >
                      Start Application
                    </button>
                    <button
                      className={status === 'Saved' ? 'secondary-button secondary-active' : 'secondary-button'}
                      onClick={() => setStatuses((current) => ({ ...current, [item.id]: 'Saved' }))}
                    >
                      {status === 'Saved' ? 'Saved' : 'Save'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="profile-summary card">
          <h2>Profile summary</h2>
          <div className="summary-grid">
            <div><strong>Grade:</strong><span>{profile.grade}</span></div>
            <div><strong>GPA:</strong><span>{profile.gpa}</span></div>
            <div><strong>Major:</strong><span>{profileMajor}</span></div>
            <div><strong>Income:</strong><span>{profile.income}</span></div>
            <div><strong>Activities:</strong><span>{activitiesText}</span></div>
            <div><strong>Completion:</strong><span>{vault ? `${Math.round((Object.values(vault.personal).filter((value) => value.trim()).length + Object.values(vault.academic).filter((value) => value.trim()).length + Object.values(vault.documents).filter((value) => value.trim()).length + Object.values(vault.essays).filter((value) => value.trim()).length + (vault.activities.length > 0 ? 1 : 0) + (vault.awards.length > 0 ? 1 : 0) + (vault.workExperience.length > 0 ? 1 : 0)) / (9 + 9 + 4 + 3 + 3) * 100)}%` : 'N/A'}</span></div>
          </div>
        </section>
      </div>
    </main>
  );
};

export default Roadmap;
