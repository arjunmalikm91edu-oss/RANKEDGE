import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { sendRequest } from '../utils/request';
import { useSession } from '../context/SessionContext';

export default function DashboardPage() {
  const { refreshUser } = useSession();
  const [summary, setSummary] = useState(null);
  const [targetInput, setTargetInput] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [error, setError] = useState('');

  async function loadSummary() {
    try {
      const data = await sendRequest('/analytics/summary');
      setSummary(data);
      setTargetInput(String(data.user.target_cgpa));
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadSummary();
  }, []);

  async function handleTargetSave(e) {
    e.preventDefault();
    setStatusMsg('');
    setError('');
    try {
      const res = await sendRequest('/auth/target', {
        method: 'PUT',
        body: JSON.stringify({ target_cgpa: parseFloat(targetInput) })
      });
      setStatusMsg(`Target CGPA updated to ${res.target_cgpa}`);
      await refreshUser();
      await loadSummary();
    } catch (err) {
      setError(err.message);
    }
  }

  if (!summary) {
    return (
      <div className="page-container">
        {error ? <div className="form-error">{error}</div> : <p className="muted-text">Loading academic dashboard...</p>}
      </div>
    );
  }

  const targetGap = Math.max(0, Math.round((summary.user.target_cgpa - summary.cgpa) * 100) / 100);

  return (
    <div className="page-container">
      <div className="page-head">
        <div>
          <h1>Welcome, {summary.user.username}</h1>
          <p className="muted-text">
            AKTU {summary.user.branch} Academic Performance &amp; Placement Readiness Overview
          </p>
        </div>
        <div className="head-actions">
          <Link to="/semesters" className="btn-teal">Manage Semesters</Link>
          <Link to="/simulator" className="btn-outline">Open Simulator</Link>
        </div>
      </div>

      {error && <div className="form-error">{error}</div>}
      {statusMsg && <div className="form-success">{statusMsg}</div>}

      <div className="kpi-grid">
        <div className="kpi-card highlight">
          <span className="kpi-label">Cumulative CGPA</span>
          <strong className="kpi-value">{summary.cgpa.toFixed(2)}</strong>
          <span className="kpi-sub">Equiv. Percentage: {summary.percentage.toFixed(1)}%</span>
        </div>

        <div className="kpi-card">
          <span className="kpi-label">Latest SGPA</span>
          <strong className="kpi-value">{summary.latestSgpa.toFixed(2)}</strong>
          <span className="kpi-sub">{summary.semestersCompleted} semester(s) tracked</span>
        </div>

        <div className="kpi-card">
          <span className="kpi-label">Total Credits</span>
          <strong className="kpi-value">{summary.totalCredits}</strong>
          <span className="kpi-sub">Active Backlogs: {summary.totalBacklogs}</span>
        </div>

        <div className="kpi-card">
          <span className="kpi-label">Personal Target</span>
          <strong className="kpi-value">{Number(summary.user.target_cgpa).toFixed(2)}</strong>
          <span className="kpi-sub">
            {targetGap === 0 ? 'Target achieved!' : `${targetGap.toFixed(2)} points to reach target`}
          </span>
        </div>
      </div>

      <div className="two-col-grid">
        <section className="panel-card">
          <h2>Semester-wise SGPA Trend</h2>
          {summary.semesterTrend.length === 0 ? (
            <p className="muted-text">
              No semesters added yet. Go to <Link to="/semesters">Semesters</Link> to load a 1-click AKTU preset.
            </p>
          ) : (
            <div className="bar-list">
              {summary.semesterTrend.map((item) => (
                <div key={item.semester_number} className="bar-row">
                  <div className="bar-meta">
                    <span>{item.label} ({item.credits} cr)</span>
                    <strong>{item.sgpa.toFixed(2)}</strong>
                  </div>
                  <div className="bar-track">
                    <div className="bar-fill" style={{ width: `${Math.min(100, item.sgpa * 10)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}

          {summary.ygpaList.length > 0 && (
            <div className="ygpa-strip">
              <h3>Yearly GPA (YGPA)</h3>
              <div className="ygpa-pills">
                {summary.ygpaList.map((y) => (
                  <div key={y.year} className="ygpa-pill">
                    <span>Year {y.year}</span>
                    <strong>{y.ygpa.toFixed(2)}</strong>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        <section className="panel-card">
          <h2>Update Target CGPA</h2>
          <p className="muted-text">Set your placement or AKTU Honours goal between 4.0 and 10.0.</p>
          <form onSubmit={handleTargetSave} className="inline-form">
            <input
              type="number"
              step="0.1"
              min="4.0"
              max="10.0"
              value={targetInput}
              onChange={(e) => setTargetInput(e.target.value)}
              required
            />
            <button type="submit" className="btn-teal">Save Goal</button>
          </form>

          <h2 style={{ marginTop: '24px' }}>Placement &amp; Honours Eligibility</h2>
          <table className="clean-table">
            <thead>
              <tr>
                <th>Benchmark</th>
                <th>Min CGPA</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {summary.cutoffs.map((c) => (
                <tr key={c.label}>
                  <td>{c.label}</td>
                  <td>{c.minCgpa.toFixed(1)}</td>
                  <td>
                    <span className={c.eligible ? 'badge-ok' : 'badge-warn'}>
                      {c.eligible ? 'Eligible' : `Need +${c.gap.toFixed(2)}`}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
}
