import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';

const initialProfile = {
  name: '',
  grade: '9',
  state: 'Texas',
  gpa: '',
  major: '',
  income: 'Under $30k',
  activities: '',
  goal: 'Enroll in college',
};

export default function Home() {
  const router = useRouter();
  const [profile, setProfile] = useState(initialProfile);

  useEffect(() => {
    const stored = window.localStorage.getItem('louReStudentProfile');
    if (stored) {
      setProfile(JSON.parse(stored));
    }
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setProfile({ ...profile, [name]: value });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    window.localStorage.setItem('louReStudentProfile', JSON.stringify(profile));
    router.push('/roadmap');
  };

  return (
    <main className="page-shell">
      <div className="panel form-panel">
        <header className="hero-row">
          <div>
            <p className="eyebrow">Lou-re Student</p>
            <h1>Get Your Personalized College Funding Roadmap</h1>
            <p className="subtitle">Complete this profile to receive a tailored funding plan and smart next steps.</p>
          </div>
          <div className="nav-tabs">
            <button className="nav-tab active">Home</button>
            <button className="nav-tab" onClick={() => router.push('/vault')}>Vault</button>
            <button className="nav-tab" onClick={() => router.push('/roadmap')}>Scholarship Matches</button>
            <button className="nav-tab" onClick={() => router.push('/application-builder')}>Application Builder</button>
          </div>
        </header>

        <form className="profile-form" onSubmit={handleSubmit}>
          <label>
            Name
            <input name="name" value={profile.name} onChange={handleChange} placeholder="Your full name" required />
          </label>

          <div className="row-wrap">
            <label>
              Grade
              <select name="grade" value={profile.grade} onChange={handleChange}>
                <option value="9">9th grade</option>
                <option value="10">10th grade</option>
                <option value="11">11th grade</option>
                <option value="12">12th grade</option>
              </select>
            </label>

            <label>
              State
              <select name="state" value={profile.state} onChange={handleChange}>
                <option>Texas</option>
                <option>California</option>
                <option>New York</option>
                <option>Florida</option>
                <option>Other</option>
              </select>
            </label>
          </div>

          <div className="row-wrap">
            <label>
              GPA
              <input name="gpa" type="number" step="0.01" min="0" max="4" value={profile.gpa} onChange={handleChange} placeholder="3.8" required />
            </label>

            <label>
              Interested major
              <input name="major" value={profile.major} onChange={handleChange} placeholder="Engineering, Business, etc." required />
            </label>
          </div>

          <label>
            Household income range
            <select name="income" value={profile.income} onChange={handleChange}>
              <option>Under $30k</option>
              <option>$30k-$60k</option>
              <option>$60k-$100k</option>
              <option>Over $100k</option>
            </select>
          </label>

          <label>
            Activities / interests
            <textarea name="activities" value={profile.activities} onChange={handleChange} placeholder="Clubs, sports, volunteering" rows="3" />
          </label>

          <label>
            College goal
            <select name="goal" value={profile.goal} onChange={handleChange}>
              <option>Enroll in college</option>
              <option>Earn scholarships</option>
              <option>Submit FAFSA</option>
              <option>Find grants</option>
            </select>
          </label>

          <button className="primary-button" type="submit">Create my roadmap</button>
        </form>
      </div>
    </main>
  );
}
