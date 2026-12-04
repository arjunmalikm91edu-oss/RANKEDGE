const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
require('./database');

const authRoutes = require('./routes/authRoutes');
const semesterRoutes = require('./routes/semesterRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', app: 'RankEdge' });
});

app.use('/api/auth', authRoutes);
app.use('/api/semesters', semesterRoutes);
app.use('/api/analytics', analyticsRoutes);

const clientBuildDir = path.join(__dirname, '..', 'client', 'build');
if (fs.existsSync(clientBuildDir)) {
  app.use(express.static(clientBuildDir));
  app.get('*', (req, res) => {
    res.sendFile(path.join(clientBuildDir, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`RankEdge server running on port ${PORT}`);
});
