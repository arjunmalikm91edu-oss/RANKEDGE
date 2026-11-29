const express = require('express');
const db = require('../database');
const { verifyToken } = require('../middleware/verifyToken');
const { AKTU_PRESETS, VALID_GRADES } = require('../data/aktuPresets');

const router = express.Router();
router.use(verifyToken);

// Fetch all courses belonging to the logged-in student
router.get('/', (req, res) => {
  db.all(
    'SELECT * FROM courses WHERE user_id = ? ORDER BY semester ASC, id ASC',
    [req.user.id],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    }
  );
});

// Add a single course to a semester
router.post('/', (req, res) => {
  const semester = parseInt(req.body.semester, 10);
  const code = (req.body.code || '').trim().toUpperCase();
  const name = (req.body.name || '').trim();
  const credits = parseInt(req.body.credits, 10);
  const grade = (req.body.grade || '').trim();

  if (!semester || semester < 1 || semester > 8) {
    return res.status(400).json({ error: 'Semester must be between 1 and 8' });
  }
  if (!code || !name) {
    return res.status(400).json({ error: 'Subject code and name are required' });
  }
  if (isNaN(credits) || credits < 1 || credits > 6) {
    return res.status(400).json({ error: 'Credits must be between 1 and 6' });
  }
  if (!VALID_GRADES.includes(grade)) {
    return res.status(400).json({ error: 'Select a valid AKTU grade' });
  }

  // Prevent duplicate subject code within the same semester for this user
  db.get(
    'SELECT id FROM courses WHERE user_id = ? AND semester = ? AND code = ?',
    [req.user.id, semester, code],
    (checkErr, existing) => {
      if (checkErr) return res.status(500).json({ error: checkErr.message });
      if (existing) {
        return res.status(409).json({ error: 'This subject code already exists in Semester ' + semester });
      }

      db.run(
        'INSERT INTO courses (user_id, semester, code, name, credits, grade) VALUES (?, ?, ?, ?, ?, ?)',
        [req.user.id, semester, code, name, credits, grade],
        function (err) {
          if (err) return res.status(500).json({ error: err.message });
          res.status(201).json({
            id: this.lastID,
            user_id: req.user.id,
            semester,
            code,
            name,
            credits,
            grade
          });
        }
      );
    }
  );
});

// Update grade for a saved course
router.put('/:id/grade', (req, res) => {
  const grade = (req.body.grade || '').trim();
  if (!VALID_GRADES.includes(grade)) {
    return res.status(400).json({ error: 'Invalid AKTU grade' });
  }

  db.run(
    'UPDATE courses SET grade = ? WHERE id = ? AND user_id = ?',
    [grade, req.params.id, req.user.id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      if (this.changes === 0) return res.status(404).json({ error: 'Subject not found' });
      res.json({ success: true, id: Number(req.params.id), grade });
    }
  );
});

// Delete a single course
router.delete('/:id', (req, res) => {
  db.run(
    'DELETE FROM courses WHERE id = ? AND user_id = ?',
    [req.params.id, req.user.id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      if (this.changes === 0) return res.status(404).json({ error: 'Subject not found' });
      res.json({ success: true });
    }
  );
});

// Non-destructive AKTU preset loader (Sem 1-4): only inserts missing subject codes
router.post('/preset/:semester', (req, res) => {
  const sem = parseInt(req.params.semester, 10);
  const presetList = AKTU_PRESETS[sem];

  if (!presetList) {
    return res.status(404).json({ error: 'Presets are available for Semesters 1 to 4' });
  }

  db.all(
    'SELECT code FROM courses WHERE user_id = ? AND semester = ?',
    [req.user.id, sem],
    (err, existingRows) => {
      if (err) return res.status(500).json({ error: err.message });

      const existingCodes = new Set(existingRows.map((r) => r.code.toUpperCase()));
      const toInsert = presetList.filter((item) => !existingCodes.has(item.code.toUpperCase()));

      if (toInsert.length === 0) {
        return res.json({
          added: 0,
          skipped: presetList.length,
          message: 'All Semester ' + sem + ' preset subjects are already added'
        });
      }

      db.serialize(() => {
        const stmt = db.prepare(
          'INSERT INTO courses (user_id, semester, code, name, credits, grade) VALUES (?, ?, ?, ?, ?, ?)'
        );
        toInsert.forEach((subj) => {
          stmt.run([req.user.id, sem, subj.code, subj.name, subj.credits, subj.defaultGrade]);
        });
        stmt.finalize((finErr) => {
          if (finErr) return res.status(500).json({ error: finErr.message });
          res.status(201).json({
            added: toInsert.length,
            skipped: presetList.length - toInsert.length,
            message: 'Added ' + toInsert.length + ' subjects to Semester ' + sem
          });
        });
      });
    }
  );
});

module.exports = router;
