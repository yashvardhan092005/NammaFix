const STATUS_STEPS = ['Reported', 'Acknowledged', 'In Progress', 'Fixed'];
const SEVERITY_COLORS = {
  Low: '#eab308',
  Medium: '#f97316',
  High: '#ef4444',
  Critical: '#991b1b',
};

function getPinColor(issue) {
  if (issue.status === 'Fixed') return '#16a34a';
  return SEVERITY_COLORS[issue.severity] || '#2563eb';
}

const state = {
  issues: [],
  allIssues: [],
  activeStatMode: null,
  staffToken: sessionStorage.getItem('nammafix_staff_token') || null,
  staffUser: null,
  upvotedIds: new Set(JSON.parse(localStorage.getItem('nammafix_upvotes') || '[]')),
  pickedLat: 12.9716,
  pickedLng: 77.5946,
  reportPhotoData: null,
};

let mainMap = null;
let markersLayer = null;
let pickerMap = null;
let pickerMarker = null;

// DOM Elements
const els = {
  statTotal: document.getElementById('statTotal'),
  statReported: document.getElementById('statReported'),
  statInProgress: document.getElementById('statInProgress'),
  statFixed: document.getElementById('statFixed'),
  statUpvotes: document.getElementById('statUpvotes'),
  statReportPanel: document.getElementById('statReportPanel'),
  issuesList: document.getElementById('issuesList'),
  searchInput: document.getElementById('searchInput'),
  filterType: document.getElementById('filterType'),
  filterSeverity: document.getElementById('filterSeverity'),
  filterStatus: document.getElementById('filterStatus'),
  sortBy: document.getElementById('sortBy'),
  staffAuthBar: document.getElementById('staffAuthBar'),
  staffLoginModal: document.getElementById('staffLoginModal'),
  staffLoginForm: document.getElementById('staffLoginForm'),
  openReportBtn: document.getElementById('openReportBtn'),
  reportModal: document.getElementById('reportModal'),
  reportForm: document.getElementById('reportForm'),
  useGeoBtn: document.getElementById('useGeoBtn'),
  coordsPreview: document.getElementById('coordsPreview'),
  issuePhoto: document.getElementById('issuePhoto'),
  issuePhotoPreview: document.getElementById('issuePhotoPreview'),
  detailModal: document.getElementById('detailModal'),
  detailId: document.getElementById('detailId'),
  detailModalTitle: document.getElementById('detailModalTitle'),
  detailBody: document.getElementById('detailBody'),
  toast: document.getElementById('toast'),
};

function compressImage(file, maxDim = 800) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.75));
      };
      img.onerror = reject;
      img.src = ev.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function showToast(msg) {
  els.toast.textContent = msg;
  els.toast.classList.remove('hidden');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => els.toast.classList.add('hidden'), 2800);
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function timeAgo(iso) {
  const diff = Math.max(0, Date.now() - new Date(iso).getTime());
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

function formatDateTime(iso) {
  return new Date(iso).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// API Calls
async function fetchStats() {
  const res = await fetch('/api/stats');
  const data = await res.json();
  els.statTotal.textContent = data.total;
  els.statReported.textContent = data.byStatus.Reported || 0;
  els.statInProgress.textContent =
    (data.byStatus.Acknowledged || 0) + (data.byStatus['In Progress'] || 0);
  els.statFixed.textContent = data.byStatus.Fixed || 0;
  els.statUpvotes.textContent = data.totalUpvotes || 0;
}

async function fetchIssues() {
  const params = new URLSearchParams({
    type: els.filterType.value,
    severity: els.filterSeverity.value,
    status: els.filterStatus.value,
    q: els.searchInput.value,
    sort: els.sortBy.value,
  });

  const res = await fetch(`/api/issues?${params.toString()}`);
  const data = await res.json();
  state.issues = data.issues || [];
  renderIssues();
  renderMapMarkers();
}

async function fetchAllIssuesForSummary() {
  const res = await fetch('/api/issues?sort=upvotes');
  const data = await res.json();
  state.allIssues = data.issues || [];
  if (state.activeStatMode) renderStatReportPanel();
}

async function refreshAll() {
  await Promise.all([fetchStats(), fetchIssues(), fetchAllIssuesForSummary()]);
}

function renderStatReportPanel() {
  const mode = state.activeStatMode;
  document.querySelectorAll('[data-stat-mode]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.statMode === mode);
  });

  if (!mode) {
    els.statReportPanel.classList.add('hidden');
    els.statReportPanel.innerHTML = '';
    return;
  }

  let items = state.allIssues.slice();
  let heading = 'All Reports Summary';
  if (mode === 'Reported') {
    items = items.filter((i) => i.status === 'Reported');
    heading = `Reported Issues (${items.length}) — What Citizens Say`;
  } else if (mode === 'ActiveProgress') {
    items = items.filter((i) => i.status === 'Acknowledged' || i.status === 'In Progress');
    heading = `In Progress & Acknowledged Issues (${items.length})`;
  } else if (mode === 'Fixed') {
    items = items.filter((i) => i.status === 'Fixed');
    heading = `Fixed Issues (${items.length}) — Verified Resolutions`;
  } else if (mode === 'upvotes') {
    items.sort((a, b) => b.upvotes - a.upvotes);
    heading = `Community Upvotes Leaderboard (${items.reduce((s, i) => s + i.upvotes, 0)} Total Upvotes)`;
  } else {
    heading = `All Reports (${items.length}) — Complete Summary`;
  }

  els.statReportPanel.innerHTML = `
    <div class="stat-panel-head">
      <h3>${escapeHtml(heading)}</h3>
      <button type="button" id="closeStatPanelBtn" class="btn btn-secondary btn-sm">Close</button>
    </div>
    <div class="stat-panel-grid">
      ${
        items.length
          ? items
              .map((issue) => {
                const latestNote =
                  issue.statusHistory && issue.statusHistory.length
                    ? issue.statusHistory[issue.statusHistory.length - 1].note
                    : '';
                return `
                  <div class="stat-report-item" data-open-detail="${escapeHtml(issue.id)}">
                    <div class="badges" style="justify-content:space-between;width:100%;">
                      <span><strong>${escapeHtml(issue.id)}</strong> &bull; ${escapeHtml(issue.type)}</span>
                      <span class="status-pill status-${issue.status.replace(/\s+/g, '-')}">${escapeHtml(issue.status)}</span>
                    </div>
                    <strong>${escapeHtml(issue.title)}</strong>
                    <small class="muted">&#128205; ${escapeHtml(issue.location)} &bull; &#9650; ${issue.upvotes} upvotes &bull; ${escapeHtml(issue.severity)}</small>
                    <p class="stat-report-quote">&ldquo;${escapeHtml(issue.description || 'No description provided.')}&rdquo;</p>
                    ${latestNote ? `<small class="muted">Latest update: ${escapeHtml(latestNote)}</small>` : ''}
                  </div>
                `;
              })
              .join('')
          : '<p class="muted">No reports in this category yet.</p>'
      }
    </div>
  `;

  els.statReportPanel.classList.remove('hidden');

  document.getElementById('closeStatPanelBtn').addEventListener('click', () => {
    state.activeStatMode = null;
    els.filterStatus.value = 'All';
    renderStatReportPanel();
    fetchIssues();
  });

  els.statReportPanel.querySelectorAll('[data-open-detail]').forEach((card) => {
    card.addEventListener('click', () => openDetailModal(card.dataset.openDetail));
  });
}

const BENGALURU_CENTER = [12.9716, 77.5946];
const BENGALURU_BOUNDS = [
  [12.78, 77.38],
  [13.18, 77.82],
];

// Approximate BBMP / Greater Bengaluru city boundary polygon for highlighting
const BENGALURU_BOUNDARY = [
  [13.135, 77.555],
  [13.125, 77.635],
  [13.075, 77.715],
  [13.015, 77.765],
  [12.955, 77.770],
  [12.885, 77.725],
  [12.835, 77.655],
  [12.825, 77.575],
  [12.855, 77.495],
  [12.920, 77.455],
  [12.995, 77.460],
  [13.075, 77.490],
];

function isInsideBengaluru(lat, lng) {
  return lat >= 12.75 && lat <= 13.20 && lng >= 77.35 && lng <= 77.85;
}

// Map Initialization (Normal Street View locked to Bengaluru)
function initMainMap() {
  mainMap = L.map('issuesMap', {
    center: BENGALURU_CENTER,
    zoom: 12,
    minZoom: 11,
    maxZoom: 18,
    maxBounds: BENGALURU_BOUNDS,
    maxBoundsViscosity: 0.9,
  });

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors',
  }).addTo(mainMap);

  L.polygon(BENGALURU_BOUNDARY, {
    color: '#2563eb',
    weight: 2.5,
    dashArray: '6, 4',
    fillColor: '#3b82f6',
    fillOpacity: 0.08,
    interactive: false,
  }).addTo(mainMap);

  markersLayer = L.layerGroup().addTo(mainMap);
}

function renderMapMarkers() {
  if (!mainMap || !markersLayer) return;
  markersLayer.clearLayers();

  state.issues.forEach((issue) => {
    if (typeof issue.lat !== 'number' || typeof issue.lng !== 'number') return;
    const color = getPinColor(issue);
    const isUpvoted = state.upvotedIds.has(issue.id);
    const marker = L.circleMarker([issue.lat, issue.lng], {
      radius: 9,
      fillColor: color,
      color: '#ffffff',
      weight: 2,
      opacity: 1,
      fillOpacity: 0.92,
    });

    marker.bindPopup(`
      <div style="min-width:170px">
        <strong>${escapeHtml(issue.title)}</strong><br/>
        <span>${escapeHtml(issue.type)} &bull; ${escapeHtml(issue.severity)}</span><br/>
        <span>Status: <strong>${escapeHtml(issue.status)}</strong></span><br/>
        <button
          type="button"
          class="popup-upvote-btn ${isUpvoted ? 'upvoted' : ''}"
          onclick="window.__spottyUpvote('${escapeHtml(issue.id)}')"
        >
          ${isUpvoted ? '&#10003; Confirmed' : '&#9650; Upvote / Confirm'} (${issue.upvotes})
        </button>
      </div>
    `);

    marker.on('click', () => {
      marker.openPopup();
    });

    marker.addTo(markersLayer);
  });
}

function initPickerMap() {
  if (pickerMap) {
    setTimeout(() => pickerMap.invalidateSize(), 120);
    return;
  }
  pickerMap = L.map('pickerMap', {
    center: [state.pickedLat, state.pickedLng],
    zoom: 12,
    minZoom: 11,
    maxZoom: 18,
    maxBounds: BENGALURU_BOUNDS,
    maxBoundsViscosity: 0.9,
  });
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap',
  }).addTo(pickerMap);

  L.polygon(BENGALURU_BOUNDARY, {
    color: '#2563eb',
    weight: 2,
    dashArray: '5, 4',
    fillColor: '#3b82f6',
    fillOpacity: 0.08,
    interactive: false,
  }).addTo(pickerMap);

  pickerMarker = L.marker([state.pickedLat, state.pickedLng]).addTo(pickerMap);

  pickerMap.on('click', (e) => {
    if (!isInsideBengaluru(e.latlng.lat, e.latlng.lng)) {
      showToast('Please pick a location inside Bengaluru');
      return;
    }
    updatePickedCoords(e.latlng.lat, e.latlng.lng);
  });
}

function updatePickedCoords(lat, lng) {
  state.pickedLat = Number(lat.toFixed(5));
  state.pickedLng = Number(lng.toFixed(5));
  els.coordsPreview.textContent = `Lat: ${state.pickedLat}, Lng: ${state.pickedLng}`;
  if (pickerMarker && pickerMap) {
    pickerMarker.setLatLng([state.pickedLat, state.pickedLng]);
    pickerMap.panTo([state.pickedLat, state.pickedLng]);
  }
}

// Rendering
function renderStepper(currentStatus) {
  const currentIdx = STATUS_STEPS.indexOf(currentStatus);
  return `
    <div class="stepper" aria-label="Issue status progress">
      ${STATUS_STEPS.map((step, idx) => {
        let cls = 'step';
        if (idx < currentIdx || (currentStatus === 'Fixed' && idx === currentIdx)) cls += ' done';
        else if (idx === currentIdx) cls += ' current';
        return `<div class="${cls}">${step}</div>`;
      }).join('')}
    </div>
  `;
}

function renderIssues() {
  if (!state.issues.length) {
    els.issuesList.innerHTML = `
      <div class="empty-state">
        <p><strong>No civic issues match your current filters.</strong></p>
        <p>Try clearing filters or click "+ Report Issue" to submit a new report.</p>
      </div>
    `;
    return;
  }

  els.issuesList.innerHTML = state.issues
    .map((issue) => {
      const isUpvoted = state.upvotedIds.has(issue.id);
      const statusCls = `status-${issue.status.replace(/\s+/g, '-')}`;
      return `
        <article class="issue-card" data-id="${escapeHtml(issue.id)}">
          <button
            class="upvote-box ${isUpvoted ? 'upvoted' : ''}"
            data-action="upvote"
            data-id="${escapeHtml(issue.id)}"
            title="${isUpvoted ? 'Remove upvote' : 'Upvote this issue'}"
          >
            <span class="upvote-arrow">&#9650;</span>
            <span class="upvote-count">${issue.upvotes}</span>
          </button>

          <div>
            <div class="issue-top">
              <div class="badges">
                <span class="issue-id">${escapeHtml(issue.id)}</span>
                <span class="badge badge-type">${escapeHtml(issue.type)}</span>
                <span class="badge sev-${escapeHtml(issue.severity)}">${escapeHtml(issue.severity)}</span>
              </div>
              <span class="status-pill ${statusCls}">${escapeHtml(issue.status)}</span>
            </div>

            <h3 class="issue-title">${escapeHtml(issue.title)}</h3>
            <div class="issue-meta">
              &#128205; ${escapeHtml(issue.location)} &bull; ${escapeHtml(issue.ward || 'General Zone')} &bull; Reported ${timeAgo(issue.createdAt)} by ${escapeHtml(issue.reporterName)}
            </div>
            ${issue.description ? `<p class="issue-desc">${escapeHtml(issue.description)}</p>` : ''}
            ${issue.photo ? `<img src="${issue.photo}" alt="Issue photo" class="issue-thumb" data-action="details" data-id="${escapeHtml(issue.id)}" />` : ''}

            ${renderStepper(issue.status)}

            <div class="issue-actions">
              <button class="btn btn-secondary btn-sm" data-action="details" data-id="${escapeHtml(issue.id)}">
                ${state.staffUser ? 'Update Status / Track History' : 'Track Status History'}
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join('');
}

// Actions
async function toggleUpvote(id) {
  const alreadyUpvoted = state.upvotedIds.has(id);
  const delta = alreadyUpvoted ? -1 : 1;

  const res = await fetch(`/api/issues/${encodeURIComponent(id)}/upvote`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ delta }),
  });
  if (!res.ok) return;

  if (alreadyUpvoted) state.upvotedIds.delete(id);
  else state.upvotedIds.add(id);

  localStorage.setItem('nammafix_upvotes', JSON.stringify([...state.upvotedIds]));
  await refreshAll();
}

window.__spottyUpvote = (id) => toggleUpvote(id);

async function updateStatus(id, status, note, afterPhoto, stagePhoto) {
  const res = await fetch(`/api/issues/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'x-staff-token': state.staffToken || '',
    },
    body: JSON.stringify({ status, note, afterPhoto, stagePhoto }),
  });
  const data = await res.json();
  if (!res.ok) {
    showToast(data.error || 'Failed to update status');
    return null;
  }
  showToast(`${id} marked as ${status}`);
  await refreshAll();
  return data.issue;
}

function openDetailModal(id) {
  const issue = state.issues.find((i) => i.id === id);
  if (!issue) return;

  els.detailId.textContent = issue.id;
  els.detailModalTitle.textContent = issue.title;

  const historyHtml = (issue.statusHistory || [])
    .slice()
    .reverse()
    .map(
      (entry) => `
      <div class="timeline-item">
        <div class="timeline-status">${escapeHtml(entry.status)}</div>
        <div class="timeline-time">${formatDateTime(entry.timestamp)}${entry.updatedBy ? ` &bull; ${escapeHtml(entry.updatedBy)}` : ''}</div>
        ${entry.note ? `<div class="timeline-note">${escapeHtml(entry.note)}</div>` : ''}
        ${entry.photo ? `<img src="${entry.photo}" alt="Status verification photo" class="timeline-photo" />` : ''}
      </div>
    `
    )
    .join('');

  const photosHtml =
    issue.photo || issue.afterPhoto
      ? `
      <div class="before-after-grid">
        ${
          issue.photo
            ? `<div class="before-after-card"><span>Before (Reported)</span><img src="${issue.photo}" alt="Before photo" /></div>`
            : ''
        }
        ${
          issue.afterPhoto
            ? `<div class="before-after-card"><span>After (Verified Fixed)</span><img src="${issue.afterPhoto}" alt="After photo" /></div>`
            : ''
        }
      </div>
    `
      : '';

  els.detailBody.innerHTML = `
    <div class="badges">
      <span class="badge badge-type">${escapeHtml(issue.type)}</span>
      <span class="badge sev-${escapeHtml(issue.severity)}">${escapeHtml(issue.severity)}</span>
      <span class="status-pill status-${issue.status.replace(/\s+/g, '-')}">${escapeHtml(issue.status)}</span>
    </div>
    <p class="issue-meta">&#128205; ${escapeHtml(issue.location)} (${escapeHtml(issue.ward || 'General Zone')})</p>
    ${issue.description ? `<p>${escapeHtml(issue.description)}</p>` : ''}
    ${photosHtml}
    ${renderStepper(issue.status)}
    <div>
      <strong>Status Timeline</strong>
      <div class="timeline">${historyHtml}</div>
    </div>
    ${
      state.staffUser
        ? `
      <form id="modalStatusForm" class="form-group" style="border-top: 1px solid var(--border); padding-top: 12px;">
        <label>Staff Status Update (${escapeHtml(state.staffUser.name)})</label>
        <div class="form-row">
          <select id="modalStatusSelect" class="select">
            ${STATUS_STEPS.map(
              (st) => `<option value="${st}" ${st === issue.status ? 'selected' : ''}>${st}</option>`
            ).join('')}
          </select>
          <input type="text" id="modalStatusNote" class="input" placeholder="Crew update note (e.g., team dispatched)..." />
        </div>
        <div id="stagePhotoGroup" class="form-group">
          <label id="stagePhotoLabel" for="stagePhotoInput">
            ${
              issue.status === 'Fixed'
                ? 'Clear Photo of Fixed Situation (Required *)'
                : 'Inspection / Progress Photo (Optional)'
            }
          </label>
          <input type="file" id="stagePhotoInput" class="input" accept="image/*" capture="environment" />
          <div id="stagePhotoPreview" class="photo-preview hidden"></div>
        </div>
        <button type="submit" class="btn btn-primary btn-sm" style="width: fit-content;">Save Status Update</button>
      </form>
    `
        : '<p class="muted">Sign in via <strong>Staff Login</strong> in the top bar to acknowledge, update progress, or mark issues as Fixed.</p>'
    }
  `;

  if (state.staffUser) {
    const statusSelect = document.getElementById('modalStatusSelect');
    const photoLabel = document.getElementById('stagePhotoLabel');
    const photoInput = document.getElementById('stagePhotoInput');
    const photoPreview = document.getElementById('stagePhotoPreview');
    let compressedStagePhoto = null;

    const syncPhotoLabel = () => {
      const isFixed = statusSelect.value === 'Fixed';
      photoLabel.textContent = isFixed
        ? 'Clear Photo of Fixed Situation (Required *)'
        : 'Inspection / Progress Photo (Optional)';
    };
    syncPhotoLabel();
    statusSelect.addEventListener('change', syncPhotoLabel);

    photoInput.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) {
        compressedStagePhoto = null;
        photoPreview.classList.add('hidden');
        photoPreview.innerHTML = '';
        return;
      }
      compressedStagePhoto = await compressImage(file);
      photoPreview.innerHTML = `<img src="${compressedStagePhoto}" alt="Verification preview" />`;
      photoPreview.classList.remove('hidden');
    });

    document.getElementById('modalStatusForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const newStatus = statusSelect.value;
      const note = document.getElementById('modalStatusNote').value;

      if (newStatus === 'Fixed' && !compressedStagePhoto) {
        showToast('Please upload a clear photo of the fixed situation before marking as Fixed.');
        return;
      }

      const afterPhoto = newStatus === 'Fixed' ? compressedStagePhoto : null;
      const stagePhoto = newStatus !== 'Fixed' ? compressedStagePhoto : null;
      const updated = await updateStatus(issue.id, newStatus, note, afterPhoto, stagePhoto);
      if (updated) openDetailModal(updated.id);
    });
  }

  els.detailModal.classList.remove('hidden');
}

// Event Listeners
els.openReportBtn.addEventListener('click', () => {
  els.reportModal.classList.remove('hidden');
  initPickerMap();
});

document.querySelectorAll('[data-close]').forEach((el) => {
  el.addEventListener('click', () => {
    document.getElementById(el.dataset.close).classList.add('hidden');
  });
});

els.useGeoBtn.addEventListener('click', () => {
  if (!navigator.geolocation) {
    showToast('Geolocation not supported in this browser');
    return;
  }
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      if (!isInsideBengaluru(pos.coords.latitude, pos.coords.longitude)) {
        showToast('Your GPS is outside Bengaluru — please pin a spot inside the highlighted Bengaluru map');
        return;
      }
      updatePickedCoords(pos.coords.latitude, pos.coords.longitude);
      showToast('Bengaluru GPS location pinned');
    },
    () => showToast('Could not fetch GPS location')
  );
});

els.issuePhoto.addEventListener('change', async (e) => {
  const file = e.target.files && e.target.files[0];
  if (!file) {
    state.reportPhotoData = null;
    els.issuePhotoPreview.classList.add('hidden');
    els.issuePhotoPreview.innerHTML = '';
    return;
  }
  state.reportPhotoData = await compressImage(file);
  els.issuePhotoPreview.innerHTML = `<img src="${state.reportPhotoData}" alt="Selected preview" />`;
  els.issuePhotoPreview.classList.remove('hidden');
});

els.reportForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const payload = {
    type: document.getElementById('issueType').value,
    severity: document.getElementById('issueSeverity').value,
    title: document.getElementById('issueTitle').value,
    location: document.getElementById('issueLocation').value,
    ward: document.getElementById('issueWard').value,
    lat: state.pickedLat,
    lng: state.pickedLng,
    description: document.getElementById('issueDescription').value,
    reporterName: document.getElementById('reporterName').value,
    photo: state.reportPhotoData,
  };

  const res = await fetch('/api/issues', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const err = await res.json();
    showToast(err.error || 'Could not submit report');
    return;
  }

  const data = await res.json();
  state.upvotedIds.add(data.issue.id);
  localStorage.setItem('nammafix_upvotes', JSON.stringify([...state.upvotedIds]));

  state.reportPhotoData = null;
  els.issuePhotoPreview.classList.add('hidden');
  els.issuePhotoPreview.innerHTML = '';
  els.reportForm.reset();
  els.reportModal.classList.add('hidden');
  showToast(`Reported ${data.issue.id} successfully!`);
  await refreshAll();
});

els.issuesList.addEventListener('click', (e) => {
  const actionEl = e.target.closest('[data-action]');
  if (!actionEl) return;
  const { action, id } = actionEl.dataset;

  if (action === 'upvote') {
    toggleUpvote(id);
  } else if (action === 'details') {
    openDetailModal(id);
  } else if (action === 'quick-status') {
    const select = els.issuesList.querySelector(
      `[data-role="status-select"][data-id="${CSS.escape(id)}"]`
    );
    if (select) updateStatus(id, select.value);
  }
});

function renderStaffAuthBar() {
  if (state.staffUser) {
    els.staffAuthBar.innerHTML = `
      <span class="staff-badge">Staff: ${escapeHtml(state.staffUser.name)}</span>
      <button id="staffLogoutBtn" class="btn btn-secondary btn-sm">Logout</button>
    `;
    document.getElementById('staffLogoutBtn').addEventListener('click', async () => {
      if (state.staffToken) {
        await fetch('/api/staff/logout', {
          method: 'POST',
          headers: { 'x-staff-token': state.staffToken },
        });
      }
      state.staffToken = null;
      state.staffUser = null;
      sessionStorage.removeItem('nammafix_staff_token');
      renderStaffAuthBar();
      renderIssues();
      showToast('Signed out of Staff Portal');
    });
  } else {
    els.staffAuthBar.innerHTML = `<button id="openStaffLoginBtn" class="btn btn-secondary">Staff Login</button>`;
    document.getElementById('openStaffLoginBtn').addEventListener('click', () => {
      els.staffLoginModal.classList.remove('hidden');
    });
  }
}

async function restoreStaffSession() {
  if (!state.staffToken) {
    renderStaffAuthBar();
    return;
  }
  const res = await fetch('/api/staff/me', {
    headers: { 'x-staff-token': state.staffToken },
  });
  if (res.ok) {
    const data = await res.json();
    state.staffUser = data.staff;
  } else {
    state.staffToken = null;
    sessionStorage.removeItem('nammafix_staff_token');
  }
  renderStaffAuthBar();
}

els.staffLoginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const username = document.getElementById('staffUsername').value;
  const password = document.getElementById('staffPassword').value;

  const res = await fetch('/api/staff/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  const data = await res.json();
  if (!res.ok) {
    showToast(data.error || 'Invalid credentials');
    return;
  }

  state.staffToken = data.token;
  state.staffUser = data.staff;
  sessionStorage.setItem('nammafix_staff_token', data.token);
  els.staffLoginForm.reset();
  els.staffLoginModal.classList.add('hidden');
  renderStaffAuthBar();
  renderIssues();
  showToast(`Signed in as ${data.staff.name}`);
});

let searchTimer = null;
els.searchInput.addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(fetchIssues, 200);
});

[els.filterType, els.filterSeverity, els.filterStatus, els.sortBy].forEach((el) => {
  el.addEventListener('change', fetchIssues);
});

document.querySelectorAll('[data-stat-mode]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const mode = btn.dataset.statMode;
    if (state.activeStatMode === mode) {
      state.activeStatMode = null;
      els.filterStatus.value = 'All';
    } else {
      state.activeStatMode = mode;
      if (mode === 'all' || mode === 'upvotes') {
        els.filterStatus.value = 'All';
        if (mode === 'upvotes') els.sortBy.value = 'upvotes';
      } else {
        els.filterStatus.value = mode;
      }
    }
    renderStatReportPanel();
    fetchIssues();
  });
});

// Boot
initMainMap();
restoreStaffSession().then(refreshAll);
