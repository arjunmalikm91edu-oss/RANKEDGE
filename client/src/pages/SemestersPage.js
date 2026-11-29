import React, { useState, useEffect } from 'react';
import { sendRequest } from '../utils/request';
import { GRADE_LIST, computeSummary, getPoints } from '../utils/aktuCalculator';

const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];

export default function SemestersPage({ onToast }) {
  const [courses, setCourses] = useState([]);
  const [activeSem, setActiveSem] = useState(3);

  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [credits, setCredits] = useState(4);
  const [grade, setGrade] = useState('A');
  const [busyPreset, setBusyPreset] = useState(false);

  async function loadCourses() {
    try {
      const data = await sendRequest('/courses');
      setCourses(data);
    } catch (err) {
      onToast(err.message);
    }
  }

  useEffect(() => {
    loadCourses();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const semCourses = courses.filter((c) => Number(c.semester) === activeSem);
  const semStats = computeSummary(semCourses);

  async function handleAddCourse(e) {
    e.preventDefault();
    if (!code.trim() || !name.trim()) return;

    try {
      await sendRequest('/courses', {
        method: 'POST',
        body: JSON.stringify({
          semester: activeSem,
          code: code.trim(),
          name: name.trim(),
          credits: Number(credits),
          grade
        })
      });
      setCode('');
      setName('');
      setCredits(4);
      setGrade('A');
      loadCourses();
      onToast('Subject added');
    } catch (err) {
      onToast(err.message);
    }
  }

  async function handleGradeChange(courseId, newGrade) {
    try {
      await sendRequest(`/courses/${courseId}/grade`, {
        method: 'PUT',
        body: JSON.stringify({ grade: newGrade })
      });
      setCourses((prev) =>
        prev.map((c) => (c.id === courseId ? { ...c, grade: newGrade } : c))
      );
      onToast('Grade updated');
    } catch (err) {
      onToast(err.message);
    }
  }

  async function handleDeleteCourse(courseId) {
    try {
      await sendRequest(`/courses/${courseId}`, { method: 'DELETE' });
      setCourses((prev) => prev.filter((c) => c.id !== courseId));
      onToast('Subject removed');
    } catch (err) {
      onToast(err.message);
    }
  }

  async function handleLoadPreset() {
    setBusyPreset(true);
    try {
      const res = await sendRequest(`/courses/preset/${activeSem}`, { method: 'POST' });
      await loadCourses();
      onToast(res.message);
    } catch (err) {
      onToast(err.message);
    } finally {
      setBusyPreset(false);
    }
  }

  return (
    <div className="page-wrap page-fade">
      <div className="page-header-row">
        <div>
          <h1>Semester Course Manager</h1>
          <p className="muted">Load AKTU syllabus presets or update grades directly in the table.</p>
        </div>

        {activeSem <= 4 && (
          <button
            type="button"
            className="btn-teal"
            onClick={handleLoadPreset}
            disabled={busyPreset}
          >
            {busyPreset ? 'Loading...' : `Load AKTU Sem ${activeSem} Preset`}
          </button>
        )}
      </div>

      {/* Semester Tabs */}
      <div className="sem-tabs">
        {SEMESTERS.map((sem) => {
          const count = courses.filter((c) => Number(c.semester) === sem).length;
          return (
            <button
              key={sem}
              type="button"
              className={activeSem === sem ? 'sem-tab active' : 'sem-tab'}
              onClick={() => setActiveSem(sem)}
            >
              Sem {sem} {count > 0 && <span className="tab-count">{count}</span>}
            </button>
          );
        })}
      </div>

      {/* Active Semester Summary Strip */}
      <div className="sem-summary-strip panel">
        <div>
          <span className="small-muted">Semester {activeSem} SGPA</span>
          <div className="strip-val teal-text">{semStats.gpa.toFixed(2)}</div>
        </div>
        <div>
          <span className="small-muted">Earned / Attempted Credits</span>
          <div className="strip-val">{semStats.earnedCredits} / {semStats.attemptedCredits}</div>
        </div>
        <div>
          <span className="small-muted">Carry-Over Papers</span>
          <div className={`strip-val ${semStats.backlogCount > 0 ? 'red-text' : ''}`}>
            {semStats.backlogCount}
          </div>
        </div>
      </div>

      {/* Add Subject Form */}
      <form onSubmit={handleAddCourse} className="panel add-course-form">
        <input
          type="text"
          placeholder="Code (e.g. BCS301)"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          required
        />
        <input
          type="text"
          placeholder="Subject Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <select value={credits} onChange={(e) => setCredits(e.target.value)} title="Credits">
          {[1, 2, 3, 4, 5, 6].map((cr) => (
            <option key={cr} value={cr}>{cr} Credit{cr > 1 ? 's' : ''}</option>
          ))}
        </select>
        <select value={grade} onChange={(e) => setGrade(e.target.value)} title="Grade">
          {GRADE_LIST.map((g) => (
            <option key={g} value={g}>{g} ({getPoints(g)})</option>
          ))}
        </select>
        <button type="submit" className="btn-teal">Add Subject</button>
      </form>

      {/* Course Table */}
      <div className="panel table-wrap">
        {semCourses.length === 0 ? (
          <p className="muted empty-table-msg">
            No subjects in Semester {activeSem}. {activeSem <= 4 ? 'Use the Load Preset button above or add a subject manually.' : 'Add a subject above.'}
          </p>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Subject Name</th>
                <th>Credits</th>
                <th>Weightage</th>
                <th>Grade</th>
                <th>Points</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {semCourses.map((c) => {
                const weight = semStats.attemptedCredits > 0
                  ? ((Number(c.credits) / semStats.attemptedCredits) * 100).toFixed(1)
                  : '0.0';
                const isFail = c.grade === 'F';
                return (
                  <tr key={c.id} className={isFail ? 'row-fail' : ''}>
                    <td><strong>{c.code}</strong></td>
                    <td>
                      {c.name}
                      {isFail && <span className="badge-danger"> Carry-Over</span>}
                    </td>
                    <td>{c.credits}</td>
                    <td>{weight}%</td>
                    <td>
                      <select
                        className="inline-grade-select"
                        value={c.grade}
                        onChange={(e) => handleGradeChange(c.id, e.target.value)}
                      >
                        {GRADE_LIST.map((g) => (
                          <option key={g} value={g}>{g}</option>
                        ))}
                      </select>
                    </td>
                    <td>{getPoints(c.grade) * Number(c.credits)}</td>
                    <td>
                      <button
                        type="button"
                        className="btn-del"
                        onClick={() => handleDeleteCourse(c.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
