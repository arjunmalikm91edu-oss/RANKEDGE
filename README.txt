RankEdge - AKTU Engineering CGPA and Academic Planner
Stack: React 18 (react-router-dom), Node.js + Express, SQLite3

Demo Account:
  Username: DEMO
  Email:    demo@rankedge.app
  Password: demo123

Run Locally (Windows):
1. Extract the ZIP folder.
2. Double-click run_project.bat
   Backend:  http://localhost:5000
   Frontend: http://localhost:3000

Deploy Free on GitHub + Render.com:
1. Create a new empty repository on GitHub.
2. Click "uploading an existing file" -> drag all extracted files/folders inside this folder (do not drag the .zip file).
3. Go to render.com -> New + -> Web Service -> connect your GitHub repo.
4. Set:
   - Build Command: npm run render-build
   - Start Command: node server/server.js
   - Environment Variable: JWT_SECRET = rankedge_prod_2026_key
5. Click Create Web Service.
