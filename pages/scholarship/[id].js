import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import { getScholarshipById } from '../../scholarships';

const STORAGE_VAULT = 'louReStudentVault';
const STORAGE_PROFILE = 'louReStudentProfile';
const STORAGE_STATUS = 'louReStudentMatchStatus';

const ScholarshipDetail = () => {
  const router = useRouter();
  const { id } = router.query;
  const [vault, setVault] = useState(null);
  const [profile, setProfile] = useState(null);
  const [statuses, setStatuses] = useState({});
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const storedVault = window.localStorage.getItem(STORAGE_VAULT);
    if (storedVault) {
      try {
        setVault(JSON.parse(storedVault));
      } catch {
        setVault(null);
      }
    }

    const storedProfile = window.localStorage.getItem(STORAGE_PROFILE);
    if (storedProfile) {
      try {
        setProfile(JSON.parse(storedProfile));
      } catch {
        setProfile(null);
      }
    }

    const storedStatuses = window.localStorage.getItem(STORAGE_STATUS);
    if (storedStatuses) {
      try {
        setStatuses(JSON.parse(storedStatuses));
      } catch {
        setStatuses({});
      }
    }

    setLoaded(true);
  }, []);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_STATUS, JSON.stringify(statuses));
  }, [statuses]);

  const scholarship = useMemo(() => {
    if (!id) return null;
    return getScholarshipById(id);
  }, [id]);

  const status = statuses[id] || 'Not Started';
  const setStatus = (value) => {
    setStatuses((current) => ({ ...current, [id]: value }));
  };

  const copyText = async (value) => {
    try {
      await navigator.clipboard.writeText(value || '');
    } catch (error) {
      console.warn('Clipboard error', error);
    }
  };

  const completionPercentage = useMemo(() => {
    if (!vault) return 0;
    const fields = [
      ...Object.values(vault.personal),
      ...Object.values(vault.academic),
      ...Object.values(vault.documents),
      ...Object.values(vault.essays),
    ];
    const completed = fields.filter((item) => item?.toString().trim()).length;
    return Math.round((completed / fields.length) * 100);
  }, [vault]);

  if (!loaded || !scholarship) {
    return (
      <main className="page-shell">
        <div className="panel">
          <h1>Loading scholarship workspace...</h1>
        </div>
      </main>
    );
  }

  return (
    <main className="page-shell">
      <div className="panel dashboard-panel">
        <header className="dashboard-header">
          <div>
            <p className="eyebrow">Scholarship Workspace</p>
            <h1>{scholarship.name}</h1>
          </div>
          <div className="nav-tabs">
            <button className="nav-tab" onClick={() => router.push('/')}>Home</button>
            <button className="nav-tab" onClick={() => router.push('/vault')}>Vault</button>
            <button className="nav-tab" onClick={() => router.push('/roadmap')}>Scholarship Matches</button>
            <button className="nav-tab active">Workspace</button>
          </div>
        </header>

        <section className="card overview-card">
          <div>
            <span className="eyebrow">Workflow</span>
            <h2>{scholarship.name}</h2>
            <p>{scholarship.description}</p>
          </div>
          <div className="overview-grid">
            <div>
              <span>Award Amount</span>
              <strong>${scholarship.amount.toLocaleString()}</strong>
            </div>
            <div>
              <span>Deadline</span>
              <strong>{scholarship.deadline}</strong>
            </div>
            <div>
              <span>Major</span>
              <strong>{scholarship.major}</strong>
            </div>
            <div>
              <span>Location</span>
              <strong>{scholarship.state}</strong>
            </div>
            <div>
              <span>Website</span>
              <strong>{scholarship.website}</strong>
            </div>
            <div>
              <span>Requirements</span>
              <strong>{scholarship.requirements}</strong>
            </div>
          </div>
        </section>

        <section className="card application-section">
          <h2>Application readiness</h2>
          <div className="summary-grid">
            <div>
              <span>Status</span>
              <strong>{status}</strong>
            </div>
            <div>
              <span>Profile completion</span>
              <strong>{completionPercentage}%</strong>
            </div>
            <div>
              <span>Scholarship deadline</span>
              <strong>{scholarship.deadline}</strong>
            </div>
          </div>
        </section>

        <section className="card application-section">
          <h2>Student information</h2>
          <div className="info-grid">
            {vault && Object.entries({
              Name: `${vault.personal.firstName} ${vault.personal.lastName}`.trim(),
              Email: vault.personal.email,
              Phone: vault.personal.phone,
              Address: vault.personal.address,
              City: vault.personal.city,
              State: vault.personal.state,
              ZIP: vault.personal.zip,
              Birthday: vault.personal.birthday,
              School: vault.academic.schoolName,
              College: vault.academic.college,
              Graduation: vault.academic.graduationYear,
              GPA: vault.academic.gpa,
              Major: vault.academic.intendedMajor,
              Income: vault.academic.householdIncome,
            }).map(([label, value]) => (
              <div className="field-row" key={label}>
                <div>
                  <div className="field-label">{label}</div>
                  <div className="field-value">{value || 'Not provided'}</div>
                </div>
                <button className="copy-button" type="button" onClick={() => copyText(value || label)}>
                  Copy
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="grid-2 card application-section">
          <div>
            <h2>Required documents</h2>
            <ul className="checklist">
              <li>{vault.documents.resume ? '✓ Resume available' : '⚠ Resume missing'}</li>
              <li>{vault.documents.transcript ? '✓ Transcript available' : '⚠ Transcript missing'}</li>
              <li>{vault.documents.recommendationLetter ? '✓ Recommendation letter noted' : '⚠ Recommendation letter missing'}</li>
            </ul>
          </div>
          <div>
            <h2>Essay notes</h2>
            <ul className="checklist">
              <li>{vault.essays.careerGoals ? '✓ Career goals ready' : '⚠ Career goals missing'}</li>
              <li>{vault.essays.leadershipExperience ? '✓ Leadership notes ready' : '⚠ Leadership notes missing'}</li>
              <li>{vault.essays.communityService ? '✓ Community service ready' : '⚠ Community service missing'}</li>
              <li>{vault.essays.personalStatement ? '✓ Personal statement ready' : '⚠ Personal statement missing'}</li>
            </ul>
          </div>
        </section>

        <section className="card application-section">
          <div className="button-row">
            <button className="primary-button" type="button" onClick={() => window.open(scholarship.website, '_blank')}>
              Open Official Scholarship Website
            </button>
            <select value={status} onChange={(event) => setStatus(event.target.value)}>
              {['Not Started', 'In Progress', 'Ready to Submit', 'Submitted', 'Won', 'Rejected'].map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </div>
          <p className="help-copy">Track your application status as you complete essays and open the official site.</p>
        </section>
      </div>
    </main>
  );
};

export default ScholarshipDetail;
