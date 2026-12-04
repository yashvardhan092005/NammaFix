const express = require('express');
const crypto = require('crypto');
const path = require('path');
const {
  VALID_TYPES,
  VALID_SEVERITIES,
  VALID_STATUSES,
  SEVERITY_WEIGHT,
  readIssues,
  writeIssues,
  nextIssueId,
} = require('./data/store');

const app = express();
const PORT = process.env.PORT || 3000;

const STAFF_ACCOUNTS = {
  staff: { password: 'nammafix123', name: 'BBMP Field Officer', role: 'Municipal Staff' },
  admin: { password: 'spotty2026', name: 'Bengaluru Ops Lead', role: 'Supervisor' },
};
const activeStaffSessions = new Map();

function getStaffSession(req) {
  const token = req.headers['x-staff-token'];
  if (!token || typeof token !== 'string') return null;
  return activeStaffSessions.get(token) || null;
}

app.use(express.json({ limit: '5mb' }));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/interview', (_req, res) => {
  res.sendFile('index.html', { root: path.join(__dirname, 'public') });
});

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, timestamp: new Date().toISOString() });
});

// Staff Auth Portal
app.post('/api/staff/login', (req, res) => {
  const { username, password } = req.body || {};
  const account = STAFF_ACCOUNTS[String(username || '').trim().toLowerCase()];
  if (!account || account.password !== password) {
    return res.status(401).json({ error: 'Invalid staff ID or password' });
  }
  const token = crypto.randomBytes(24).toString('hex');
  const session = { username: String(username).trim().toLowerCase(), name: account.name, role: account.role };
  activeStaffSessions.set(token, session);
  res.json({ token, staff: session });
});

app.get('/api/staff/me', (req, res) => {
  const session = getStaffSession(req);
  if (!session) return res.status(401).json({ error: 'Not authenticated' });
  res.json({ staff: session });
});

app.post('/api/staff/logout', (req, res) => {
  const token = req.headers['x-staff-token'];
  if (token) activeStaffSessions.delete(token);
  res.json({ ok: true });
});

// Summary stats for top dashboard bar
app.get('/api/stats', (_req, res) => {
  const issues = readIssues();
  const byStatus = {
    Reported: 0,
    Acknowledged: 0,
    'In Progress': 0,
    Fixed: 0,
  };
  const byType = {};

  for (const issue of issues) {
    byStatus[issue.status] = (byStatus[issue.status] || 0) + 1;
    byType[issue.type] = (byType[issue.type] || 0) + 1;
  }

  res.json({
    total: issues.length,
    open: issues.length - byStatus.Fixed,
    byStatus,
    byType,
    totalUpvotes: issues.reduce((sum, i) => sum + (i.upvotes || 0), 0),
  });
});

// List issues with filtering & sorting
app.get('/api/issues', (req, res) => {
  const { type, severity, status, q, sort = 'upvotes' } = req.query;
  let issues = readIssues();

  if (type && type !== 'All') {
    issues = issues.filter((i) => i.type === type);
  }
  if (severity && severity !== 'All') {
    issues = issues.filter((i) => i.severity === severity);
  }
  if (status && status !== 'All') {
    if (status === 'ActiveProgress') {
      issues = issues.filter((i) => i.status === 'Acknowledged' || i.status === 'In Progress');
    } else {
      issues = issues.filter((i) => i.status === status);
    }
  }
  if (q && q.trim()) {
    const needle = q.trim().toLowerCase();
    issues = issues.filter(
      (i) =>
        i.title.toLowerCase().includes(needle) ||
        i.location.toLowerCase().includes(needle) ||
        (i.ward && i.ward.toLowerCase().includes(needle)) ||
        i.description.toLowerCase().includes(needle) ||
        i.id.toLowerCase().includes(needle)
    );
  }

  if (sort === 'newest') {
    issues.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  } else if (sort === 'severity') {
    issues.sort(
      (a, b) =>
        (SEVERITY_WEIGHT[b.severity] || 0) - (SEVERITY_WEIGHT[a.severity] || 0) ||
        b.upvotes - a.upvotes
    );
  } else {
    // default: most upvoted
    issues.sort((a, b) => b.upvotes - a.upvotes || new Date(b.createdAt) - new Date(a.createdAt));
  }

  res.json({ issues });
});

// Get single issue
app.get('/api/issues/:id', (req, res) => {
  const issues = readIssues();
  const issue = issues.find((i) => i.id === req.params.id);
  if (!issue) {
    return res.status(404).json({ error: 'Issue not found' });
  }
  res.json({ issue });
});

// Create new issue
app.post('/api/issues', (req, res) => {
  const { title, type, location, ward, lat, lng, severity, description, reporterName, photo } = req.body;

  if (!type || !VALID_TYPES.includes(type)) {
    return res.status(400).json({ error: `Invalid issue type. Must be one of: ${VALID_TYPES.join(', ')}` });
  }
  if (!location || !String(location).trim()) {
    return res.status(400).json({ error: 'Location is required' });
  }
  if (!severity || !VALID_SEVERITIES.includes(severity)) {
    return res.status(400).json({ error: `Invalid severity. Must be one of: ${VALID_SEVERITIES.join(', ')}` });
  }

  const issues = readIssues();
  const now = new Date().toISOString();
  const hasCoords = typeof lat === 'number' && !Number.isNaN(lat) && typeof lng === 'number' && !Number.isNaN(lng);
  if (hasCoords && (lat < 12.75 || lat > 13.20 || lng < 77.35 || lng > 77.85)) {
    return res.status(400).json({ error: 'Pinned location must be within Bengaluru city limits.' });
  }
  const cleanTitle =
    title && String(title).trim()
      ? String(title).trim()
      : `${type} at ${String(location).trim()}`;

  const newIssue = {
    id: nextIssueId(issues),
    title: cleanTitle,
    type,
    location: String(location).trim(),
    ward: ward ? String(ward).trim() : 'General Zone',
    lat: typeof lat === 'number' && !Number.isNaN(lat) ? lat : 12.9716 + (Math.random() - 0.5) * 0.04,
    lng: typeof lng === 'number' && !Number.isNaN(lng) ? lng : 77.5946 + (Math.random() - 0.5) * 0.04,
    severity,
    status: 'Reported',
    description: description ? String(description).trim() : '',
    reporterName: reporterName && String(reporterName).trim() ? String(reporterName).trim() : 'Anonymous Citizen',
    photo: typeof photo === 'string' && photo.startsWith('data:image/') ? photo : null,
    afterPhoto: null,
    upvotes: 1,
    createdAt: now,
    updatedAt: now,
    statusHistory: [
      {
        status: 'Reported',
        timestamp: now,
        note: 'Reported by citizen',
      },
    ],
  };

  issues.unshift(newIssue);
  writeIssues(issues);

  res.status(201).json({ issue: newIssue });
});

// Upvote or remove upvote
app.post('/api/issues/:id/upvote', (req, res) => {
  const { delta } = req.body || {};
  const step = delta === -1 ? -1 : 1;

  const issues = readIssues();
  const idx = issues.findIndex((i) => i.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Issue not found' });
  }

  issues[idx].upvotes = Math.max(0, (issues[idx].upvotes || 0) + step);
  writeIssues(issues);

  res.json({ issue: issues[idx] });
});

// Update issue status (Reported -> Acknowledged -> In Progress -> Fixed)
app.patch('/api/issues/:id/status', (req, res) => {
  const session = getStaffSession(req);
  if (!session) {
    return res.status(401).json({ error: 'Staff login required to update issue status.' });
  }

  const { status, note, afterPhoto, stagePhoto } = req.body || {};

  if (!status || !VALID_STATUSES.includes(status)) {
    return res.status(400).json({ error: `Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}` });
  }

  const validAfterPhoto = typeof afterPhoto === 'string' && afterPhoto.startsWith('data:image/') ? afterPhoto : null;
  const validStagePhoto = typeof stagePhoto === 'string' && stagePhoto.startsWith('data:image/') ? stagePhoto : null;

  if (status === 'Fixed' && !validAfterPhoto) {
    return res.status(400).json({
      error: 'A clear photo of the fixed situation is required before marking an issue as Fixed.',
    });
  }

  const issues = readIssues();
  const idx = issues.findIndex((i) => i.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Issue not found' });
  }

  const now = new Date().toISOString();
  issues[idx].status = status;
  issues[idx].updatedAt = now;
  if (validAfterPhoto) {
    issues[idx].afterPhoto = validAfterPhoto;
  }
  issues[idx].statusHistory = issues[idx].statusHistory || [];
  issues[idx].statusHistory.push({
    status,
    timestamp: now,
    updatedBy: session.name,
    note: note && String(note).trim() ? String(note).trim() : `Status updated to ${status}`,
    photo: validAfterPhoto || validStagePhoto || null,
  });

  writeIssues(issues);
  res.json({ issue: issues[idx] });
});

app.listen(PORT, () => {
  console.log(`Civic Issue Reporter running at http://localhost:${PORT}`);
});
