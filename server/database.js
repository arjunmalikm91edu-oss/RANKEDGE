const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const { getPresetCourses } = require('./data/aktuPresets');

const dbPath = path.join(__dirname, 'rankedge.db');
const db = new sqlite3.Database(dbPath);

function seedDemoAccount() {
  const demoEmail = 'demo@rankedge.com';
  db.get('SELECT id FROM users WHERE email = ?', [demoEmail], (err, row) => {
    if (err || row) return;

    const hash = bcrypt.hashSync('demo123', 10);
    db.run(
      'INSERT INTO users (username, email, password_hash, branch, target_cgpa) VALUES (?, ?, ?, ?, ?)',
      ['DemoStudent', demoEmail, hash, 'CSE-DS', 8.5],
      function (insertErr) {
        if (insertErr) return;
        const userId = this.lastID;

        [1, 2, 3].forEach((semNo) => {
          db.run(
            'INSERT INTO semesters (user_id, semester_number, label) VALUES (?, ?, ?)',
            [userId, semNo, `Semester ${semNo}`],
            function (semErr) {
              if (semErr) return;
              const semId = this.lastID;
              const courses = getPresetCourses('CSE-DS', semNo);
              courses.forEach((c) => {
                db.run(
                  'INSERT INTO subjects (semester_id, code, name, credits, grade) VALUES (?, ?, ?, ?, ?)',
                  [semId, c.code, c.name, c.credits, c.grade]
                );
              });
            }
          );
        });
      }
    );
  });
}

db.serialize(() => {
  db.run('PRAGMA foreign_keys = ON');

  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      branch TEXT NOT NULL DEFAULT 'CSE-DS',
      target_cgpa REAL NOT NULL DEFAULT 8.0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS semesters (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      semester_number INTEGER NOT NULL,
      label TEXT NOT NULL,
      UNIQUE(user_id, semester_number),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS subjects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      semester_id INTEGER NOT NULL,
      code TEXT NOT NULL,
      name TEXT NOT NULL,
      credits REAL NOT NULL,
      grade TEXT NOT NULL,
      FOREIGN KEY (semester_id) REFERENCES semesters(id) ON DELETE CASCADE
    )
  `, () => {
    seedDemoAccount();
  });
});

module.exports = db;
