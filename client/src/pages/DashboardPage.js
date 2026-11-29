import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { sendRequest } from '../utils/request';
import { useSession } from '../context/SessionContext';
import {
  TOTAL_DEGREE_CREDITS,
  computeSummary,
  getSemesterBreakdown,
  getYearlyYGPA,
  getTheoryVsLab,
  getGradeDistribution,
  getPromotionStatus,
  getPlacementTiers,
  getRoiInsights
} from '../utils/aktuCalculator';

export default function DashboardPage({ onToast }) {
  const { user, refreshUser } = useSession();
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [targetInput, setTargetInput] = useState(user?.target_cgpa || 8.0);
  const [loading, setLoading] = useState(true);

  async function loadCourses() {
    try {
      const data = await sendRequest('/courses');
      setCourses(data);
    } catch (err) {
      onToast(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCourses();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (user?.target_cgpa) {
      setTargetInput(user.target_cgpa);
    }
  }, [user]);

  async function handleSaveTarget(e) {
    e.preventDefault();
    try {
      await sendRequest('/auth/target', {
        method: 'PUT',
        body: JSON.stringify({ target_cgpa: parseFloat(targetInput) })
      });
      await refreshUser();
      onToast('Target CGPA updated');
    } catch (err) {
      onToast(err.message);
    }
  }

  const summary = computeSummary(courses);
  const semesters = getSemesterBreakdown(courses);
  const yearlyList = getYearlyYGPA(courses);
  const split = getTheoryVsLab(courses);
  const distribution = getGradeDistribution(courses);
  const promotion = getPromotionStatus(summary.gpa, summary.backlogCount, courses.length);
  const tiers = getPlacementTiers(summary.gpa, summary.backlogCount);
  const roi = getRoiInsights(courses);

  const creditPercent = Math.min(100, Math.round((summary.earnedCredits / TOTAL_DEGREE_CREDITS) * 100));
  const savedTarget = Number(user?.target_cgpa || 8.0);
  const targetGap = savedTarget - summary.gpa;

  // Trend between latest two recorded semesters
  let trendText = 'Need 2+ semesters for trend';
  let trendClass = 'trend-neutral';
  if (semesters.length >= 2) {
    const latest = semesters[semesters.length - 1];
    const prev = semesters[semesters.length - 2];
    const diff = latest.sgpa - prev.sgpa;
    if (diff >= 0) {
      trendText = `+${diff.toFixed(2)} from Sem ${prev.semester} to Sem ${latest.semester}`;
      trendClass = 'trend-up';
    } else {
      trendText = `${diff.toFixed(2)} from Sem ${prev.semester} to Sem ${latest.semester}`;
      trendClass = 'trend-down';
    }
  }

  if (loading) {
    return <div className="page-wrap"><p className="muted">Loading academic overview...</p></div>;
  }

  return (
    <div className="page-wrap page-fade">
      <div className="page-header-row">
        <div>
          <h1>Academic Overview</h1>
          <p className="muted">
            {user?.username} ({user?.branch}) &middot; <span className={trendClass}>{trendText}</span>
          </p>
        </div>

        <form onSubmit={handleSaveTarget} className="target-inline-form">
          <label htmlFor="targetCgpa">Target CGPA:</label>
          <input
            id="targetCgpa"
            type="number"
            step="0.1"
            min="4.0"
            max="10.0"
            value={targetInput}
            onChange={(e) => setTargetInput(e.target.value)}
            required
          />
          <button type="submit" className="btn-teal btn-sm">Save</button>
        </form>
      </div>

      {/* Top 4 KPI Summary Cards */}
      <div className="kpi-grid">
        <div className="panel kpi-card">
          <div className="kpi-label">Cumulative CGPA</div>
          <div className="kpi-value teal-text">{summary.gpa.toFixed(2)}</div>
          <div className="kpi-sub">
            {targetGap > 0
              ? `${targetGap.toFixed(2)} below your ${savedTarget.toFixed(1)} target`
              : `Reached your ${savedTarget.toFixed(1)} target`}
          </div>
        </div>

        <div className="panel kpi-card">
          <div className="kpi-label">AKTU Percentage</div>
          <div className="kpi-value">{summary.percentage.toFixed(1)}%</div>
          <div className="kpi-sub">Formula: (CGPA - 0.75) x 10</div>
        </div>

        <div className="panel kpi-card">
          <div className="kpi-label">Credits Earned</div>
          <div className="kpi-value">
            {summary.earnedCredits} <span className="kpi-small">/ {TOTAL_DEGREE_CREDITS}</span>
          </div>
          <div className="bar-track">
            <div className="bar-fill teal-bg" style={{ width: `${creditPercent}%` }} />
          </div>
          <div className="kpi-sub">{creditPercent}% of B.Tech degree completed</div>
        </div>

        <div className={`panel kpi-card status-${promotion.status}`}>
          <div className="kpi-label">AKTU Standing</div>
          <div className="kpi-status-title">{promotion.title}</div>
          <div className="kpi-sub">{promotion.detail}</div>
        </div>
      </div>

      {courses.length === 0 ? (
        <div className="panel empty-banner">
          <h3>No subjects recorded yet</h3>
          <p className="muted">Go to Semesters and load an AKTU syllabus preset in one click to unlock your dashboard insights.</p>
          <button type="button" className="btn-teal" onClick={() => navigate('/semesters')}>
            Open Semesters
          </button>
        </div>
      ) : (
        <>
          {/* Row 2: Semester SGPA Bars + YGPA & Theory/Lab */}
          <div className="two-col-grid">
            <div className="panel">
              <div className="panel-title-row">
                <h2>Semester SGPA Trend</h2>
                <button type="button" className="btn-link" onClick={() => navigate('/semesters')}>
                  Manage Grades
                </button>
              </div>

              <div className="bar-chart-list">
                {semesters.map((s) => (
                  <div key={s.semester} className="bar-row">
                    <div className="bar-row-head">
                      <span>
                        <strong>Semester {s.semester}</strong> ({s.count} subjects)
                        {s.backlogCount > 0 && <span className="badge-danger"> {s.backlogCount} F</span>}
                      </span>
                      <strong>{s.sgpa.toFixed(2)}</strong>
                    </div>
                    <div className="bar-track">
                      <div
                        className={`bar-fill ${s.backlogCount > 0 ? 'amber-bg' : 'teal-bg'}`}
                        style={{ width: `${Math.min(100, (s.sgpa / 10) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="panel">
              <h2>Yearly GPA (YGPA) &amp; Split</h2>

              <div className="ygpa-list">
                {yearlyList.map((y) => (
                  <div key={y.year} className="ygpa-row">
                    <div>
                      <strong>{y.label}</strong>
                      <div className="small-muted">
                        Earned: {y.earnedCredits} cr {y.backlogCount > 0 ? `| ${y.backlogCount} Carry-Over` : '| Clear'}
                      </div>
                    </div>
                    <div className="ygpa-score">{y.ygpa.toFixed(2)}</div>
                  </div>
                ))}
              </div>

              <div className="split-box">
                <div className="split-item">
                  <span className="small-muted">Theory Avg (3-4 cr)</span>
                  <strong>{split.theoryAvg.toFixed(2)}</strong>
                  <span className="small-muted">{split.theoryCount} papers</span>
                </div>
                <div className="split-item">
                  <span className="small-muted">Lab Avg (1-2 cr)</span>
                  <strong>{split.labAvg.toFixed(2)}</strong>
                  <span className="small-muted">{split.labCount} labs</span>
                </div>
              </div>
            </div>
          </div>

          {/* Row 3: Placement Cutoffs + Backlog / Best ROI Upgrade Finder */}
          <div className="two-col-grid">
            <div className="panel">
              <h2>Placement &amp; Honours Eligibility</h2>
              <p className="muted panel-sub">Checked automatically against your CGPA and active carry-overs.</p>

              <div className="tier-list">
                {tiers.map((t) => (
                  <div key={t.name} className={`tier-row ${t.eligible ? 'tier-pass' : 'tier-lock'}`}>
                    <div>
                      <strong>{t.name}</strong>
                      <div className="small-muted">
                        Cutoff: {t.minCgpa.toFixed(1)} CGPA {t.requireZeroBacklogs ? '& 0 Backlogs' : ''}
                      </div>
                    </div>
                    <span className={t.eligible ? 'pill-pass' : 'pill-lock'}>{t.note}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="panel">
              <div className="panel-title-row">
                <h2>High-Impact &amp; Carry-Over Insights</h2>
                <button type="button" className="btn-link" onClick={() => navigate('/simulator')}>
                  Test in Simulator
                </button>
              </div>

              {roi.backlogs.length > 0 && (
                <div className="alert-box-red">
                  <div className="alert-box-title">Active Carry-Over Papers ({roi.backlogs.length})</div>
                  {roi.backlogs.map((b) => (
                    <div key={b.id} className="roi-item">
                      <div>
                        <strong>{b.code} - {b.name}</strong> (Sem {b.semester}, {b.credits} cr)
                      </div>
                      <div className="small-muted">
                        Clearing F to B+ raises CGPA by <strong>+{b.cgpaGain.toFixed(2)}</strong> (to {b.projectedCgpa.toFixed(2)})
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="roi-section">
                <div className="roi-heading">Best ROI Subjects to Improve</div>
                {roi.topUpgrades.length === 0 ? (
                  <p className="muted">All passed subjects are already at A+.</p>
                ) : (
                  roi.topUpgrades.map((item) => (
                    <div key={item.id} className="roi-card">
                      <div>
                        <strong>{item.code} - {item.name}</strong>
                        <div className="small-muted">
                          Sem {item.semester} &middot; {item.credits} Credits &middot; Current: {item.grade}
                        </div>
                      </div>
                      <div className="roi-gain">
                        +{item.cgpaGain.toFixed(2)} CGPA
                        <div className="small-muted">if {item.grade} -&gt; {item.targetGrade}</div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Row 4: Grade Distribution */}
          <div className="panel">
            <h2>Grade Distribution ({courses.length} Total Subjects)</h2>
            <div className="dist-grid">
              {distribution.map((d) => (
                <div key={d.grade} className="dist-item">
                  <div className="bar-row-head">
                    <strong>{d.grade}</strong>
                    <span className="small-muted">{d.count} ({d.percent}%)</span>
                  </div>
                  <div className="bar-track">
                    <div
                      className={`bar-fill ${d.grade === 'F' ? 'red-bg' : 'teal-bg'}`}
                      style={{ width: `${d.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
