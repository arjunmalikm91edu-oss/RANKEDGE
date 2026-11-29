const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
require('./database');

const authRoutes = require('./routes/authRoutes');
const courseRoutes = require('./routes/courseRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);

// Serve React production build when deployed
const clientBuildPath = path.join(__dirname, '../client/build');
const indexHtmlPath = path.join(clientBuildPath, 'index.html');

if (fs.existsSync(clientBuildPath)) {
  app.use(express.static(clientBuildPath));
}

app.get('*', (req, res) => {
  if (fs.existsSync(indexHtmlPath)) {
    res.sendFile(indexHtmlPath);
  } else {
    res.json({ status: 'RankEdge API is running' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
