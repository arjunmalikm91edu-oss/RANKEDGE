import React, { useEffect, useState } from 'react';
import { sendRequest } from '../utils/request';
import { useSession } from '../context/SessionContext';

const GRADES = ['A+', 'A', 'B+', 'B', 'C', 'D', 'E', 'F'];

export default function SemestersPage() {
  const { user } = useSession();
  const [semesters, setSemesters] = useState([]);
  const [newSemNumber, setNewSemNumber] = useState(1);
  const [activeForms, setActiveForms] = useState({});
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function loadSemesters() {
    try {
      const data = await sendRequest('/semesters');
      setSemesters(data);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadSemesters();
  }, []);

  async function handleAddSemester(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      await sendRequest('/semesters', {
        method: 'POST',
        body: JSON.stringify({ semester_number: Number(newSemNumber) })
      });
      setMessage(`Semester ${newSemNumber} created.`);
      await loadSemesters();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleLoadPreset() {
    setError('');
    setMessage('');
    try {
      const res = await sendRequest('/semesters/preset', {
        method: 'POST',
        body: JSON.stringify({ semester_number: Number(newSemNumber), branch: user?.branch })
      });
      setMessage(`Loaded ${res.count} AKTU preset courses for Semester ${newSemNumber}.`);
      await loadSemesters();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeleteSemester(semId) {
    setError('');
    setMessage('');
    try {
      await sendRequest(`/semesters/${semId}`, { method: 'DELETE' });
      await loadSemesters();
    } catch (err) {
      setError(err.message);
    }
  }

  function updateSubjectDraft(semId, field, value) {
    setActiveForms((prev) => ({
      ...prev,
      [semId]: {
        code: '',
        name: '',
        credits: '3',
        grade: 'A',
        ...(prev[semId] || {}),
        [field]: value
      }
    }));
  }

  async function handleAddSubject(e, semId) {
    e.preventDefault();
    setError('');
    const draft = activeForms[semId] || { code: '', name: '', credits: '3', grade: 'A' };
    try {
      await sendRequest(`/semesters/${semId}/subjects`, {
        method: 'POST',
        body: JSON.stringify({
          code: draft.code,
          name: draft.name,
          credits: parseFloat(draft.credits),
          grade: draft.grade
        })
      });
      setActiveForms((prev) => ({ ...prev, [semId]: { code: '', name: '', credits: '3', grade: 'A' } }));
      await loadSemesters();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleGradeChange(subjectId, nextGrade) {
    setError('');
    try {
      await sendRequest(`/semesters/subjects/${subjectId}`, {
        method: 'PUT',
        body: JSON.stringify({ grade: nextGrade })
      });
      await loadSemesters();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeleteSubject(subjectId) {
    setError('');
    try {
      await sendRequest(`/semesters/subjects/${subjectId}`, { method: 'DELETE' });
      await loadSemesters();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="page-container">
      <div className="page-head">
        <div>
          <h1>Semester Course Manager</h1>
          <p className="muted-text">Add semesters, load 1-click AKTU syllabus presets, and update grades anytime.</p>
        </div>
      </div>

      {error && <div className="form-error">{error}</div>}
      {message && <div className="form-success">{message}</div>}

      <section className="panel-card toolbar-card">
        <form onSubmit={handleAddSemester} className="semester-toolbar">
          <label>Select Semester:</label>
          <select value={newSemNumber} onChange={(e) => setNewSemNumber(e.target.value)}>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <option key={n} value={n}>Semester {n}</option>
            ))}
          </select>
          <button type="submit" className="btn-outline">Add Empty Semester</button>
          <button type="button" className="btn-teal" onClick={handleLoadPreset}>
            1-Click Load AKTU Preset
          </button>
        </form>
      </section>

      {semesters.length === 0 ? (
        <section className="panel-card">
          <p className="muted-text">No semesters recorded yet. Use the toolbar above to load an AKTU preset in one click.</p>
        </section>
      ) : (
        semesters.map((sem) => {
          const draft = activeForms[sem.id] || { code: '', name: '', credits: '3', grade: 'A' };
          return (
            <section key={sem.id} className="panel-card semester-card">
              <div className="semester-header">
                <div>
                  <h2>{sem.label}</h2>
                  <span className="muted-text">
                    SGPA: <strong>{sem.sgpa.toFixed(2)}</strong> &middot; Credits: <strong>{sem.totalCredits}</strong>
                  </span>
                </div>
                <button type="button" className="btn-danger" onClick={() => handleDeleteSemester(sem.id)}>
                  Delete Semester
                </button>
              </div>

              <table className="clean-table">
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Subject Name</th>
                    <th>Credits</th>
                    <th>Grade</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {sem.subjects.map((sub) => (
                    <tr key={sub.id}>
                      <td><strong>{sub.code}</strong></td>
                      <td>{sub.name}</td>
                      <td>{sub.credits}</td>
                      <td>
                        <select
                          className="grade-select"
                          value={sub.grade}
                          onChange={(e) => handleGradeChange(sub.id, e.target.value)}
                        >
                          {GRADES.map((g) => (
                            <option key={g} value={g}>{g}</option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <button type="button" className="btn-danger-sm" onClick={() => handleDeleteSubject(sub.id)}>
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <form onSubmit={(e) => handleAddSubject(e, sem.id)} className="add-subject-row">
                <input
                  type="text"
                  placeholder="Code (e.g. BCS301)"
                  value={draft.code}
                  onChange={(e) => updateSubjectDraft(sem.id, 'code', e.target.value)}
                  required
                />
                <input
                  type="text"
                  placeholder="Subject Name"
                  value={draft.name}
                  onChange={(e) => updateSubjectDraft(sem.id, 'name', e.target.value)}
                  required
                />
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  max="10"
                  placeholder="Credits"
                  value={draft.credits}
                  onChange={(e) => updateSubjectDraft(sem.id, 'credits', e.target.value)}
                  required
                />
                <select
                  value={draft.grade}
                  onChange={(e) => updateSubjectDraft(sem.id, 'grade', e.target.value)}
                >
                  {GRADES.map((g) => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
                <button type="submit" className="btn-teal">Add Subject</button>
              </form>
            </section>
          );
        })
      )}
    </div>
  );
}
