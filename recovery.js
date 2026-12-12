(() => {
  'use strict';

  const META_STORAGE_KEY = 'cyclone_recovery_meta_v1';
  const DB_NAME = 'cyclone_recovery_db';
  const DB_VERSION = 1;
  const STORE_NAME = 'damage_entries';

  const SAFETY_ITEMS_DEFAULT = [
    { id: 'rs1', text: "Confirm official 'All Clear' via ABC Radio / SecureNT before leaving shelter", done: false },
    { id: 'rs2', text: 'Watch for fallen powerlines and stay at least 10 metres clear', done: false },
    { id: 'rs3', text: 'Check for gas leaks (smell/hiss) and turn off main valve if suspected', done: false },
    { id: 'rs4', text: 'Inspect structural stability (sagging ceilings, cracked walls) before re-entering rooms', done: false },
    { id: 'rs5', text: 'Check tap water advisory and discard refrigerated/frozen food exposed to unsafe temps for >4 hours', done: false }
  ];

  const CATEGORY_ORDER = [
    'Roof & Gutters',
    'Windows & Doors',
    'Fencing & Yard',
    'Interior Water Damage',
    'Vehicle',
    'Contents/Appliances',
    'Pre-Storm Baseline Photo'
  ];

  const CATEGORY_SLUGS = {
    'Roof & Gutters': 'Roof',
    'Windows & Doors': 'Windows',
    'Fencing & Yard': 'Fencing',
    'Interior Water Damage': 'InteriorWater',
    'Vehicle': 'Vehicle',
    'Contents/Appliances': 'Contents',
    'Pre-Storm Baseline Photo': 'PreStorm'
  };

  let meta = loadMeta();
  let dbPromise = null;
  let pendingPhoto = null;
  let pendingPreviewUrl = null;
  let pendingGps = null;
  let activeGalleryUrls = [];

  // DOM References
  const safetyProgressEl = document.getElementById('recovery-safety-progress');
  const safetyResetBtn = document.getElementById('recovery-safety-reset-btn');
  const safetyListEl = document.getElementById('recovery-safety-list');

  const damageCountLabel = document.getElementById('damage-count-label');
  const openDamageFormBtn = document.getElementById('open-damage-form-btn');
  const damageForm = document.getElementById('damage-form');
  const cameraInput = document.getElementById('damage-camera-input');
  const galleryInput = document.getElementById('damage-gallery-input');
  const photoPreviewWrap = document.getElementById('damage-photo-preview-wrap');
  const photoPreviewImg = document.getElementById('damage-photo-preview');
  const photoInfoEl = document.getElementById('damage-photo-info');
  const photoClearBtn = document.getElementById('damage-photo-clear-btn');
  const categorySelect = document.getElementById('damage-category');
  const severitySelect = document.getElementById('damage-severity');
  const locationInput = document.getElementById('damage-location');
  const notesInput = document.getElementById('damage-notes');
  const gpsStatusEl = document.getElementById('damage-gps-status');
  const gpsRefreshBtn = document.getElementById('damage-gps-refresh-btn');
  const saveDamageBtn = document.getElementById('save-damage-btn');
  const cancelDamageBtn = document.getElementById('cancel-damage-btn');
  const damageGalleryEl = document.getElementById('damage-gallery');

  const claimAddressInput = document.getElementById('claim-address-input');
  const claimPolicyInput = document.getElementById('claim-policy-input');
  const exportPdfBtn = document.getElementById('export-pdf-btn');
  const exportZipBtn = document.getElementById('export-zip-btn');
  const storageInfoEl = document.getElementById('recovery-storage-info');
  const clearRecoveryBtn = document.getElementById('clear-recovery-btn');

  function toast(msg) {
    if (window.CycloneApp && typeof window.CycloneApp.showToast === 'function') {
      window.CycloneApp.showToast(msg);
    }
  }

  function cloneDefaultMeta() {
    return {
      safetyChecklist: JSON.parse(JSON.stringify(SAFETY_ITEMS_DEFAULT)),
      claimMeta: {
        address: '',
        policyNumber: ''
      }
    };
  }

  function loadMeta() {
    const fallback = cloneDefaultMeta();
    try {
      const raw = localStorage.getItem(META_STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return {
        safetyChecklist: Array.isArray(parsed.safetyChecklist) && parsed.safetyChecklist.length === SAFETY_ITEMS_DEFAULT.length
          ? parsed.safetyChecklist
          : fallback.safetyChecklist,
        claimMeta: {
          ...fallback.claimMeta,
          ...(parsed.claimMeta || {})
        }
      };
    } catch {
      return fallback;
    }
  }

  function saveMeta() {
    try {
      localStorage.setItem(META_STORAGE_KEY, JSON.stringify(meta));
    } catch {
      toast('Local storage full');
    }
  }

  // IndexedDB Helpers
  function openDb() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) {
        reject(new Error('IndexedDB unavailable'));
        return;
      }
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
          store.createIndex('createdAt', 'createdAt', { unique: false });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error('Failed to open IndexedDB'));
    });
    return dbPromise;
  }

  async function getAllEntries() {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const items = req.result || [];
        items.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
        resolve(items);
      };
      req.onerror = () => reject(req.error);
    });
  }

  async function putEntry(entry) {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(entry);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async function deleteEntry(id) {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async function clearAllEntries() {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  // Formatting Helpers
  function formatBytes(bytes) {
    if (!bytes || bytes <= 0) return '0 KB';
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  function formatLocalDateTime(iso) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function formatIsoDateLocal(iso) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return 'unknown-date';
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function formatGpsText(gps) {
    if (!gps || typeof gps.lat !== 'number' || typeof gps.lng !== 'number') return '';
    return `${gps.lat.toFixed(5)}, ${gps.lng.toFixed(5)}`;
  }

  // Image Compression (Max 1600px width)
  function compressPhoto(file) {
    return new Promise((resolve, reject) => {
      const objectUrl = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(objectUrl);
        const maxWidth = 1600;
        const maxHeight = 2000;
        let targetW = img.naturalWidth || img.width;
        let targetH = img.naturalHeight || img.height;

        if (targetW > maxWidth) {
          const ratio = maxWidth / targetW;
          targetW = maxWidth;
          targetH = Math.round(targetH * ratio);
        }
        if (targetH > maxHeight) {
          const ratio = maxHeight / targetH;
          targetH = maxHeight;
          targetW = Math.round(targetW * ratio);
        }

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error('Image compression failed'));
              return;
            }
            resolve({
              blob,
              width: targetW,
              height: targetH,
              size: blob.size
            });
          },
          'image/jpeg',
          0.82
        );
      };
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        reject(new Error('Could not read image file'));
      };
      img.src = objectUrl;
    });
  }

  function blobToDataUrl(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error || new Error('Failed to read blob'));
      reader.readAsDataURL(blob);
    });
  }

  // GPS Capture (Optional, offline-safe)
  function acquireGps() {
    if (!('geolocation' in navigator)) {
      pendingGps = null;
      gpsStatusEl.textContent = 'GPS: Not supported on device';
      return;
    }
    gpsStatusEl.textContent = 'GPS: Acquiring coordinates...';
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        pendingGps = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: Math.round(pos.coords.accuracy || 0)
        };
        gpsStatusEl.textContent = `GPS: ${formatGpsText(pendingGps)} (±${pendingGps.accuracy}m)`;
      },
      () => {
        pendingGps = null;
        gpsStatusEl.textContent = 'GPS: Unavailable offline (optional)';
      },
      {
        enableHighAccuracy: true,
        timeout: 4500,
        maximumAge: 60000
      }
    );
  }

  // Render Safety Checklist
  function renderSafetyChecklist() {
    const items = meta.safetyChecklist;
    const done = items.filter((i) => i.done).length;
    safetyProgressEl.textContent = `Complete before inspecting damage (${done} / ${items.length})`;
    safetyListEl.innerHTML = '';

    items.forEach((item) => {
      const li = document.createElement('li');
      li.className = `checklist-item${item.done ? ' checked' : ''}`;

      const label = document.createElement('label');
      label.className = 'checklist-label';

      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.className = 'checklist-checkbox';
      cb.checked = Boolean(item.done);
      cb.addEventListener('change', () => {
        item.done = cb.checked;
        saveMeta();
        renderSafetyChecklist();
      });

      const span = document.createElement('span');
      span.className = 'checklist-text';
      span.textContent = item.text;

      label.append(cb, span);
      li.appendChild(label);
      safetyListEl.appendChild(li);
    });
  }

  // Photo Preview Handling
  function clearPendingPhoto() {
    pendingPhoto = null;
    if (pendingPreviewUrl) {
      URL.revokeObjectURL(pendingPreviewUrl);
      pendingPreviewUrl = null;
    }
    cameraInput.value = '';
    galleryInput.value = '';
    photoPreviewImg.removeAttribute('src');
    photoPreviewWrap.hidden = true;
  }

  async function handlePhotoSelected(file) {
    if (!file) return;
    photoInfoEl.textContent = 'Compressing photo...';
    photoPreviewWrap.hidden = false;
    try {
      const compressed = await compressPhoto(file);
      if (pendingPreviewUrl) URL.revokeObjectURL(pendingPreviewUrl);
      pendingPhoto = compressed;
      pendingPreviewUrl = URL.createObjectURL(compressed.blob);
      photoPreviewImg.src = pendingPreviewUrl;
      photoInfoEl.textContent = `${compressed.width}×${compressed.height}px • ${formatBytes(compressed.size)}`;
    } catch {
      clearPendingPhoto();
      toast('Could not process selected photo');
    }
  }

  function resetDamageForm() {
    clearPendingPhoto();
    locationInput.value = '';
    notesInput.value = '';
    categorySelect.value = 'Roof & Gutters';
    severitySelect.value = 'Minor';
    pendingGps = null;
    damageForm.hidden = true;
    openDamageFormBtn.textContent = '+ Log Damage Item';
  }

  // Render Damage Gallery
  async function updateStorageUsage(entries) {
    const photoBytes = entries.reduce((sum, e) => sum + (e.photoSize || 0), 0);
    const photoCount = entries.filter((e) => Boolean(e.photoBlob)).length;
    let text = `Recovery data: ${photoCount} photo${photoCount === 1 ? '' : 's'} (${formatBytes(photoBytes)} in IndexedDB)`;

    if (navigator.storage && typeof navigator.storage.estimate === 'function') {
      try {
        const est = await navigator.storage.estimate();
        if (typeof est.usage === 'number' && typeof est.quota === 'number') {
          text += ` • Device storage: ${formatBytes(est.usage)} of ${formatBytes(est.quota)} used`;
        }
      } catch {
        // Ignore estimate error
      }
    }
    storageInfoEl.textContent = text;
  }

  async function renderGallery() {
    activeGalleryUrls.forEach((url) => URL.revokeObjectURL(url));
    activeGalleryUrls = [];

    let entries = [];
    try {
      entries = await getAllEntries();
    } catch {
      damageCountLabel.textContent = 'IndexedDB unavailable in this browser';
      return;
    }

    damageCountLabel.textContent = `${entries.length} ${entries.length === 1 ? 'entry' : 'entries'} stored in IndexedDB`;
    updateStorageUsage(entries);
    damageGalleryEl.innerHTML = '';

    if (entries.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'empty-state';
      empty.textContent = 'No damage or baseline photos logged yet. Tap "+ Log Damage Item" to start.';
      damageGalleryEl.appendChild(empty);
      return;
    }

    const categoriesPresent = CATEGORY_ORDER.filter((cat) =>
      entries.some((e) => e.category === cat)
    );
    const extraCategories = entries
      .map((e) => e.category)
      .filter((cat, idx, arr) => !CATEGORY_ORDER.includes(cat) && arr.indexOf(cat) === idx);

    [...categoriesPresent, ...extraCategories].forEach((category) => {
      const groupItems = entries.filter((e) => e.category === category);
      const groupEl = document.createElement('div');
      groupEl.className = 'damage-category-group';

      const heading = document.createElement('h3');
      heading.className = 'damage-category-heading';
      heading.textContent = `${category} (${groupItems.length})`;
      groupEl.appendChild(heading);

      groupItems.forEach((entry) => {
        const card = document.createElement('article');
        card.className = 'damage-card';

        if (entry.photoBlob) {
          const url = URL.createObjectURL(entry.photoBlob);
          activeGalleryUrls.push(url);
          const img = document.createElement('img');
          img.className = 'damage-card-img';
          img.src = url;
          img.alt = `${entry.category} — ${entry.location}`;
          img.loading = 'lazy';
          card.appendChild(img);
        }

        const body = document.createElement('div');
        body.className = 'damage-card-body';

        const top = document.createElement('div');
        top.className = 'damage-card-top';

        const loc = document.createElement('span');
        loc.className = 'damage-location';
        loc.textContent = entry.location || 'Unspecified location';

        const sev = document.createElement('span');
        sev.className = 'severity-badge';
        sev.dataset.sev = entry.severity;
        sev.textContent = entry.severity;

        top.append(loc, sev);

        const metaLine = document.createElement('div');
        metaLine.className = 'damage-meta';
        const gpsStr = formatGpsText(entry.gps);
        metaLine.textContent = `${formatLocalDateTime(entry.createdAt)}${gpsStr ? ` • GPS: ${gpsStr}` : ''}`;

        const notesP = document.createElement('p');
        notesP.className = 'damage-notes';
        notesP.textContent = entry.notes || 'No notes recorded.';

        const editBox = document.createElement('div');
        editBox.className = 'damage-edit-box';
        editBox.hidden = true;

        const editTextarea = document.createElement('textarea');
        editTextarea.rows = 2;
        editTextarea.maxLength = 500;
        editTextarea.value = entry.notes || '';

        const editActions = document.createElement('div');
        editActions.className = 'form-actions';

        const saveEditBtn = document.createElement('button');
        saveEditBtn.type = 'button';
        saveEditBtn.className = 'btn btn-primary btn-sm';
        saveEditBtn.textContent = 'Save Notes';
        saveEditBtn.addEventListener('click', async () => {
          entry.notes = editTextarea.value.trim();
          await putEntry(entry);
          toast('Notes updated');
          renderGallery();
        });

        const cancelEditBtn = document.createElement('button');
        cancelEditBtn.type = 'button';
        cancelEditBtn.className = 'btn btn-ghost btn-sm';
        cancelEditBtn.textContent = 'Cancel';
        cancelEditBtn.addEventListener('click', () => {
          editBox.hidden = true;
          notesP.hidden = false;
        });

        editActions.append(saveEditBtn, cancelEditBtn);
        editBox.append(editTextarea, editActions);

        const actions = document.createElement('div');
        actions.className = 'damage-card-actions';

        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'btn btn-ghost btn-sm';
        editBtn.textContent = 'Edit Notes';
        editBtn.addEventListener('click', () => {
          editBox.hidden = false;
          notesP.hidden = true;
          editTextarea.focus();
        });

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'btn btn-danger-outline btn-sm';
        delBtn.textContent = 'Delete';
        delBtn.addEventListener('click', async () => {
          if (!confirm(`Delete "${entry.location}" from Recovery & Claims?`)) return;
          await deleteEntry(entry.id);
          toast('Entry deleted');
          renderGallery();
        });

        actions.append(editBtn, delBtn);
        body.append(top, metaLine, notesP, editBox, actions);
        card.appendChild(body);
        groupEl.appendChild(card);
      });

      damageGalleryEl.appendChild(groupEl);
    });
  }

  // Export Helpers
  function triggerBlobDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  function buildPhotoFilename(entry, counters) {
    const datePrefix = formatIsoDateLocal(entry.createdAt);
    const slug = CATEGORY_SLUGS[entry.category] || 'Damage';
    const key = `${datePrefix}_${slug}`;
    counters[key] = (counters[key] || 0) + 1;
    const seq = String(counters[key]).padStart(2, '0');
    return `${key}_${seq}.jpg`;
  }

  function csvEscape(val) {
    const str = String(val ?? '');
    if (/[",\r\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  }

  async function buildClaimPdf(entriesChrono) {
    if (!window.jspdf || !window.jspdf.jsPDF) {
      throw new Error('Offline PDF library not loaded');
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    const margin = 15;
    const contentW = pageW - margin * 2;

    // Cover Summary Page
    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, pageW, 34, 'F');
    doc.setTextColor(251, 191, 36);
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('Cyclone Damage & Insurance Claim Report', margin, 17);
    doc.setTextColor(226, 232, 240);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Generated offline: ${formatLocalDateTime(new Date().toISOString())}`, margin, 26);

    let y = 46;
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Claim Summary', margin, y);
    y += 7;

    const firstDate = entriesChrono.length ? formatLocalDateTime(entriesChrono[0].createdAt) : 'N/A';
    const lastDate = entriesChrono.length ? formatLocalDateTime(entriesChrono[entriesChrono.length - 1].createdAt) : 'N/A';
    const photoTotal = entriesChrono.filter((e) => Boolean(e.photoBlob)).length;

    const summaryLines = [
      `Property Address: ${meta.claimMeta.address || 'Not provided'}`,
      `Policy Number: ${meta.claimMeta.policyNumber || 'Not provided'}`,
      `Total Items Logged: ${entriesChrono.length} (${photoTotal} photos)`,
      `Date Range: ${entriesChrono.length ? `${firstDate} to ${lastDate}` : 'N/A'}`
    ];

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10.5);
    summaryLines.forEach((line) => {
      const wrapped = doc.splitTextToSize(line, contentW);
      doc.text(wrapped, margin, y);
      y += wrapped.length * 5.5 + 1.5;
    });

    y += 5;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('Items by Category', margin, y);
    y += 7;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    CATEGORY_ORDER.forEach((cat) => {
      const count = entriesChrono.filter((e) => e.category === cat).length;
      if (count > 0) {
        doc.text(`• ${cat}: ${count}`, margin + 2, y);
        y += 5.5;
      }
    });

    // Item Pages
    for (let i = 0; i < entriesChrono.length; i += 1) {
      const entry = entriesChrono[i];
      doc.addPage();
      let cy = 18;

      doc.setFillColor(241, 245, 249);
      doc.rect(margin, cy - 6, contentW, 12, 'F');
      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.text(`Item #${i + 1} — ${entry.category}`, margin + 3, cy + 1.5);
      cy += 13;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      const details = [
        `Location: ${entry.location || 'Unspecified'}`,
        `Severity: ${entry.severity}`,
        `Timestamp: ${formatLocalDateTime(entry.createdAt)}`,
        `GPS: ${formatGpsText(entry.gps) || 'Not recorded'}`
      ];
      details.forEach((line) => {
        const wrapped = doc.splitTextToSize(line, contentW);
        doc.text(wrapped, margin, cy);
        cy += wrapped.length * 5 + 1;
      });

      cy += 2;
      doc.setFont('helvetica', 'bold');
      doc.text('Notes:', margin, cy);
      cy += 5;
      doc.setFont('helvetica', 'normal');
      const noteLines = doc.splitTextToSize(entry.notes || 'No notes recorded.', contentW);
      doc.text(noteLines, margin, cy);
      cy += noteLines.length * 5 + 6;

      if (entry.photoBlob) {
        const dataUrl = await blobToDataUrl(entry.photoBlob);
        const availH = pageH - cy - margin;
        const origW = entry.photoWidth || 1600;
        const origH = entry.photoHeight || 1200;
        const ratio = Math.min(contentW / origW, availH / origH);
        const drawW = Math.max(20, origW * ratio);
        const drawH = Math.max(20, origH * ratio);
        doc.addImage(dataUrl, 'JPEG', margin, cy, drawW, drawH);
      }
    }

    return doc;
  }

  async function handleExportPdf() {
    const entries = await getAllEntries();
    if (entries.length === 0) {
      toast('Log at least one damage item before exporting');
      return;
    }
    const entriesChrono = [...entries].reverse();
    exportPdfBtn.disabled = true;
    exportPdfBtn.textContent = 'Building PDF...';
    try {
      const doc = await buildClaimPdf(entriesChrono);
      const dateTag = formatIsoDateLocal(new Date().toISOString());
      doc.save(`cyclone-insurance-claim-${dateTag}.pdf`);
      toast('Insurance Claim PDF downloaded');
    } catch (err) {
      toast(err.message || 'Could not generate PDF');
    } finally {
      exportPdfBtn.disabled = false;
      exportPdfBtn.textContent = 'Download Insurance Claim PDF';
    }
  }

  async function handleExportZip() {
    const entries = await getAllEntries();
    if (entries.length === 0) {
      toast('Log at least one damage item before exporting');
      return;
    }
    if (!window.JSZip) {
      toast('Offline ZIP library not loaded');
      return;
    }

    const entriesChrono = [...entries].reverse();
    exportZipBtn.disabled = true;
    exportZipBtn.textContent = 'Bundling ZIP...';

    try {
      const zip = new window.JSZip();
      const doc = await buildClaimPdf(entriesChrono);
      zip.file('Cyclone_Insurance_Claim_Report.pdf', doc.output('arraybuffer'));

      const photosFolder = zip.folder('photos');
      const counters = {};
      const csvRows = [
        ['Index', 'Photo File', 'Date', 'Time', 'Category', 'Severity', 'Location', 'GPS', 'Notes']
          .map(csvEscape)
          .join(',')
      ];

      entriesChrono.forEach((entry, idx) => {
        const d = new Date(entry.createdAt);
        const dateStr = formatIsoDateLocal(entry.createdAt);
        const timeStr = Number.isNaN(d.getTime())
          ? ''
          : d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

        let photoPath = '';
        if (entry.photoBlob) {
          const filename = buildPhotoFilename(entry, counters);
          photoPath = `photos/${filename}`;
          photosFolder.file(filename, entry.photoBlob);
        }

        csvRows.push(
          [
            idx + 1,
            photoPath,
            dateStr,
            timeStr,
            entry.category,
            entry.severity,
            entry.location || '',
            formatGpsText(entry.gps),
            entry.notes || ''
          ]
            .map(csvEscape)
            .join(',')
        );
      });

      zip.file('damage_log.csv', `\uFEFF${csvRows.join('\r\n')}`);

      const zipBlob = await zip.generateAsync({ type: 'blob' });
      const dateTag = formatIsoDateLocal(new Date().toISOString());
      triggerBlobDownload(zipBlob, `cyclone-evidence-bundle-${dateTag}.zip`);
      toast('Full Evidence ZIP downloaded');
    } catch (err) {
      toast(err.message || 'Could not generate ZIP');
    } finally {
      exportZipBtn.disabled = false;
      exportZipBtn.textContent = 'Download Full Evidence ZIP';
    }
  }

  // Event Listeners
  safetyResetBtn.addEventListener('click', () => {
    if (!confirm('Reset the Post-Cyclone Safety checklist?')) return;
    meta.safetyChecklist.forEach((item) => {
      item.done = false;
    });
    saveMeta();
    renderSafetyChecklist();
    toast('Safety checklist reset');
  });

  openDamageFormBtn.addEventListener('click', () => {
    const opening = damageForm.hidden;
    if (opening) {
      damageForm.hidden = false;
      openDamageFormBtn.textContent = 'Close Form';
      acquireGps();
    } else {
      resetDamageForm();
    }
  });

  cancelDamageBtn.addEventListener('click', resetDamageForm);

  cameraInput.addEventListener('change', () => handlePhotoSelected(cameraInput.files[0]));
  galleryInput.addEventListener('change', () => handlePhotoSelected(galleryInput.files[0]));
  photoClearBtn.addEventListener('click', clearPendingPhoto);
  gpsRefreshBtn.addEventListener('click', acquireGps);

  damageForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const location = locationInput.value.trim();
    if (!location) {
      locationInput.focus();
      return;
    }

    saveDamageBtn.disabled = true;
    saveDamageBtn.textContent = 'Saving...';

    try {
      const entry = {
        id: `dmg_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
        createdAt: new Date().toISOString(),
        category: categorySelect.value,
        severity: severitySelect.value,
        location,
        notes: notesInput.value.trim(),
        gps: pendingGps ? { ...pendingGps } : null,
        photoBlob: pendingPhoto ? pendingPhoto.blob : null,
        photoWidth: pendingPhoto ? pendingPhoto.width : 0,
        photoHeight: pendingPhoto ? pendingPhoto.height : 0,
        photoSize: pendingPhoto ? pendingPhoto.size : 0
      };

      await putEntry(entry);
      resetDamageForm();
      await renderGallery();
      toast('Damage item saved to IndexedDB');
    } catch {
      toast('Failed to save item to IndexedDB');
    } finally {
      saveDamageBtn.disabled = false;
      saveDamageBtn.textContent = 'Save Entry Offline';
    }
  });

  claimAddressInput.value = meta.claimMeta.address || '';
  claimPolicyInput.value = meta.claimMeta.policyNumber || '';

  claimAddressInput.addEventListener('input', () => {
    meta.claimMeta.address = claimAddressInput.value;
    saveMeta();
  });

  claimPolicyInput.addEventListener('input', () => {
    meta.claimMeta.policyNumber = claimPolicyInput.value;
    saveMeta();
  });

  exportPdfBtn.addEventListener('click', handleExportPdf);
  exportZipBtn.addEventListener('click', handleExportZip);

  clearRecoveryBtn.addEventListener('click', async () => {
    if (!confirm('Permanently delete ALL logged damage photos, notes, and safety check-offs? This cannot be undone.')) {
      return;
    }
    try {
      await clearAllEntries();
      meta = cloneDefaultMeta();
      saveMeta();
      claimAddressInput.value = '';
      claimPolicyInput.value = '';
      renderSafetyChecklist();
      await renderGallery();
      toast('All recovery data cleared');
    } catch {
      toast('Could not clear recovery storage');
    }
  });

  // Initial Render
  renderSafetyChecklist();
  renderGallery();
})();
