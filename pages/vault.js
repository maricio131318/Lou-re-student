import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';

const STORAGE_KEY = 'louReStudentVault';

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

const getInitialActivity = () => ({ name: '', position: '', years: '', description: '' });
const getInitialAward = () => ({ name: '', year: '', description: '' });
const getInitialWork = () => ({ employer: '', position: '', startDate: '', endDate: '', responsibilities: '' });

const Vault = () => {
  const router = useRouter();
  const [vault, setVault] = useState(initialVault);
  const [loaded, setLoaded] = useState(false);
  const [newActivity, setNewActivity] = useState(getInitialActivity());
  const [newAward, setNewAward] = useState(getInitialAward());
  const [newWork, setNewWork] = useState(getInitialWork());

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setVault(JSON.parse(stored));
      } catch (error) {
        setVault(initialVault);
      }
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(vault));
  }, [vault, loaded]);

  const updatePersonal = (field, value) => {
    setVault((current) => ({
      ...current,
      personal: { ...current.personal, [field]: value },
    }));
  };

  const updateAcademic = (field, value) => {
    setVault((current) => ({
      ...current,
      academic: { ...current.academic, [field]: value },
    }));
  };

  const updateEssays = (field, value) => {
    setVault((current) => ({
      ...current,
      essays: { ...current.essays, [field]: value },
    }));
  };

  const updateDocument = (field, value) => {
    setVault((current) => ({
      ...current,
      documents: { ...current.documents, [field]: value },
    }));
  };

  const addActivity = () => {
    if (!newActivity.name.trim()) return;
    setVault((current) => ({
      ...current,
      activities: [...current.activities, { ...newActivity, id: Date.now().toString() }],
    }));
    setNewActivity(getInitialActivity());
  };

  const addAward = () => {
    if (!newAward.name.trim()) return;
    setVault((current) => ({
      ...current,
      awards: [...current.awards, { ...newAward, id: Date.now().toString() }],
    }));
    setNewAward(getInitialAward());
  };

  const addWork = () => {
    if (!newWork.employer.trim()) return;
    setVault((current) => ({
      ...current,
      workExperience: [...current.workExperience, { ...newWork, id: Date.now().toString() }],
    }));
    setNewWork(getInitialWork());
  };

  const removeItem = (section, id) => {
    setVault((current) => ({
      ...current,
      [section]: current[section].filter((item) => item.id !== id),
    }));
  };

  const completionPercent = useMemo(() => {
    const personalFields = Object.values(vault.personal).filter((value) => value.trim()).length;
    const academicFields = Object.values(vault.academic).filter((value) => value.trim()).length;
    const essayFields = Object.values(vault.essays).filter((value) => value.trim()).length;
    const documentFields = Object.values(vault.documents).filter((value) => value.trim()).length;
    const activityComplete = vault.activities.length > 0 ? 1 : 0;
    const awardComplete = vault.awards.length > 0 ? 1 : 0;
    const workComplete = vault.workExperience.length > 0 ? 1 : 0;

    const totalFields = 9 + 9 + 4 + 3 + 3;
    const completed = personalFields + academicFields + essayFields + documentFields + activityComplete + awardComplete + workComplete;
    return Math.round((completed / totalFields) * 100);
  }, [vault]);

  const documentsUploaded = Object.values(vault.documents).filter((value) => value.trim()).length;
  const essaysCompleted = Object.values(vault.essays).filter((value) => value.trim()).length;
  const profileMajor = vault.academic.intendedMajor.trim()
    ? vault.academic.intendedMajor.trim().replace(/^./, (char) => char.toUpperCase())
    : 'N/A';

  if (!loaded) {
    return (
      <main className="page-shell">
        <div className="panel">
          <h1>Loading Student Vault...</h1>
        </div>
      </main>
    );
  }

  return (
    <main className="page-shell">
      <div className="panel dashboard-panel">
        <header className="dashboard-header">
          <div>
            <p className="eyebrow">Student Vault</p>
            <h1>Vault</h1>
          </div>
          <div className="nav-tabs">
            <button className="nav-tab" onClick={() => router.push('/')}>Home</button>
            <button className="nav-tab active">Vault</button>
            <button className="nav-tab" onClick={() => router.push('/roadmap')}>Scholarship Matches</button>
            <button className="nav-tab" onClick={() => router.push('/application-builder')}>Application Builder</button>
          </div>
        </header>

        <section className="vault-top-card card">
          <div>
            <p className="eyebrow">Build your profile once.</p>
            <h2>Lou-re will automatically prepare scholarship applications using this information.</h2>
          </div>
          <div className="vault-completion">
            <strong>{completionPercent}%</strong>
            <span>Profile completion</span>
          </div>
        </section>

        <section className="vault-summary-grid">
          <div className="stat-card">
            <span>Profile Completion</span>
            <strong>{completionPercent}%</strong>
          </div>
          <div className="stat-card">
            <span>GPA</span>
            <strong>{vault.academic.gpa || 'N/A'}</strong>
          </div>
          <div className="stat-card">
            <span>Major</span>
            <strong>{profileMajor}</strong>
          </div>
          <div className="stat-card">
            <span>College</span>
            <strong>{vault.academic.college || 'N/A'}</strong>
          </div>
          <div className="stat-card">
            <span>Household Income</span>
            <strong>{vault.academic.householdIncome}</strong>
          </div>
          <div className="stat-card">
            <span>Documents Uploaded</span>
            <strong>{documentsUploaded}</strong>
          </div>
          <div className="stat-card">
            <span>Activities</span>
            <strong>{vault.activities.length}</strong>
          </div>
          <div className="stat-card">
            <span>Awards</span>
            <strong>{vault.awards.length}</strong>
          </div>
          <div className="stat-card">
            <span>Work Experience</span>
            <strong>{vault.workExperience.length}</strong>
          </div>
        </section>

        <section className="vault-section card">
          <h2>Personal Information</h2>
          <div className="input-grid">
            <label>
              First Name
              <input value={vault.personal.firstName} onChange={(event) => updatePersonal('firstName', event.target.value)} />
            </label>
            <label>
              Last Name
              <input value={vault.personal.lastName} onChange={(event) => updatePersonal('lastName', event.target.value)} />
            </label>
            <label>
              Email
              <input type="email" value={vault.personal.email} onChange={(event) => updatePersonal('email', event.target.value)} />
            </label>
            <label>
              Phone Number
              <input value={vault.personal.phone} onChange={(event) => updatePersonal('phone', event.target.value)} />
            </label>
            <label>
              Birthday
              <input type="date" value={vault.personal.birthday} onChange={(event) => updatePersonal('birthday', event.target.value)} />
            </label>
            <label>
              Address
              <input value={vault.personal.address} onChange={(event) => updatePersonal('address', event.target.value)} />
            </label>
            <label>
              City
              <input value={vault.personal.city} onChange={(event) => updatePersonal('city', event.target.value)} />
            </label>
            <label>
              State
              <select value={vault.personal.state} onChange={(event) => updatePersonal('state', event.target.value)}>
                <option>Texas</option>
                <option>California</option>
                <option>New York</option>
                <option>Florida</option>
                <option>Other</option>
              </select>
            </label>
            <label>
              ZIP Code
              <input value={vault.personal.zip} onChange={(event) => updatePersonal('zip', event.target.value)} />
            </label>
          </div>
        </section>

        <section className="vault-section card">
          <h2>Academic Profile</h2>
          <div className="input-grid">
            <label>
              School Name
              <input value={vault.academic.schoolName} onChange={(event) => updateAcademic('schoolName', event.target.value)} />
            </label>
            <label>
              College
              <input value={vault.academic.college} onChange={(event) => updateAcademic('college', event.target.value)} />
            </label>
            <label>
              Graduation Year
              <input type="number" value={vault.academic.graduationYear} onChange={(event) => updateAcademic('graduationYear', event.target.value)} />
            </label>
            <label>
              GPA
              <input value={vault.academic.gpa} onChange={(event) => updateAcademic('gpa', event.target.value)} />
            </label>
            <label>
              Intended Major
              <input value={vault.academic.intendedMajor} onChange={(event) => updateAcademic('intendedMajor', event.target.value)} />
            </label>
            <label>
              Household Income
              <select value={vault.academic.householdIncome} onChange={(event) => updateAcademic('householdIncome', event.target.value)}>
                <option>Under $30k</option>
                <option>$30k-$60k</option>
                <option>$60k-$100k</option>
                <option>Over $100k</option>
              </select>
            </label>
            <label>
              Class Rank
              <input value={vault.academic.classRank} onChange={(event) => updateAcademic('classRank', event.target.value)} />
            </label>
            <label>
              SAT Score
              <input value={vault.academic.satScore} onChange={(event) => updateAcademic('satScore', event.target.value)} />
            </label>
            <label>
              ACT Score
              <input value={vault.academic.actScore} onChange={(event) => updateAcademic('actScore', event.target.value)} />
            </label>
          </div>
        </section>

        <section className="vault-section card">
          <h2>Documents</h2>
          <div className="input-grid">
            <label>
              Resume status or link
              <input value={vault.documents.resume} onChange={(event) => updateDocument('resume', event.target.value)} placeholder="Resume ready or link" />
            </label>
            <label>
              Transcript status or link
              <input value={vault.documents.transcript} onChange={(event) => updateDocument('transcript', event.target.value)} placeholder="Transcript ready or link" />
            </label>
            <label>
              Recommendation Letter
              <input value={vault.documents.recommendationLetter} onChange={(event) => updateDocument('recommendationLetter', event.target.value)} placeholder="Teacher or counselor letter" />
            </label>
          </div>
        </section>

        <section className="vault-section card">
          <h2>Activities</h2>
          {vault.activities.length > 0 && (
            <div className="list-grid">
              {vault.activities.map((item) => (
                <div className="summary-item" key={item.id}>
                  <div>
                    <strong>{item.name}</strong>
                    <p>{item.position || 'No position'} · {item.years || 'No years provided'}</p>
                  </div>
                  <button className="secondary-button" type="button" onClick={() => removeItem('activities', item.id)}>
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="input-grid">
            <label>
              Activity Name
              <input value={newActivity.name} onChange={(event) => setNewActivity({ ...newActivity, name: event.target.value })} />
            </label>
            <label>
              Position
              <input value={newActivity.position} onChange={(event) => setNewActivity({ ...newActivity, position: event.target.value })} />
            </label>
            <label>
              Years Participated
              <input value={newActivity.years} onChange={(event) => setNewActivity({ ...newActivity, years: event.target.value })} />
            </label>
            <label className="full-width">
              Description
              <textarea value={newActivity.description} onChange={(event) => setNewActivity({ ...newActivity, description: event.target.value })} rows="3" />
            </label>
          </div>
          <button className="secondary-button" type="button" onClick={addActivity}>Add activity</button>
        </section>

        <section className="vault-section card">
          <h2>Awards</h2>
          {vault.awards.length > 0 && (
            <div className="list-grid">
              {vault.awards.map((item) => (
                <div className="summary-item" key={item.id}>
                  <div>
                    <strong>{item.name}</strong>
                    <p>{item.year || 'No year'} · {item.description || 'No description'}</p>
                  </div>
                  <button className="secondary-button" type="button" onClick={() => removeItem('awards', item.id)}>
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="input-grid">
            <label>
              Award Name
              <input value={newAward.name} onChange={(event) => setNewAward({ ...newAward, name: event.target.value })} />
            </label>
            <label>
              Year
              <input value={newAward.year} onChange={(event) => setNewAward({ ...newAward, year: event.target.value })} />
            </label>
            <label className="full-width">
              Description
              <textarea value={newAward.description} onChange={(event) => setNewAward({ ...newAward, description: event.target.value })} rows="3" />
            </label>
          </div>
          <button className="secondary-button" type="button" onClick={addAward}>Add award</button>
        </section>

        <section className="vault-section card">
          <h2>Work Experience</h2>
          {vault.workExperience.length > 0 && (
            <div className="list-grid">
              {vault.workExperience.map((item) => (
                <div className="summary-item" key={item.id}>
                  <div>
                    <strong>{item.position}</strong>
                    <p>{item.employer} · {item.startDate || 'Start date'} - {item.endDate || 'End date'}</p>
                  </div>
                  <button className="secondary-button" type="button" onClick={() => removeItem('workExperience', item.id)}>
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="input-grid">
            <label>
              Employer
              <input value={newWork.employer} onChange={(event) => setNewWork({ ...newWork, employer: event.target.value })} />
            </label>
            <label>
              Position
              <input value={newWork.position} onChange={(event) => setNewWork({ ...newWork, position: event.target.value })} />
            </label>
            <label>
              Start Date
              <input type="month" value={newWork.startDate} onChange={(event) => setNewWork({ ...newWork, startDate: event.target.value })} />
            </label>
            <label>
              End Date
              <input type="month" value={newWork.endDate} onChange={(event) => setNewWork({ ...newWork, endDate: event.target.value })} />
            </label>
            <label className="full-width">
              Responsibilities
              <textarea value={newWork.responsibilities} onChange={(event) => setNewWork({ ...newWork, responsibilities: event.target.value })} rows="3" />
            </label>
          </div>
          <button className="secondary-button" type="button" onClick={addWork}>Add work item</button>
        </section>

        <section className="vault-section card">
          <h2>Essay Notes</h2>
          <div className="input-grid">
            <label>
              Career Goals
              <textarea value={vault.essays.careerGoals} onChange={(event) => updateEssays('careerGoals', event.target.value)} rows="4" />
            </label>
            <label>
              Leadership Experience
              <textarea value={vault.essays.leadershipExperience} onChange={(event) => updateEssays('leadershipExperience', event.target.value)} rows="4" />
            </label>
            <label>
              Community Service
              <textarea value={vault.essays.communityService} onChange={(event) => updateEssays('communityService', event.target.value)} rows="4" />
            </label>
            <label>
              Personal Statement
              <textarea value={vault.essays.personalStatement} onChange={(event) => updateEssays('personalStatement', event.target.value)} rows="4" />
            </label>
          </div>
        </section>
      </div>
    </main>
  );
};

export default Vault;
