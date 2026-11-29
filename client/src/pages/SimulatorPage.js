import React, { useState, useEffect } from 'react';
import { sendRequest } from '../utils/request';
import { useSession } from '../context/SessionContext';
import {
  TOTAL_DEGREE_CREDITS,
  GRADE_LIST,
  computeSummary,
  solveTargetCgpa,
  convertMarksToAktuGrade
} from '../utils/aktuCalculator';

export default function SimulatorPage({ onToast }) {
  const { user } = useSession();
  const [courses, setCourses] = useState([]);

  // 1. Reverse Target Solver state
  const [targetCgpa, setTargetCgpa] = useState(user?.target_cgpa || 8.0);
  const [remainingCredits, setRemainingCredits] = useState(80);

  // 2. What-If Sandbox state (temporary overrides map: { courseId: grade })
  const [overrides, setOverrides] = useState({});
  const [selectedSem, setSelectedSem] = useState('all');

  // 3. AKTU Marks-to-Grade Helper state
  const [internalMarks, setInternalMarks] = useState(24);
  const [externalMarks, setExternalMarks] = useState(48);

  useEffect(() => {
    async function fetchAll() {
      try {
        const data = await sendRequest('/courses');
        setCourses(data);
        const stats = computeSummary(data);
        const autoRemaining = Math.max(0, TOTAL_DEGREE_CREDITS - stats.earnedCredits);
        setRemainingCredits(autoRemaining > 0 ? autoRemaining : 20);
      } catch (err) {
        onToast(err.message);
      }
    }
    fetchAll();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currentStats = computeSummary(courses);
  const solver = solveTargetCgpa(
    currentStats.totalPoints,
    currentStats.attemptedCredits,
    parseFloat(targetCgpa) || 0,
    parseInt(remainingCredits, 10) || 0
  );

  // Build simulated courses array without altering database
  const simulatedCourses = courses.map((c) =>
    overrides[c.id] ? { ...c, grade: overrides[c.id] } : c
  );
  const simStats = computeSummary(simulatedCourses);
  const cgpaDelta = simStats.gpa - currentStats.gpa;
  const changedCount = Object.keys(overrides).length;

  // Group saved courses by semester for clean side-by-side cards
  const activeSemesters = [];
  for (let sem = 1; sem <= 8; sem++) {
    const semItems = courses.filter((c) => Number(c.semester) === sem);
    if (semItems.length > 0) {
      const simSemItems = simulatedCourses.filter((c) => Number(c.semester) === sem);
      activeSemesters.push({
        semester: sem,
        courses: semItems,
        savedSgpa: computeSummary(semItems).gpa,
        simSgpa: computeSummary(simSemItems).gpa
      });
    }
  }

  const visibleSemesters = selectedSem === 'all'
    ? activeSemesters
    : activeSemesters.filter((s) => s.semester === Number(selectedSem));

  function handleSandboxGrade(courseId, originalGrade, newGrade) {
    setOverrides((prev) => {
      const next = { ...prev };
      if (newGrade === originalGrade) {
        delete next[courseId];
      } else {
        next[courseId] = newGrade;
      }
      return next;
    });
  }

  function simulateClearBacklogs() {
    const next = { ...overrides };
    courses.forEach((c) => {
      if (c.grade === 'F') {
        next[c.id] = 'B+';
      }
    });
    setOverrides(next);
  }

  const marksResult = convertMarksToAktuGrade(internalMarks, externalMarks);

  return (
    <div className="page-wrap page-fade">
      <div className="page-header-row">
        <div>
          <h1>Target &amp; What-If Simulator</h1>
          <p className="muted">All calculations here are read-only previews and never change your saved grades.</p>
        </div>
      </div>

      {/* Top Row: Reverse Target Solver + Marks-to-Grade Helper */}
      <div className="two-col-grid">
        <div className="panel">
          <h2>Reverse Target CGPA Solver</h2>
          <p className="muted panel-sub">Find the exact average SGPA needed across your remaining credits.</p>

          <div className="sim-inputs-row">
            <div className="field-block">
              <label>Desired Final CGPA</label>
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
              <label>Remaining Credits</label>
              <input
                type="number"
                min="1"
                max="160"
                value={remainingCredits}
                onChange={(e) => setRemainingCredits(e.target.value)}
              />
            </div>
          </div>

          <div className={`solver-result box-${solver.feasibility}`}>
            <div className="solver-row">
              <div>
                <div className="small-muted">Required Future SGPA</div>
                <div className="solver-big">{solver.requiredSgpa.toFixed(2)}</div>
              </div>
              <div>
                <div className="small-muted">Max Possible CGPA Ceiling</div>
                <div className="solver-big">{solver.maxPossibleCgpa.toFixed(2)}</div>
              </div>
            </div>
            <div className="solver-label">{solver.label}</div>
            <div className="small-muted">
              Based on current CGPA {currentStats.gpa.toFixed(2)} ({currentStats.attemptedCredits} attempted credits).
            </div>
          </div>
        </div>

        <div className="panel">
          <h2>AKTU Marks-to-Grade Helper</h2>
          <p className="muted panel-sub">Checks AKTU minimum pass rule (21/70 external and 40/100 total).</p>

          <div className="sim-inputs-row">
            <div className="field-block">
              <label>Internal Marks (0 - 30)</label>
              <input
                type="number"
                min="0"
                max="30"
                value={internalMarks}
                onChange={(e) => setInternalMarks(e.target.value)}
              />
            </div>

            <div className="field-block">
              <label>External Marks (0 - 70)</label>
              <input
                type="number"
                min="0"
                max="70"
                value={externalMarks}
                onChange={(e) => setExternalMarks(e.target.value)}
              />
            </div>
          </div>

          {marksResult.valid ? (
            <div className={`solver-result ${marksResult.passed ? 'box-comfortable' : 'box-impossible'}`}>
              <div className="solver-row">
                <div>
                  <div className="small-muted">Total Marks</div>
                  <div className="solver-big">{marksResult.total} / 100</div>
                </div>
                <div>
                  <div className="small-muted">AKTU Grade</div>
                  <div className="solver-big">{marksResult.grade} ({marksResult.points})</div>
                </div>
              </div>
              <div className="solver-label">{marksResult.reason}</div>
              <div className="small-muted">{marksResult.nextTarget}</div>
            </div>
          ) : (
            <div className="form-error">{marksResult.message}</div>
          )}
        </div>
      </div>

      {/* Bottom Section: What-If Grade Sandbox with Side-by-Side Semesters */}
      <div className="panel">
        <div className="panel-title-row">
          <div>
            <h2>What-If Grade Sandbox</h2>
            <p className="muted">Compare semesters side by side and test grade changes without affecting your saved database.</p>
          </div>

          <div className="sandbox-actions">
            {currentStats.backlogCount > 0 && (
              <button type="button" className="btn-teal btn-sm" onClick={simulateClearBacklogs}>
                Simulate Clearing F -&gt; B+
              </button>
            )}
            {changedCount > 0 && (
              <button type="button" className="btn-outline btn-sm" onClick={() => setOverrides({})}>
                Reset ({changedCount})
              </button>
            )}
          </div>
        </div>

        <div className="sandbox-compare">
          <div className="compare-box">
            <span className="small-muted">Saved CGPA</span>
            <strong>{currentStats.gpa.toFixed(2)}</strong>
          </div>
          <div className="compare-box highlight-box">
            <span className="small-muted">Simulated CGPA</span>
            <div className="compare-inline">
              <strong className="teal-text">{simStats.gpa.toFixed(2)}</strong>
              <span className={cgpaDelta >= 0 ? 'delta-pill up' : 'delta-pill down'}>
                {cgpaDelta >= 0 ? `+${cgpaDelta.toFixed(2)}` : cgpaDelta.toFixed(2)}
              </span>
            </div>
          </div>
          <div className="compare-box">
            <span className="small-muted">Simulated Backlogs</span>
            <strong>{simStats.backlogCount}</strong>
          </div>
        </div>

        {activeSemesters.length === 0 ? (
          <p className="muted empty-table-msg">Add subjects in the Semesters page to run What-If simulations.</p>
        ) : (
          <>
            {/* Semester Filter Tabs */}
            <div className="sem-filter-bar">
              <button
                type="button"
                className={selectedSem === 'all' ? 'sem-tab active' : 'sem-tab'}
                onClick={() => setSelectedSem('all')}
              >
                All Semesters (Side by Side)
              </button>
              {activeSemesters.map((s) => (
                <button
                  key={s.semester}
                  type="button"
                  className={selectedSem === String(s.semester) ? 'sem-tab active' : 'sem-tab'}
                  onClick={() => setSelectedSem(String(s.semester))}
                >
                  Sem {s.semester}
                </button>
              ))}
            </div>

            {/* Side-by-Side Semester Cards */}
            <div className={selectedSem === 'all' ? 'sim-sem-grid' : 'sim-sem-single'}>
              {visibleSemesters.map((semBlock) => {
                const sgpaDiff = semBlock.simSgpa - semBlock.savedSgpa;
                return (
                  <div key={semBlock.semester} className="sim-sem-card">
                    <div className="sim-sem-head">
                      <div>
                        <strong>Semester {semBlock.semester}</strong>
                        <span className="small-muted"> &middot; {semBlock.courses.length} subjects</span>
                      </div>
                      <div className="sim-sem-sgpa">
                        <span className="small-muted">SGPA: </span>
                        <strong>{semBlock.simSgpa.toFixed(2)}</strong>
                        {Math.abs(sgpaDiff) > 0.001 && (
                          <span className={sgpaDiff > 0 ? 'trend-up' : 'trend-down'}>
                            {' '}({sgpaDiff > 0 ? `+${sgpaDiff.toFixed(2)}` : sgpaDiff.toFixed(2)})
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="sim-course-list">
                      {semBlock.courses.map((c) => {
                        const testGrade = overrides[c.id] || c.grade;
                        const isEdited = Boolean(overrides[c.id]);
                        return (
                          <div
                            key={c.id}
                            className={`sim-course-row ${isEdited ? 'row-edited' : c.grade === 'F' ? 'row-fail' : ''}`}
                          >
                            <div className="sim-course-info">
                              <div className="sim-course-title">
                                <strong>{c.code}</strong>
                                <span>{c.name}</span>
                              </div>
                              <div className="small-muted">
                                {c.credits} cr &middot; Saved: <strong>{c.grade}</strong>
                              </div>
                            </div>

                            <select
                              className="inline-grade-select"
                              value={testGrade}
                              onChange={(e) => handleSandboxGrade(c.id, c.grade, e.target.value)}
                            >
                              {GRADE_LIST.map((g) => (
                                <option key={g} value={g}>{g}</option>
                              ))}
                            </select>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
