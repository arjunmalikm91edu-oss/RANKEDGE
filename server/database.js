const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');
const { AKTU_PRESETS } = require('./data/aktuPresets');

const DB_PATH = path.join(__dirname, 'rankedge.db');

const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error('Database connection failed:', err.message);
  } else {
    console.log('Connected to rankedge.db');
    db.run('PRAGMA foreign_keys = ON');
    initializeTables();
  }
});

function initializeTables() {
  db.serialize(() => {
    // 1. users table (unique username and unique case-sensitive email)
    db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        branch TEXT NOT NULL DEFAULT 'CSE-DS',
        target_cgpa REAL NOT NULL DEFAULT 8.0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // 2. courses table linked to users via foreign key
    db.run(`
      CREATE TABLE IF NOT EXISTS courses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        semester INTEGER NOT NULL,
        code TEXT NOT NULL,
        name TEXT NOT NULL,
        credits INTEGER NOT NULL,
        grade TEXT NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `, () => {
      seedDemoAccount();
    });
  });
}

function seedDemoAccount() {
  const demoEmail = 'demo@rankedge.com';
  db.get('SELECT id FROM users WHERE email = ?', [demoEmail], (err, row) => {
    if (err || row) return;

    const hash = bcrypt.hashSync('demo123', 10);
    db.run(
      'INSERT INTO users (username, email, password_hash, branch, target_cgpa) VALUES (?, ?, ?, ?, ?)',
      ['DEMO', demoEmail, hash, 'CSE-DS', 8.0],
      function (insertErr) {
        if (insertErr) return;

        const userId = this.lastID;
        const stmt = db.prepare(
          'INSERT INTO courses (user_id, semester, code, name, credits, grade) VALUES (?, ?, ?, ?, ?, ?)'
        );

        // Pre-load Sem 1, Sem 2, and Sem 3 with realistic AKTU grades + 1 sample F grade
        const sem1Grades = ['B+', 'A', 'B', 'A', 'B+', 'A+', 'A', 'A+', 'A'];
        const sem2Grades = ['B+', 'A', 'C', 'B+', 'A', 'A', 'A+', 'A+', 'A'];
        const sem3Grades = ['B+', 'A', 'F', 'B', 'B+', 'A', 'A+', 'A', 'A+', 'A'];

        const gradeMap = { 1: sem1Grades, 2: sem2Grades, 3: sem3Grades };

        [1, 2, 3].forEach((sem) => {
          const subjects = AKTU_PRESETS[sem];
          subjects.forEach((subj, idx) => {
            const g = gradeMap[sem][idx] || subj.defaultGrade;
            stmt.run([userId, sem, subj.code, subj.name, subj.credits, g]);
          });
        });

        stmt.finalize();
      }
    );
  });
}

module.exports = db;
