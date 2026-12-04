const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, 'issues.json');

const VALID_TYPES = [
  'Pothole',
  'Broken Streetlight',
  'Overflowing Bin',
  'Water Leak',
  'Damaged Sidewalk',
  'Other',
];

const VALID_SEVERITIES = ['Low', 'Medium', 'High', 'Critical'];
const VALID_STATUSES = ['Reported', 'Acknowledged', 'In Progress', 'Fixed'];

const SEVERITY_WEIGHT = {
  Critical: 4,
  High: 3,
  Medium: 2,
  Low: 1,
};

function hoursAgo(hours) {
  return new Date(Date.now() - hours * 3600 * 1000).toISOString();
}

const SEED_ISSUES = [
  {
    id: 'ISS-1001',
    title: 'Deep pothole near bus stop',
    type: 'Pothole',
    location: 'MG Road & 4th Cross, Indiranagar',
    ward: 'Ward 80 - Indiranagar',
    lat: 12.9784,
    lng: 77.6408,
    severity: 'Critical',
    status: 'In Progress',
    description: 'Large water-filled pothole right at the bus bay causing two-wheelers to swerve into traffic.',
    reporterName: 'Aarav K.',
    upvotes: 42,
    createdAt: hoursAgo(38),
    updatedAt: hoursAgo(4),
    statusHistory: [
      { status: 'Reported', timestamp: hoursAgo(38), note: 'Reported by citizen' },
      { status: 'Acknowledged', timestamp: hoursAgo(26), note: 'Assigned to Ward Roads Team' },
      { status: 'In Progress', timestamp: hoursAgo(4), note: 'Patching crew dispatched' },
    ],
  },
  {
    id: 'ISS-1002',
    title: 'Three streetlights out on main stretch',
    type: 'Broken Streetlight',
    location: '12th Main Road, Koramangala 4th Block',
    ward: 'Ward 151 - Koramangala',
    lat: 12.9352,
    lng: 77.6245,
    severity: 'High',
    status: 'Acknowledged',
    description: 'Entire 150m stretch is pitch dark after 7 PM near the park entrance.',
    reporterName: 'Meera S.',
    upvotes: 31,
    createdAt: hoursAgo(52),
    updatedAt: hoursAgo(12),
    statusHistory: [
      { status: 'Reported', timestamp: hoursAgo(52), note: 'Reported by citizen' },
      { status: 'Acknowledged', timestamp: hoursAgo(12), note: 'Electrical inspection scheduled' },
    ],
  },
  {
    id: 'ISS-1003',
    title: 'Overflowing community bin blocking footpath',
    type: 'Overflowing Bin',
    location: '8th Cross Market Corner, Malleshwaram',
    ward: 'Ward 45 - Malleshwaram',
    lat: 13.0031,
    lng: 77.5643,
    severity: 'High',
    status: 'Reported',
    description: 'Garbage has spilled onto the pedestrian walkway for 3 days; strong odor and stray animals.',
    reporterName: 'Rohan D.',
    upvotes: 27,
    createdAt: hoursAgo(19),
    updatedAt: hoursAgo(19),
    statusHistory: [
      { status: 'Reported', timestamp: hoursAgo(19), note: 'Reported by citizen' },
    ],
  },
  {
    id: 'ISS-1004',
    title: 'Streetlight flickering and sparking',
    type: 'Broken Streetlight',
    location: 'Outer Ring Road Service Lane, HSR Layout',
    ward: 'Ward 174 - HSR Layout',
    lat: 12.9121,
    lng: 77.6446,
    severity: 'Medium',
    status: 'Fixed',
    description: 'Pole #44 was sparking during light rain. Replaced ballast and LED fixture.',
    reporterName: 'Priya N.',
    upvotes: 18,
    createdAt: hoursAgo(96),
    updatedAt: hoursAgo(6),
    statusHistory: [
      { status: 'Reported', timestamp: hoursAgo(96), note: 'Reported by citizen' },
      { status: 'Acknowledged', timestamp: hoursAgo(72), note: 'Logged with BESCOM maintenance' },
      { status: 'In Progress', timestamp: hoursAgo(20), note: 'Technician on site' },
      { status: 'Fixed', timestamp: hoursAgo(6), note: 'LED unit replaced and tested' },
    ],
  },
  {
    id: 'ISS-1005',
    title: 'Broken footpath slabs near school gate',
    type: 'Damaged Sidewalk',
    location: '11th Cross, Jayanagar 3rd Block',
    ward: 'Ward 169 - Jayanagar',
    lat: 12.9299,
    lng: 77.5824,
    severity: 'Medium',
    status: 'Reported',
    description: 'Several concrete slabs are cracked and tilted, creating a tripping hazard for students.',
    reporterName: 'Karthik R.',
    upvotes: 14,
    createdAt: hoursAgo(10),
    updatedAt: hoursAgo(10),
    statusHistory: [
      { status: 'Reported', timestamp: hoursAgo(10), note: 'Reported by citizen' },
    ],
  },
  {
    id: 'ISS-1006',
    title: 'Overflowing recycling & waste bin at metro exit',
    type: 'Overflowing Bin',
    location: 'Cubbon Park Metro Exit B',
    ward: 'Ward 111 - Shanthala Nagar',
    lat: 12.9809,
    lng: 77.5975,
    severity: 'Low',
    status: 'Fixed',
    description: 'Bin cleared and sanitized by morning sweep team.',
    reporterName: 'Ananya V.',
    upvotes: 9,
    createdAt: hoursAgo(64),
    updatedAt: hoursAgo(3),
    statusHistory: [
      { status: 'Reported', timestamp: hoursAgo(64), note: 'Reported by citizen' },
      { status: 'Acknowledged', timestamp: hoursAgo(40), note: 'Added to morning route' },
      { status: 'In Progress', timestamp: hoursAgo(8), note: 'Collection truck dispatched' },
      { status: 'Fixed', timestamp: hoursAgo(3), note: 'Area cleared and bin emptied' },
    ],
  },
];

function ensureStore() {
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(SEED_ISSUES, null, 2), 'utf8');
  }
}

function readIssues() {
  ensureStore();
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(raw);
  } catch {
    return [...SEED_ISSUES];
  }
}

function writeIssues(issues) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(issues, null, 2), 'utf8');
}

function nextIssueId(issues) {
  const maxNum = issues.reduce((max, item) => {
    const match = String(item.id).match(/(\d+)$/);
    const num = match ? parseInt(match[1], 10) : 1000;
    return Math.max(max, num);
  }, 1000);
  return `ISS-${maxNum + 1}`;
}

module.exports = {
  VALID_TYPES,
  VALID_SEVERITIES,
  VALID_STATUSES,
  SEVERITY_WEIGHT,
  readIssues,
  writeIssues,
  nextIssueId,
};
