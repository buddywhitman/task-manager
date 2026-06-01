import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { register, login, me } from './controllers/auth.controller';
import { getTasks, createTask, updateTask, deleteTask } from './controllers/task.controller';
import { authenticateToken } from './middleware/auth.middleware';

import prisma from './db';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: '*', // Allow all origins for simplicity, can be locked down in production
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// Logger middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// API Documentation Landing Page
app.get('/', (req, res) => {
  res.send(`
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>NextTask API — Developer Documentation</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  <style>
    :root {
      --bg-main: #0b1120;
      --bg-card: rgba(30, 41, 59, 0.4);
      --border-color: rgba(255, 255, 255, 0.08);
      --color-primary: #6366f1;
      --color-accent: #06b6d4;
      --text-main: #f8fafc;
      --text-muted: #94a3b8;
      --radius-md: 12px;
      --radius-lg: 20px;
    }
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    body {
      background-color: var(--bg-main);
      color: var(--text-main);
      font-family: 'Plus Jakarta Sans', sans-serif;
      line-height: 1.6;
      padding: 2rem 1.5rem;
      background-image: 
        radial-gradient(circle at 0% 0%, rgba(99, 102, 241, 0.05) 0%, transparent 45%),
        radial-gradient(circle at 100% 100%, rgba(6, 182, 212, 0.05) 0%, transparent 45%);
      background-attachment: fixed;
    }
    .container {
      max-width: 900px;
      margin: 0 auto;
    }
    header {
      text-align: center;
      margin-bottom: 3rem;
      border-bottom: 1px solid var(--border-color);
      padding-bottom: 2rem;
    }
    h1 {
      font-family: 'Outfit', sans-serif;
      font-size: 2.5rem;
      font-weight: 700;
      margin-bottom: 0.5rem;
      background: linear-gradient(135deg, #ffffff 0%, var(--text-muted) 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .badge {
      display: inline-block;
      padding: 0.25rem 0.75rem;
      background: rgba(16, 185, 129, 0.1);
      border: 1px solid rgba(16, 185, 129, 0.2);
      color: #34d399;
      border-radius: 20px;
      font-size: 0.85rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .section {
      background: var(--bg-card);
      backdrop-filter: blur(16px);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-lg);
      padding: 2rem;
      margin-bottom: 2rem;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.25);
    }
    h2 {
      font-family: 'Outfit', sans-serif;
      font-size: 1.4rem;
      margin-bottom: 1.25rem;
      color: var(--color-primary);
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    h2::after {
      content: '';
      flex: 1;
      height: 1px;
      background: var(--border-color);
      margin-left: 0.5rem;
    }
    p {
      color: var(--text-muted);
      margin-bottom: 1rem;
      font-size: 0.95rem;
    }
    ul {
      margin-left: 1.5rem;
      margin-bottom: 1rem;
      color: var(--text-muted);
      font-size: 0.95rem;
    }
    li {
      margin-bottom: 0.5rem;
    }
    .endpoint {
      background: rgba(15, 23, 42, 0.6);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      padding: 1.25rem;
      margin-bottom: 1rem;
      transition: border-color 0.2s ease;
    }
    .endpoint:hover {
      border-color: rgba(255, 255, 255, 0.15);
    }
    .endpoint-header {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-bottom: 0.75rem;
      flex-wrap: wrap;
    }
    .method {
      display: inline-block;
      padding: 0.2rem 0.6rem;
      border-radius: 4px;
      font-size: 0.75rem;
      font-weight: 700;
      color: #fff;
      text-transform: uppercase;
    }
    .method.get { background-color: #0ea5e9; }
    .method.post { background-color: #10b981; }
    .method.put { background-color: #f59e0b; }
    .method.delete { background-color: #ef4444; }
    
    .path {
      font-family: monospace;
      font-weight: 600;
      color: #fff;
      font-size: 0.95rem;
    }
    .auth-required {
      font-size: 0.75rem;
      background: rgba(245, 158, 11, 0.08);
      border: 1px solid rgba(245, 158, 11, 0.2);
      color: #fca5a5;
      padding: 0.15rem 0.4rem;
      border-radius: 4px;
    }
    .desc {
      font-size: 0.9rem;
      color: var(--text-muted);
      margin-bottom: 0.75rem;
    }
    pre {
      background: #080c14;
      padding: 0.75rem 1rem;
      border-radius: 6px;
      overflow-x: auto;
      font-size: 0.8rem;
      border: 1px solid rgba(255, 255, 255, 0.03);
    }
    code {
      font-family: 'Fira Code', 'Courier New', Courier, monospace;
      color: var(--color-accent);
    }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <h1>NextTask API Docs</h1>
      <span class="badge">Online & Healthy</span>
    </header>

    <div class="section">
      <h2>Architecture & Tech Decisions</h2>
      <p>This backend API serves as the server engine for the <strong>NextTask Manager</strong> application. It exposes endpoints to support secure user registration, token-based session verification, and database CRUD operations for tasks.</p>
      <ul>
        <li><strong>Node.js + Express (TypeScript)</strong>: Safe, scalable REST router.</li>
        <li><strong>Prisma Client (ORM)</strong>: Type-safe database mapping.</li>
        <li><strong>Neon PostgreSQL</strong>: Cloud-based serverless Postgres database.</li>
        <li><strong>JWT Bearer Authentication</strong>: Secure stateless sessions using JSON Web Tokens. Passwords are hashed using <strong>bcryptjs</strong>.</li>
      </ul>
    </div>

    <div class="section">
      <h2>Authentication Endpoints</h2>
      
      <div class="endpoint">
        <div class="endpoint-header">
          <span class="method post">POST</span>
          <span class="path">/api/auth/register</span>
        </div>
        <p class="desc">Registers a new developer account and returns a session JWT token.</p>
        <p style="font-size: 0.8rem; font-weight: 600; margin-bottom: 0.25rem;">Request Body:</p>
        <pre><code>{
  "name": "Buddy Whitman",
  "email": "buddy@example.com",
  "password": "securepassword"
}</code></pre>
      </div>

      <div class="endpoint">
        <div class="endpoint-header">
          <span class="method post">POST</span>
          <span class="path">/api/auth/login</span>
        </div>
        <p class="desc">Validates email & password, returning user data and a JWT token.</p>
        <p style="font-size: 0.8rem; font-weight: 600; margin-bottom: 0.25rem;">Request Body:</p>
        <pre><code>{
  "email": "buddy@example.com",
  "password": "securepassword"
}</code></pre>
      </div>

      <div class="endpoint">
        <div class="endpoint-header">
          <span class="method get">GET</span>
          <span class="path">/api/auth/me</span>
          <span class="auth-required">JWT Auth Required</span>
        </div>
        <p class="desc">Returns details of the currently authenticated session user.</p>
      </div>
    </div>

    <div class="section">
      <h2>Task Management Endpoints</h2>
      
      <div class="endpoint">
        <div class="endpoint-header">
          <span class="method get">GET</span>
          <span class="path">/api/tasks</span>
          <span class="auth-required">JWT Auth Required</span>
        </div>
        <p class="desc">Retrieves all tasks created by the authenticated user, sorted by update date descending.</p>
      </div>

      <div class="endpoint">
        <div class="endpoint-header">
          <span class="method post">POST</span>
          <span class="path">/api/tasks</span>
          <span class="auth-required">JWT Auth Required</span>
        </div>
        <p class="desc">Creates a new task. The stage defaults to <code>TODO</code>.</p>
        <p style="font-size: 0.8rem; font-weight: 600; margin-bottom: 0.25rem;">Request Body:</p>
        <pre><code>{
  "title": "Implement API Docs Landing Page",
  "description": "Design glassmorphic developer landing page route for GET /",
  "stage": "TODO" // Optional: "TODO" | "IN_PROGRESS" | "DONE"
}</code></pre>
      </div>

      <div class="endpoint">
        <div class="endpoint-header">
          <span class="method put">PUT</span>
          <span class="path">/api/tasks/:id</span>
          <span class="auth-required">JWT Auth Required</span>
        </div>
        <p class="desc">Updates task title, description, or stage. Validates that the task belongs to the user.</p>
        <p style="font-size: 0.8rem; font-weight: 600; margin-bottom: 0.25rem;">Request Body:</p>
        <pre><code>{
  "title": "Updated Title",
  "stage": "IN_PROGRESS"
}</code></pre>
      </div>

      <div class="endpoint">
        <div class="endpoint-header">
          <span class="method delete">DELETE</span>
          <span class="path">/api/tasks/:id</span>
          <span class="auth-required">JWT Auth Required</span>
        </div>
        <p class="desc">Removes a task from the user's board.</p>
      </div>
    </div>
  </div>
</body>
</html>
  `);
});

// Public health check route
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Authentication routes
app.post('/api/auth/register', register);
app.post('/api/auth/login', login);
app.get('/api/auth/me', authenticateToken, me);

// Task CRUD routes
app.get('/api/tasks', authenticateToken, getTasks);
app.post('/api/tasks', authenticateToken, createTask);
app.put('/api/tasks/:id', authenticateToken, updateTask);
app.delete('/api/tasks/:id', authenticateToken, deleteTask);

// 404 Route Not Found
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Global Error Handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('[Global Error]', err);
  if (err instanceof SyntaxError && 'status' in err && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'Malformed JSON request body' });
  }
  return res.status(500).json({ error: 'Internal Server Error' });
});

// Verify DB Connection and Start Server
async function startServer() {
  try {
    console.log('Connecting to database...');
    await prisma.$connect();
    console.log('✓ Database connection successful.');
  } catch (error) {
    console.error('✗ Database connection failed. Running in degraded state:');
    console.error(error);
  }

  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}

startServer();
