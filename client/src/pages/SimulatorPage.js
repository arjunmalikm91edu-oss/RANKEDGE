import React, { useEffect, useState } from 'react';
import { sendRequest } from '../utils/request';

const GRADE_POINTS = { 'A+': 10, A: 9, 'B+': 8, B: 7, C: 6, D: 5, E: 4, F: 0 };

export default function SimulatorPage() {
  const [currentCgpa, setCurrentCgpa] = useState(0);
  const [completedCredits, setCompletedCredits] = useState(0);
  const [targetCgpa, setTargetCgpa] = useState('8.5');
  const [upcomingCredits, setUpcomingCredits] = useState('22');

  const [mockSubjects, setMockSubjects] = useState([
    { id: 1, name: 'Core Subject 1', credits: 4, grade: 'A+' },
    { id: 2, name: 'Core Subject 2', credits: 4, grade: 'A' },
    { id: 3, name: 'Core Subject 3', credits: 4, grade: 'A' },
    { id: 4, name: 'Elective Course', credits: 3, grade: 'B+' },
    { id: 5, name: 'Practical Lab', credits: 2, grade: 'A+' }
  ]);

  useEffect(() => {
    sendRequest('/analytics/summary')
      .then((data) => {
        setCurrentCgpa(data.cgpa || 0);
        setCompletedCredits(data.totalCredits || 0);
        if (data.user && data.user.target_cgpa) {
          setTargetCgpa(String(data.user.target_cgpa));
        }
      })
      .catch(() => {});
  }, []);

  const targetNum = parseFloat(targetCgpa) || 0;
  const upcomingNum = parseFloat(upcomingCredits) || 0;
  const currentPoints = currentCgpa * completedCredits;
  const requiredSgpa = upcomingNum > 0
    ? ((targetNum * (completedCredits + upcomingNum)) - currentPoints) / upcomingNum
    : 0;

  let feasibilityText = 'Achievable with steady preparation';
  let feasibilityClass = 'badge-ok';
  if (requiredSgpa > 10) {
    feasibilityText = 'Not possible in a single semester (exceeds 10.0 SGPA)';
    feasibilityClass = 'badge-danger';
  } else if (requiredSgpa > 9.0) {
    feasibilityText = 'Challenging — aim mostly for A+ and A grades';
    feasibilityClass = 'badge-warn';
  } else if (requiredSgpa <= 0) {
    feasibilityText = 'You have already exceeded this CGPA target';
    feasibilityClass = 'badge-ok';
  }

  const simCredits = mockSubjects.reduce((sum, s) => sum + Number(s.credits || 0), 0);
  const simPoints = mockSubjects.reduce(
    (sum, s) => sum + Number(s.credits || 0) * (GRADE_POINTS[s.grade] ?? 0),
    0
  );
  const simSgpa = simCredits > 0 ? simPoints / simCredits : 0;
  const projectedCgpa = (completedCredits + simCredits) > 0
    ? (currentPoints + simPoints) / (completedCredits + simCredits)
    : 0;

  function updateMock(id, field, value) {
    setMockSubjects((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  }

  function addMockRow() {
    setMockSubjects((prev) => [
      ...prev,
      { id: Date.now(), name: `Subject ${prev.length + 1}`, credits: 3, grade: 'A' }
    ]);
  }

  function removeMockRow(id) {
    setMockSubjects((prev) => prev.filter((item) => item.id !== id));
  }

  return (
    <div className="page-container">
      <div className="page-head">
        <div>
          <h1>Target CGPA &amp; Grade Simulator</h1>
          <p className="muted-text">Plan the exact SGPA required next semester or test custom grade combinations.</p>
        </div>
      </div>

      <div className="two-col-grid">
        <section className="panel-card">
          <h2>Required SGPA Calculator</h2>
          <div className="sim-stats">
            <div>
              <span className="kpi-label">Current CGPA</span>
              <strong>{currentCgpa.toFixed(2)}</strong>
            </div>
            <div>
              <span className="kpi-label">Completed Credits</span>
              <strong>{completedCredits}</strong>
            </div>
          </div>

          <div className="stacked-form" style={{ marginTop: '16px' }}>
            <div className="field-block">
              <label>Desired Target CGPA</label>
              <input
                type="number"
                step="0.1"
                min="4.0"
                max="10.0"
                value={targetCgpa}
                onChange={(e) => setTargetCgpa(e.target.value)}
              />
            </div>

            <div className="field-block">
              <label>Next Semester Total Credits</label>
              <input
                type="number"
                step="1"
                min="1"
                max="40"
                value={upcomingCredits}
                onChange={(e) => setUpcomingCredits(e.target.value)}
              />
            </div>
          </div>

          <div className="result-box">
            <span className="kpi-label">Required Next-Semester SGPA</span>
            <strong className="result-big">{Math.max(0, requiredSgpa).toFixed(2)}</strong>
            <span className={feasibilityClass}>{feasibilityText}</span>
          </div>
        </section>

        <section className="panel-card">
          <div className="semester-header">
            <h2>What-If Next Semester Builder</h2>
            <button type="button" className="btn-outline" onClick={addMockRow}>+ Add Row</button>
          </div>

          <table className="clean-table">
            <thead>
              <tr>
                <th>Subject</th>
                <th>Credits</th>
                <th>Expected Grade</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {mockSubjects.map((s) => (
                <tr key={s.id}>
                  <td>
                    <input
                      type="text"
                      className="inline-input"
                      value={s.name}
                      onChange={(e) => updateMock(s.id, 'name', e.target.value)}
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      className="inline-input sm"
                      min="1"
                      max="10"
                      value={s.credits}
                      onChange={(e) => updateMock(s.id, 'credits', Number(e.target.value))}
                    />
                  </td>
                  <td>
                    <select
                      className="grade-select"
                      value={s.grade}
                      onChange={(e) => updateMock(s.id, 'grade', e.target.value)}
                    >
                      {Object.keys(GRADE_POINTS).map((g) => (
                        <option key={g} value={g}>{g}</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <button type="button" className="btn-danger-sm" onClick={() => removeMockRow(s.id)}>
                      X
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="sim-stats" style={{ marginTop: '16px' }}>
            <div>
              <span className="kpi-label">Simulated SGPA</span>
              <strong>{simSgpa.toFixed(2)}</strong>
            </div>
            <div>
              <span className="kpi-label">Projected New CGPA</span>
              <strong style={{ color: '#0d9488' }}>{projectedCgpa.toFixed(2)}</strong>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
