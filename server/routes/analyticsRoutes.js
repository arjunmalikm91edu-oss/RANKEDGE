const express = require('express');
const db = require('../database');
const { verifyToken } = require('../middleware/verifyToken');
const { GRADE_POINTS } = require('../data/aktuPresets');

const router = express.Router();

router.use(verifyToken);

const PLACEMENT_TIERS = [
  { label: 'Service-Based Mass Recruiters (TCS, Infosys, Wipro)', minCgpa: 6.0 },
  { label: 'Core & Mid-Tier Tech Companies (6–9 LPA)', minCgpa: 7.0 },
  { label: 'Product & Analytics Roles (10–15 LPA)', minCgpa: 7.5 },
  { label: 'AKTU First Division with Honours (B.Tech Degree)', minCgpa: 7.5 },
  { label: 'Top Product & Dream Offers (15–20+ LPA)', minCgpa: 8.0 }
];

router.get('/summary', (req, res) => {
  db.get(
    'SELECT id, username, branch, target_cgpa FROM users WHERE id = ?',
    [req.user.id],
    (userErr, user) => {
      if (userErr) return res.status(500).json({ error: userErr.message });
      if (!user) return res.status(404).json({ error: 'User not found' });

      db.all(
        `SELECT semesters.id AS sem_id, semesters.semester_number, semesters.label,
                subjects.credits, subjects.grade
         FROM semesters
         LEFT JOIN subjects ON subjects.semester_id = semesters.id
         WHERE semesters.user_id = ?
         ORDER BY semesters.semester_number ASC`,
        [req.user.id],
        (err, rows) => {
          if (err) return res.status(500).json({ error: err.message });

          const semMap = {};
          rows.forEach((r) => {
            if (!semMap[r.semester_number]) {
              semMap[r.semester_number] = {
                semester_number: r.semester_number,
                label: r.label,
                credits: 0,
                points: 0,
                backlogs: 0
              };
            }
            if (r.credits !== null && r.grade !== null) {
              const gp = GRADE_POINTS[r.grade] !== undefined ? GRADE_POINTS[r.grade] : 0;
              semMap[r.semester_number].credits += Number(r.credits);
              semMap[r.semester_number].points += Number(r.credits) * gp;
              if (r.grade === 'F') semMap[r.semester_number].backlogs += 1;
            }
          });

          const semesterTrend = Object.values(semMap)
            .sort((a, b) => a.semester_number - b.semester_number)
            .map((s) => ({
              semester_number: s.semester_number,
              label: s.label,
              credits: s.credits,
              sgpa: s.credits > 0 ? Math.round((s.points / s.credits) * 100) / 100 : 0,
              backlogs: s.backlogs
            }));

          let cumulativeCredits = 0;
          let cumulativePoints = 0;
          let totalBacklogs = 0;

          Object.values(semMap).forEach((s) => {
            cumulativeCredits += s.credits;
            cumulativePoints += s.points;
            totalBacklogs += s.backlogs;
          });

          const cgpa = cumulativeCredits > 0
            ? Math.round((cumulativePoints / cumulativeCredits) * 100) / 100
            : 0;

          const latestSgpa = semesterTrend.length > 0
            ? semesterTrend[semesterTrend.length - 1].sgpa
            : 0;

          const ygpaList = [];
          for (let year = 1; year <= 4; year++) {
            const odd = semMap[year * 2 - 1];
            const even = semMap[year * 2];
            if (odd || even) {
              const yrCredits = (odd ? odd.credits : 0) + (even ? even.credits : 0);
              const yrPoints = (odd ? odd.points : 0) + (even ? even.points : 0);
              ygpaList.push({
                year,
                ygpa: yrCredits > 0 ? Math.round((yrPoints / yrCredits) * 100) / 100 : 0,
                credits: yrCredits
              });
            }
          }

          const percentage = cgpa > 0 ? Math.round(cgpa * 9.5 * 100) / 100 : 0;

          const cutoffs = PLACEMENT_TIERS.map((tier) => ({
            ...tier,
            eligible: cgpa >= tier.minCgpa && totalBacklogs === 0,
            gap: Math.max(0, Math.round((tier.minCgpa - cgpa) * 100) / 100)
          }));

          res.json({
            user,
            cgpa,
            latestSgpa,
            percentage,
            totalCredits: cumulativeCredits,
            totalBacklogs,
            semestersCompleted: semesterTrend.length,
            semesterTrend,
            ygpaList,
            cutoffs
          });
        }
      );
    }
  );
});

module.exports = router;
