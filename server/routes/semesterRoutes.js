const express = require('express');
const db = require('../database');
const { verifyToken } = require('../middleware/verifyToken');
const { GRADE_POINTS, getPresetCourses } = require('../data/aktuPresets');

const router = express.Router();

router.use(verifyToken);

function computeSemesterStats(subjects) {
  let totalCredits = 0;
  let weightedPoints = 0;
  let backlogs = 0;

  subjects.forEach((s) => {
    const pts = GRADE_POINTS[s.grade] !== undefined ? GRADE_POINTS[s.grade] : 0;
    totalCredits += Number(s.credits);
    weightedPoints += Number(s.credits) * pts;
    if (s.grade === 'F') backlogs += 1;
  });

  const sgpa = totalCredits > 0 ? Math.round((weightedPoints / totalCredits) * 100) / 100 : 0;
  return { totalCredits, weightedPoints, sgpa, backlogs };
}

router.get('/', (req, res) => {
  db.all(
    'SELECT id, semester_number, label FROM semesters WHERE user_id = ? ORDER BY semester_number ASC',
    [req.user.id],
    (err, semesters) => {
      if (err) return res.status(500).json({ error: err.message });
      if (!semesters.length) return res.json([]);

      const semIds = semesters.map((s) => s.id);
      const placeholders = semIds.map(() => '?').join(',');
      db.all(
        `SELECT id, semester_id, code, name, credits, grade FROM subjects WHERE semester_id IN (${placeholders}) ORDER BY id ASC`,
        semIds,
        (subErr, subjects) => {
          if (subErr) return res.status(500).json({ error: subErr.message });

          const bySem = {};
          subjects.forEach((sub) => {
            if (!bySem[sub.semester_id]) bySem[sub.semester_id] = [];
            bySem[sub.semester_id].push(sub);
          });

          const payload = semesters.map((sem) => {
            const list = bySem[sem.id] || [];
            const stats = computeSemesterStats(list);
            return {
              ...sem,
              subjects: list,
              ...stats
            };
          });

          res.json(payload);
        }
      );
    }
  );
});

router.post('/', (req, res) => {
  const semesterNumber = parseInt(req.body.semester_number, 10);
  if (isNaN(semesterNumber) || semesterNumber < 1 || semesterNumber > 8) {
    return res.status(400).json({ error: 'Semester number must be between 1 and 8' });
  }
  const label = (req.body.label || `Semester ${semesterNumber}`).trim();

  db.run(
    'INSERT INTO semesters (user_id, semester_number, label) VALUES (?, ?, ?)',
    [req.user.id, semesterNumber, label],
    function (err) {
      if (err) {
        if (err.message.includes('UNIQUE')) {
          return res.status(409).json({ error: `Semester ${semesterNumber} already exists` });
        }
        return res.status(500).json({ error: err.message });
      }
      res.status(201).json({ id: this.lastID, semester_number: semesterNumber, label, subjects: [], sgpa: 0, totalCredits: 0 });
    }
  );
});

router.post('/preset', (req, res) => {
  const semesterNumber = parseInt(req.body.semester_number, 10);
  if (isNaN(semesterNumber) || semesterNumber < 1 || semesterNumber > 8) {
    return res.status(400).json({ error: 'Semester number must be between 1 and 8' });
  }

  db.get('SELECT branch FROM users WHERE id = ?', [req.user.id], (uErr, user) => {
    if (uErr) return res.status(500).json({ error: uErr.message });
    const branch = req.body.branch || (user ? user.branch : 'CSE-DS');
    const courses = getPresetCourses(branch, semesterNumber);

    db.get(
      'SELECT id FROM semesters WHERE user_id = ? AND semester_number = ?',
      [req.user.id, semesterNumber],
      (findErr, existingSem) => {
        if (findErr) return res.status(500).json({ error: findErr.message });

        const insertSubjects = (semesterId) => {
          db.serialize(() => {
            courses.forEach((c) => {
              db.run(
                'INSERT INTO subjects (semester_id, code, name, credits, grade) VALUES (?, ?, ?, ?, ?)',
                [semesterId, c.code, c.name, c.credits, c.grade]
              );
            });
            res.status(201).json({ success: true, semester_id: semesterId, count: courses.length });
          });
        };

        if (existingSem) {
          insertSubjects(existingSem.id);
        } else {
          db.run(
            'INSERT INTO semesters (user_id, semester_number, label) VALUES (?, ?, ?)',
            [req.user.id, semesterNumber, `Semester ${semesterNumber}`],
            function (insErr) {
              if (insErr) return res.status(500).json({ error: insErr.message });
              insertSubjects(this.lastID);
            }
          );
        }
      }
    );
  });
});

router.delete('/:id', (req, res) => {
  db.run(
    'DELETE FROM semesters WHERE id = ? AND user_id = ?',
    [req.params.id, req.user.id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      if (this.changes === 0) return res.status(404).json({ error: 'Semester not found' });
      res.json({ success: true });
    }
  );
});

router.post('/:id/subjects', (req, res) => {
  const code = (req.body.code || '').trim().toUpperCase();
  const name = (req.body.name || '').trim();
  const credits = parseFloat(req.body.credits);
  const grade = (req.body.grade || '').trim().toUpperCase();

  if (!code || !name || isNaN(credits) || credits <= 0 || credits > 10 || GRADE_POINTS[grade] === undefined) {
    return res.status(400).json({ error: 'Provide valid code, name, credits (0.5-10), and AKTU grade' });
  }

  db.get(
    'SELECT id FROM semesters WHERE id = ? AND user_id = ?',
    [req.params.id, req.user.id],
    (err, sem) => {
      if (err) return res.status(500).json({ error: err.message });
      if (!sem) return res.status(404).json({ error: 'Semester not found' });

      db.run(
        'INSERT INTO subjects (semester_id, code, name, credits, grade) VALUES (?, ?, ?, ?, ?)',
        [sem.id, code, name, credits, grade],
        function (insErr) {
          if (insErr) return res.status(500).json({ error: insErr.message });
          res.status(201).json({ id: this.lastID, semester_id: sem.id, code, name, credits, grade });
        }
      );
    }
  );
});

router.put('/subjects/:subjectId', (req, res) => {
  const grade = (req.body.grade || '').trim().toUpperCase();
  const credits = req.body.credits !== undefined ? parseFloat(req.body.credits) : null;
  const name = req.body.name !== undefined ? req.body.name.trim() : null;

  if (GRADE_POINTS[grade] === undefined) {
    return res.status(400).json({ error: 'Invalid AKTU grade' });
  }

  db.get(
    `SELECT subjects.id, subjects.credits, subjects.name
     FROM subjects
     JOIN semesters ON semesters.id = subjects.semester_id
     WHERE subjects.id = ? AND semesters.user_id = ?`,
    [req.params.subjectId, req.user.id],
    (err, existing) => {
      if (err) return res.status(500).json({ error: err.message });
      if (!existing) return res.status(404).json({ error: 'Subject not found' });

      const nextCredits = credits !== null && !isNaN(credits) && credits > 0 ? credits : existing.credits;
      const nextName = name ? name : existing.name;

      db.run(
        'UPDATE subjects SET grade = ?, credits = ?, name = ? WHERE id = ?',
        [grade, nextCredits, nextName, existing.id],
        function (updErr) {
          if (updErr) return res.status(500).json({ error: updErr.message });
          res.json({ success: true, id: existing.id, grade, credits: nextCredits, name: nextName });
        }
      );
    }
  );
});

router.delete('/subjects/:subjectId', (req, res) => {
  db.run(
    `DELETE FROM subjects
     WHERE id = ? AND semester_id IN (SELECT id FROM semesters WHERE user_id = ?)`,
    [req.params.subjectId, req.user.id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      if (this.changes === 0) return res.status(404).json({ error: 'Subject not found' });
      res.json({ success: true });
    }
  );
});

module.exports = router;
