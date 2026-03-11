import './App.css'

const architecture = [
  {
    layer: 'Database',
    stack: 'PostgreSQL + Prisma',
    focus: 'Store users, extension keys, events, and feature flags.',
  },
  {
    layer: 'Backend',
    stack: 'Node.js + Express',
    focus: 'Issue tokens, validate requests, and expose extension APIs.',
  },
  {
    layer: 'Frontend',
    stack: 'React or Next.js',
    focus: 'Admin dashboard for setup, analytics, and key management.',
  },
  {
    layer: 'Chrome Extension',
    stack: 'Manifest v3 + service worker',
    focus: 'Capture browser events and sync data with backend endpoints.',
  },
]

const databaseGuide = [
  {
    title: 'Create schema',
    detail: 'Define core tables and relations.',
    code: `model User {
  id        String   @id @default(cuid())
  email     String   @unique
  apiKey    String   @unique
  events    Event[]
  createdAt DateTime @default(now())
}

model Event {
  id        String   @id @default(cuid())
  userId    String
  action    String
  meta      Json?
  createdAt DateTime @default(now())
  user      User     @relation(fields: [userId], references: [id])
}`,
  },
  {
    title: 'Run migration',
    detail: 'Generate the database and Prisma client.',
    code: `npx prisma migrate dev --name init_extension
npx prisma generate`,
  },
]

const backendGuide = [
  {
    title: 'Create secure API',
    detail: 'Protect endpoint with extension key.',
    code: `app.post('/api/events', async (req, res) => {
  const key = req.headers['x-extension-key']
  if (!key) return res.status(401).json({ error: 'Missing key' })

  const user = await prisma.user.findUnique({ where: { apiKey: String(key) } })
  if (!user) return res.status(403).json({ error: 'Invalid key' })

  await prisma.event.create({
    data: { userId: user.id, action: req.body.action, meta: req.body.meta },
  })
  res.json({ ok: true })
})`,
  },
  {
    title: 'Add environment config',
    detail: 'Keep secrets out of code.',
    code: `DATABASE_URL="postgresql://..."
JWT_SECRET="replace_this"
EXTENSION_ORIGIN="chrome-extension://<extension-id>"`,
  },
]

const frontendGuide = [
  {
    title: 'Install SDK',
    detail: 'Add package and initialize once.',
    code: `npm install your-extension-package

initExtension({
  apiKey: import.meta.env.VITE_EXTENSION_KEY,
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL,
})`,
  },
  {
    title: 'Add setup dashboard',
    detail: 'Expose status, key copy, and event logs.',
    code: `GET /api/me
GET /api/events?limit=20
POST /api/keys/rotate`,
  },
]

const chromeDeployGuide = [
  {
    title: 'Prepare manifest',
    detail: 'Use Manifest v3 with minimum permissions.',
    code: `{
  "manifest_version": 3,
  "name": "Your Extension",
  "version": "1.0.0",
  "permissions": ["storage", "activeTab"],
  "host_permissions": ["https://api.yourdomain.com/*"],
  "background": { "service_worker": "background.js" }
}`,
  },
  {
    title: 'Local testing in Chrome',
    detail: 'Open extension developer mode and load unpacked.',
    code: `1. chrome://extensions
2. Enable Developer mode
3. Click "Load unpacked"
4. Select your extension build folder`,
  },
  {
    title: 'Publish to Chrome Web Store',
    detail: 'Zip build folder, upload listing assets, submit review.',
    code: `1. npm run build:extension
2. Create ZIP of dist/
3. Upload in Chrome Web Store Developer Dashboard
4. Add privacy policy and support URL
5. Submit for review`,
  },
]

const usageFlow = [
  'Install extension from Chrome Web Store.',
  'Login on your web app and copy personal extension key.',
  'Paste the key in extension options and connect.',
  'Use extension actions in browser pages.',
  'View synced events in your frontend dashboard.',
]

function GuideSection({ id, title, description, steps }) {
  return (
    <section id={id} className="section-card">
      <div className="section-header">
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
      <div className="step-list">
        {steps.map((step, index) => (
          <article className="step-item" key={step.title}>
            <p className="step-label">Step {index + 1}</p>
            <h3>{step.title}</h3>
            <p className="step-detail">{step.detail}</p>
            <pre>
              <code>{step.code}</code>
            </pre>
          </article>
        ))}
      </div>
    </section>
  )
}

function App() {
  return (
    <div className="app-shell">
      <header className="hero">
        <p className="hero-chip">Extension Engineering Playbook</p>
        <h1>Build, deploy, and use your Chrome extension end-to-end</h1>
        <p>
          This guide covers the full delivery path: database, backend, frontend,
          Chrome deployment, and user onboarding.
        </p>
      </header>

      <section className="architecture-grid">
        {architecture.map((item) => (
          <article className="arch-card" key={item.layer}>
            <p className="arch-layer">{item.layer}</p>
            <h2>{item.stack}</h2>
            <p>{item.focus}</p>
          </article>
        ))}
      </section>

      <GuideSection
        id="database"
        title="Database Setup"
        description="Persist users, keys, and extension usage events."
        steps={databaseGuide}
      />
      <GuideSection
        id="backend"
        title="Backend Setup"
        description="Build trusted APIs for extension-to-server communication."
        steps={backendGuide}
      />
      <GuideSection
        id="frontend"
        title="Frontend Setup"
        description="Connect dashboard UI with your extension services."
        steps={frontendGuide}
      />
      <GuideSection
        id="chrome"
        title="Chrome Deployment"
        description="Test locally and publish to Chrome Web Store."
        steps={chromeDeployGuide}
      />

      <section className="section-card">
        <div className="section-header">
          <h2>How Users Use Your Extension</h2>
          <p>Simple onboarding flow for real users after deployment.</p>
        </div>
        <ol className="usage-list">
          {usageFlow.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
      </section>
    </div>
  )
}

export default App
