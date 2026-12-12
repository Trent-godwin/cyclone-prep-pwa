(() => {
  'use strict';

  const STORAGE_KEY = 'cyclone_ready_state_v1';

  const DEFAULT_DATA = {
    activeTab: 'prep',
    activeChecklist: 'watch',
    logFilter: 'All',
    checklists: {
      watch: {
        title: 'Watch (48h)',
        items: [
          { id: 'w1', text: 'Trim loose branches and clear roof gutters / downpipes', done: false },
          { id: 'w2', text: 'Secure or bring inside outdoor furniture, bins, and tools', done: false },
          { id: 'w3', text: 'Fill vehicles with fuel and check spare tyre', done: false },
          { id: 'w4', text: 'Test generator and store extra stabilized fuel safely', done: false },
          { id: 'w5', text: 'Charge power banks, torches, and backup batteries', done: false },
          { id: 'w6', text: 'Withdraw emergency cash and check first-aid kit', done: false },
          { id: 'w7', text: 'Confirm family meeting point and out-of-area contact', done: false }
        ]
      },
      warning: {
        title: 'Warning (24h)',
        items: [
          { id: 'r1', text: 'Board up or tape/protect vulnerable glass windows and doors', done: false },
          { id: 'r2', text: 'Store 10L drinking water per person for 3+ days', done: false },
          { id: 'r3', text: 'Fill bathtub / spare containers with non-potable flushing water', done: false },
          { id: 'r4', text: 'Set fridge & freezer to coldest setting; freeze water bottles', done: false },
          { id: 'r5', text: 'Park vehicles under solid cover away from large trees', done: false },
          { id: 'r6', text: 'Bring pets indoors with carriers, food, and water', done: false },
          { id: 'r7', text: 'Unplug non-essential electronics and prepare shelter room', done: false }
        ]
      },
      grabbag: {
        title: 'Grab Bag',
        items: [
          { id: 'g1', text: 'IDs, insurance papers, cash, and house keys (waterproof pouch)', done: false },
          { id: 'g2', text: 'Prescription medications (7-day supply) & basic first-aid kit', done: false },
          { id: 'g3', text: 'Bottled water and ready-to-eat non-perishable food', done: false },
          { id: 'g4', text: 'Battery or hand-crank AM/FM radio + spare batteries', done: false },
          { id: 'g5', text: 'Headlamp / torch, phone cables, and charged power bank', done: false },
          { id: 'g6', text: 'Sturdy closed shoes, raincoat, warm layer, and spare clothes', done: false },
          { id: 'g7', text: 'Whistle, multi-tool, N95 masks, and hand sanitizer', done: false }
        ]
      }
    },
    quickDial: [
      { id: 'd1', label: 'Life-Threatening Emergency', number: '000', priority: true },
      { id: 'd2', label: 'SES Storm / Flood Help', number: '132 500', priority: true },
      { id: 'd3', label: 'Police Non-Emergency', number: '131 444', priority: false },
      { id: 'd4', label: 'Power Outage Faults', number: '13 20 80', priority: false }
    ],
    radios: [
      { id: 'rad1', station: 'ABC Local Emergency Radio', freq: '105.7 FM / 657 AM' },
      { id: 'rad2', station: 'Local Community Alert', freq: 'Check local council FM' }
    ],
    supplyCalc: {
      adults: 2,
      children: 4,
      pets: 1,
      days: 5,
      snackBuffer: 10,
      genEnabled: true,
      genWatts: 2800,
      genHours: 7,
      checked: {}
    },
    shelterPlan: {
      primary: '',
      backup: '',
      notes: ''
    },
    customLinks: [],
    logs: []
  };

  const LOCAL_SHELTERS = [
    // Palmerston & Rural — Public Emergency Shelters
    {
      id: 'sh_palm_driver',
      region: 'Palmerston & Rural',
      category: 'Public Shelter',
      name: 'Palmerston College (Driver Campus)',
      address: '10 Tilston Avenue, Driver (Palmerston)',
      suburb: 'Driver Palmerston',
      note: ''
    },
    {
      id: 'sh_palm_rosebery',
      region: 'Palmerston & Rural',
      category: 'Public Shelter',
      name: 'Palmerston College (Rosebery Campus)',
      address: '185 Forrest Parade, Rosebery (Palmerston)',
      suburb: 'Rosebery Palmerston',
      note: ''
    },
    {
      id: 'sh_taminmin',
      region: 'Palmerston & Rural',
      category: 'Public Shelter',
      name: 'Taminmin College',
      address: '70 Challoner Circuit, Humpty Doo (Rural)',
      suburb: 'Humpty Doo Rural',
      note: ''
    },
    {
      id: 'sh_girraween',
      region: 'Palmerston & Rural',
      category: 'Public Shelter',
      name: 'Girraween Primary School',
      address: '25 Carruth Road, Girraween (Rural)',
      suburb: 'Girraween Rural',
      note: ''
    },
    {
      id: 'sh_berry_springs',
      region: 'Palmerston & Rural',
      category: 'Public Shelter',
      name: 'Berry Springs Primary School',
      address: '1150 Cox Peninsula Road, Berry Springs (Rural)',
      suburb: 'Berry Springs Rural',
      note: ''
    },
    // Palmerston & Rural — Undercover Car Park
    {
      id: 'cp_palm_centre',
      region: 'Palmerston & Rural',
      category: 'Car Park',
      name: 'Palmerston Shopping Centre Car Park',
      address: 'Temple Terrace, Palmerston',
      suburb: 'Palmerston',
      note: 'Not staffed, no amenities, vehicles/pets cannot be left unattended.'
    },
    // Darwin Suburbs — Public Emergency Shelters
    {
      id: 'sh_casuarina_sc',
      region: 'Darwin Suburbs',
      category: 'Public Shelter',
      name: 'Casuarina Senior College',
      address: '61 Parer Drive, Moil (Darwin)',
      suburb: 'Moil Casuarina Darwin',
      note: ''
    },
    {
      id: 'sh_dripstone',
      region: 'Darwin Suburbs',
      category: 'Public Shelter',
      name: 'Dripstone Middle School',
      address: '10 Delamere Street, Tiwi (Darwin)',
      suburb: 'Tiwi Dripstone Darwin',
      note: ''
    },
    {
      id: 'sh_nightcliff',
      region: 'Darwin Suburbs',
      category: 'Public Shelter',
      name: 'Nightcliff Middle School',
      address: '90 Aralia Street, Nightcliff (Darwin)',
      suburb: 'Nightcliff Darwin',
      note: ''
    },
    {
      id: 'sh_marrara_stadium',
      region: 'Darwin Suburbs',
      category: 'Public Shelter',
      name: 'Marrara Indoor Sports Stadium',
      address: '10 Abala Road, Marrara (Darwin)',
      suburb: 'Marrara Darwin',
      note: ''
    },
    {
      id: 'sh_sikh_centre',
      region: 'Darwin Suburbs',
      category: 'Community Shelter',
      name: 'Sikh Community Centre',
      address: '8 Earhart Court, Marrara',
      suburb: 'Marrara Darwin',
      note: 'Community Shelter: vegetarian only; no smoking/alcohol.'
    },
    // Darwin Suburbs — Undercover Car Park
    {
      id: 'cp_casuarina_sq',
      region: 'Darwin Suburbs',
      category: 'Car Park',
      name: 'Casuarina Square Car Park',
      address: '247 Trower Road, Casuarina',
      suburb: 'Casuarina Darwin',
      note: 'Not staffed, no amenities, vehicles/pets cannot be left unattended.'
    },
    // Darwin City — Public Emergency Shelter
    {
      id: 'sh_state_square',
      region: 'Darwin City',
      category: 'Public Shelter',
      name: 'Supreme Court Building & State Square Underground Car Park',
      address: 'State Square / Smith Street, Darwin City',
      suburb: 'Darwin City CBD',
      note: ''
    },
    // Darwin City — Undercover Car Park
    {
      id: 'cp_doubletree',
      region: 'Darwin City',
      category: 'Car Park',
      name: 'DoubleTree by Hilton Car Park',
      address: '116 Esplanade, Darwin City',
      suburb: 'Darwin City Esplanade CBD',
      note: 'Not staffed, no amenities, vehicles/pets cannot be left unattended.'
    }
  ];

  const DIRECTORY_REGIONS = ['Palmerston & Rural', 'Darwin Suburbs', 'Darwin City'];

  let state = loadState();
  let editingNumbers = false;
  let editingRadios = false;
  let directorySearch = '';
  let directoryRegion = 'All';
  let flashlightMode = null;
  let rearTorchStream = null;
  let rearTorchTrack = null;
  let rearTorchOn = false;
  let rearTorchStarting = false;
  let wakeLock = null;
  let toastTimer = null;

  // DOM References
  const statusBadge = document.getElementById('status-badge');
  const statusText = document.getElementById('status-text');

  const navButtons = document.querySelectorAll('.nav-btn');
  const tabPanels = document.querySelectorAll('.tab-panel');

  const overallProgressLabel = document.getElementById('overall-progress-label');
  const overallProgressFill = document.getElementById('overall-progress-fill');
  const overallProgressWrap = document.getElementById('overall-progress-bar-wrap');
  const resetChecklistsBtn = document.getElementById('reset-checklists-btn');
  const segmentButtons = document.querySelectorAll('.segment-btn');
  const checklistHeading = document.getElementById('checklist-heading');
  const checklistSubProgress = document.getElementById('checklist-sub-progress');
  const listProgressFill = document.getElementById('list-progress-fill');
  const resetActiveListBtn = document.getElementById('reset-active-list-btn');
  const checklistItemsEl = document.getElementById('checklist-items');
  const addChecklistForm = document.getElementById('add-checklist-form');
  const newChecklistItemInput = document.getElementById('new-checklist-item');

  const flashlightRedBtn = document.getElementById('flashlight-red-btn');
  const flashlightWhiteBtn = document.getElementById('flashlight-white-btn');
  const flashlightRearBtn = document.getElementById('flashlight-rear-btn');
  const flashlightOverlay = document.getElementById('flashlight-overlay');
  const flashlightModeLabel = document.getElementById('flashlight-mode-label');

  const quickDialList = document.getElementById('quick-dial-list');
  const toggleEditNumbersBtn = document.getElementById('toggle-edit-numbers-btn');
  const addNumberForm = document.getElementById('add-number-form');
  const dialLabelInput = document.getElementById('dial-label-input');
  const dialNumberInput = document.getElementById('dial-number-input');
  const cancelNumberBtn = document.getElementById('cancel-number-btn');

  const radioList = document.getElementById('radio-list');
  const toggleEditRadioBtn = document.getElementById('toggle-edit-radio-btn');
  const addRadioForm = document.getElementById('add-radio-form');
  const radioStationInput = document.getElementById('radio-station-input');
  const radioFreqInput = document.getElementById('radio-freq-input');
  const cancelRadioBtn = document.getElementById('cancel-radio-btn');

  const quickStampButtons = document.querySelectorAll('.btn-stamp');
  const logForm = document.getElementById('log-form');
  const logCategorySelect = document.getElementById('log-category');
  const logTextInput = document.getElementById('log-text');
  const logCountLabel = document.getElementById('log-count-label');
  const logList = document.getElementById('log-list');
  const filterButtons = document.querySelectorAll('.pill-btn');
  const exportLogBtn = document.getElementById('export-log-btn');
  const clearLogBtn = document.getElementById('clear-log-btn');
  const toastEl = document.getElementById('toast');

  const calcAdultsInput = document.getElementById('calc-adults');
  const calcChildrenInput = document.getElementById('calc-children');
  const calcPetsInput = document.getElementById('calc-pets');
  const calcSnacksInput = document.getElementById('calc-snacks');
  const calcDaysInput = document.getElementById('calc-days');
  const calcDayButtons = document.querySelectorAll('.calc-day-btn');
  const calcGenEnabledInput = document.getElementById('calc-gen-enabled');
  const calcGenFields = document.getElementById('calc-gen-fields');
  const calcGenWattsInput = document.getElementById('calc-gen-watts');
  const calcGenHoursInput = document.getElementById('calc-gen-hours');
  const calcGenPresetButtons = document.querySelectorAll('.calc-gen-preset');
  const calcResetBtn = document.getElementById('calc-reset-btn');
  const calcSummarySubtitle = document.getElementById('calc-summary-subtitle');
  const calcTargetsList = document.getElementById('calc-targets-list');
  const pushTargetsBtn = document.getElementById('push-targets-btn');

  const shelterPrimaryInput = document.getElementById('shelter-primary-input');
  const shelterBackupInput = document.getElementById('shelter-backup-input');
  const shelterNotesInput = document.getElementById('shelter-notes-input');
  const directorySearchInput = document.getElementById('directory-search-input');
  const directoryRegionButtons = document.querySelectorAll('.directory-region-btn');
  const directoryCountLabel = document.getElementById('directory-count-label');
  const directoryListEl = document.getElementById('directory-list');

  const trackerConnBanner = document.getElementById('tracker-conn-banner');
  const trackerConnText = document.getElementById('tracker-conn-text');
  const toggleCustomLinkBtn = document.getElementById('toggle-custom-link-btn');
  const customLinkForm = document.getElementById('custom-link-form');
  const customLinkTitleInput = document.getElementById('custom-link-title');
  const customLinkUrlInput = document.getElementById('custom-link-url');
  const customLinkNoteInput = document.getElementById('custom-link-note');
  const cancelCustomLinkBtn = document.getElementById('cancel-custom-link-btn');
  const customLinksSection = document.getElementById('custom-links-section');
  const customLinksListEl = document.getElementById('custom-links-list');

  function cloneDefaults() {
    return JSON.parse(JSON.stringify(DEFAULT_DATA));
  }

  function loadState() {
    const fallback = cloneDefaults();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return {
        ...fallback,
        ...parsed,
        checklists: {
          watch: parsed.checklists?.watch?.items ? parsed.checklists.watch : fallback.checklists.watch,
          warning: parsed.checklists?.warning?.items ? parsed.checklists.warning : fallback.checklists.warning,
          grabbag: parsed.checklists?.grabbag?.items ? parsed.checklists.grabbag : fallback.checklists.grabbag
        },
        quickDial: Array.isArray(parsed.quickDial) ? parsed.quickDial : fallback.quickDial,
        radios: Array.isArray(parsed.radios) ? parsed.radios : fallback.radios,
        supplyCalc: {
          ...fallback.supplyCalc,
          ...(parsed.supplyCalc || {}),
          checked: { ...(parsed.supplyCalc?.checked || {}) }
        },
        shelterPlan: {
          ...fallback.shelterPlan,
          ...(parsed.shelterPlan || {})
        },
        customLinks: Array.isArray(parsed.customLinks) ? parsed.customLinks : [],
        logs: Array.isArray(parsed.logs) ? parsed.logs : []
      };
    } catch {
      return fallback;
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      showToast('Storage full — could not save changes');
    }
  }

  function uid(prefix) {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  }

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2200);
  }

  window.CycloneApp = { showToast };

  // Online / Offline Status
  function updateConnectionStatus() {
    const online = navigator.onLine;
    statusBadge.classList.toggle('online', online);
    statusBadge.classList.toggle('offline', !online);
    statusText.textContent = online ? 'Offline Ready' : 'Offline Mode';

    trackerConnBanner.classList.toggle('online', online);
    trackerConnBanner.classList.toggle('offline', !online);
    trackerConnText.textContent = online
      ? 'Online — Live Links Active'
      : 'Offline — Use Radio 105.7 FM & Offline Wind Guide Below';
  }

  // Live Trackers: Custom User Links
  function normalizeTrackerUrl(raw) {
    const trimmed = raw.trim();
    if (!trimmed) return null;
    if (/^(javascript|data|vbscript):/i.test(trimmed)) return null;
    const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    try {
      const parsed = new URL(withProtocol);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
      return parsed.href;
    } catch {
      return null;
    }
  }

  function renderCustomLinks() {
    customLinksListEl.innerHTML = '';
    if (state.customLinks.length === 0) {
      customLinksSection.hidden = true;
      return;
    }
    customLinksSection.hidden = false;

    state.customLinks.forEach((link) => {
      const anchor = document.createElement('a');
      anchor.className = 'tracker-link-card custom';
      anchor.href = link.url;
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';

      const top = document.createElement('div');
      top.className = 'tracker-link-top';

      const titleEl = document.createElement('span');
      titleEl.className = 'tracker-link-title';
      titleEl.textContent = link.title;

      const extEl = document.createElement('span');
      extEl.className = 'tracker-ext';
      extEl.setAttribute('aria-hidden', 'true');
      extEl.textContent = '\u2197';

      top.append(titleEl, extEl);
      anchor.appendChild(top);

      const descEl = document.createElement('span');
      descEl.className = 'tracker-link-desc';
      descEl.textContent = link.note ? `${link.note} (${link.url})` : link.url;
      anchor.appendChild(descEl);

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'card-remove-btn';
      delBtn.setAttribute('aria-label', `Delete ${link.title}`);
      delBtn.textContent = '\u00D7';
      delBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        state.customLinks = state.customLinks.filter((item) => item.id !== link.id);
        saveState();
        renderCustomLinks();
        showToast('Custom link removed');
      });

      anchor.appendChild(delBtn);
      customLinksListEl.appendChild(anchor);
    });
  }

  // Tabs
  function setActiveTab(tabId) {
    if (!['prep', 'calc', 'storm', 'log', 'recovery'].includes(tabId)) tabId = 'prep';
    state.activeTab = tabId;
    saveState();

    navButtons.forEach((btn) => {
      const active = btn.dataset.tab === tabId;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-current', active ? 'page' : 'false');
    });

    tabPanels.forEach((panel) => {
      const active = panel.id === `tab-${tabId}`;
      panel.classList.toggle('active', active);
      panel.hidden = !active;
    });

    // Never leave the rear camera LED running outside Storm Mode
    if (tabId !== 'storm' && rearTorchOn) {
      stopRearTorch();
    }
  }

  // Prep Checklists
  function setActiveChecklist(key) {
    if (!state.checklists[key]) key = 'watch';
    state.activeChecklist = key;
    saveState();
    renderChecklists();
  }

  function renderChecklists() {
    const allLists = Object.values(state.checklists);
    const totalAll = allLists.reduce((acc, list) => acc + list.items.length, 0);
    const doneAll = allLists.reduce(
      (acc, list) => acc + list.items.filter((item) => item.done).length,
      0
    );
    const overallPct = totalAll ? Math.round((doneAll / totalAll) * 100) : 0;

    overallProgressLabel.textContent = `${doneAll} of ${totalAll} completed (${overallPct}%)`;
    overallProgressFill.style.width = `${overallPct}%`;
    overallProgressWrap.setAttribute('aria-valuenow', String(overallPct));

    segmentButtons.forEach((btn) => {
      const active = btn.dataset.checklist === state.activeChecklist;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    const activeList = state.checklists[state.activeChecklist];
    const doneCount = activeList.items.filter((i) => i.done).length;
    const totalCount = activeList.items.length;
    const listPct = totalCount ? Math.round((doneCount / totalCount) * 100) : 0;

    checklistHeading.textContent = activeList.title;
    checklistSubProgress.textContent = `${doneCount} / ${totalCount} done`;
    listProgressFill.style.width = `${listPct}%`;

    checklistItemsEl.innerHTML = '';

    if (activeList.items.length === 0) {
      const empty = document.createElement('li');
      empty.className = 'empty-state';
      empty.textContent = 'No items in this checklist. Add one below.';
      checklistItemsEl.appendChild(empty);
      return;
    }

    activeList.items.forEach((item) => {
      const li = document.createElement('li');
      li.className = `checklist-item${item.done ? ' checked' : ''}`;

      const label = document.createElement('label');
      label.className = 'checklist-label';

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.className = 'checklist-checkbox';
      checkbox.checked = Boolean(item.done);
      checkbox.addEventListener('change', () => {
        item.done = checkbox.checked;
        saveState();
        renderChecklists();
      });

      const span = document.createElement('span');
      span.className = 'checklist-text';
      span.textContent = item.text;

      label.append(checkbox, span);

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'icon-delete-btn';
      delBtn.title = 'Remove item';
      delBtn.setAttribute('aria-label', `Remove ${item.text}`);
      delBtn.textContent = '\u00D7';
      delBtn.addEventListener('click', () => {
        activeList.items = activeList.items.filter((i) => i.id !== item.id);
        saveState();
        renderChecklists();
      });

      li.append(label, delBtn);
      checklistItemsEl.appendChild(li);
    });
  }

  // Supply Calc
  function clampNumber(val, min, max, fallback) {
    const num = Number(val);
    if (!Number.isFinite(num)) return fallback;
    return Math.min(max, Math.max(min, num));
  }

  function computeSupplyTargets() {
    const sc = state.supplyCalc;
    const adults = Math.round(clampNumber(sc.adults, 0, 50, 2));
    const children = Math.round(clampNumber(sc.children, 0, 50, 4));
    const pets = Math.round(clampNumber(sc.pets, 0, 30, 1));
    const days = Math.round(clampNumber(sc.days, 1, 30, 5));
    const snackBuffer = Math.round(clampNumber(sc.snackBuffer, 0, 200, 10));
    const genEnabled = Boolean(sc.genEnabled);
    const genWatts = Math.round(clampNumber(sc.genWatts, 500, 15000, 2800));
    const genHours = clampNumber(sc.genHours, 1, 24, 7);

    const people = adults + children;
    const drinkingWater = (3 * people + 2 * pets) * days;
    const hygieneWater = 7 * people * days;
    const totalWater = drinkingWater + hygieneWater;

    const totalMeals = 3 * people * days;
    const petFoodDays = pets > 0 ? days : 0;

    // 2000W -> 0.80 L/hr, 3500W -> 1.20 L/hr at half load
    const burnRate = Math.min(3.0, Math.max(0.5, +(0.8 + ((genWatts - 2000) / 1500) * 0.4).toFixed(2)));
    const baseFuel = genEnabled ? +(burnRate * genHours * days).toFixed(1) : 0;
    const fuelWithReserve = genEnabled ? Math.ceil(baseFuel * 1.2) : 0;
    const jerrycans = genEnabled ? Math.ceil(fuelWithReserve / 20) : 0;

    const spareBatteries = Math.max(4, people * 2 + days);
    const powerBanks = Math.max(2, adults + Math.ceil(children / 2));
    const gasCylinders = Math.max(2, Math.ceil((Math.max(1, people) * days) / 10));

    return {
      adults,
      children,
      pets,
      people,
      days,
      snackBuffer,
      genEnabled,
      genWatts,
      genHours,
      drinkingWater,
      hygieneWater,
      totalWater,
      totalMeals,
      petFoodDays,
      burnRate,
      baseFuel,
      fuelWithReserve,
      jerrycans,
      spareBatteries,
      powerBanks,
      gasCylinders
    };
  }

  function updatePresetButtonStates() {
    const sc = state.supplyCalc;
    calcDayButtons.forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.days) === Number(sc.days));
    });
    calcGenPresetButtons.forEach((btn) => {
      const match = Number(btn.dataset.watts) === Number(sc.genWatts) &&
        Number(btn.dataset.hours) === Number(sc.genHours);
      btn.classList.toggle('active', match);
    });
  }

  function syncSupplyCalcInputs() {
    const sc = state.supplyCalc;
    calcAdultsInput.value = sc.adults;
    calcChildrenInput.value = sc.children;
    calcPetsInput.value = sc.pets;
    calcSnacksInput.value = sc.snackBuffer;
    calcDaysInput.value = sc.days;
    calcGenEnabledInput.checked = Boolean(sc.genEnabled);
    calcGenFields.hidden = !sc.genEnabled;
    calcGenWattsInput.value = sc.genWatts;
    calcGenHoursInput.value = sc.genHours;
    updatePresetButtonStates();
  }

  function renderSupplyCalc() {
    const t = computeSupplyTargets();
    calcSummarySubtitle.textContent =
      `For ${t.people} ${t.people === 1 ? 'person' : 'people'}` +
      `${t.pets > 0 ? ` & ${t.pets} ${t.pets === 1 ? 'pet' : 'pets'}` : ''} over ${t.days} days`;

    const groups = [
      {
        title: 'Drinking & Hygiene Water',
        total: `${t.totalWater} L total`,
        rows: [
          {
            key: 'water_drinking',
            main: `Drinking & cooking water: ${t.drinkingWater} L`,
            sub: `3 L/person/day (${3 * t.people * t.days} L) + 2 L/pet/day (${2 * t.pets * t.days} L)`
          },
          {
            key: 'water_hygiene',
            main: `Washing & flushing water: ${t.hygieneWater} L`,
            sub: `7 L/person/day across ${t.days} days (store in tubs/drums)`
          }
        ]
      },
      {
        title: 'Non-Perishable Food',
        total: `${t.totalMeals} meals`,
        rows: [
          {
            key: 'food_meals',
            main: `Human meals: ${t.totalMeals} ready-to-eat meals`,
            sub: `3 meals/person/day for ${t.people} ${t.people === 1 ? 'person' : 'people'} × ${t.days} days`
          },
          {
            key: 'food_pet_snacks',
            main: t.pets > 0
              ? `Pet food: ${t.petFoodDays} days (${t.pets} ${t.pets === 1 ? 'pet' : 'pets'}) + ${t.snackBuffer} snack packs`
              : `Baby / kids snack buffer: ${t.snackBuffer} extra packs`,
            sub: `Manual snack buffer: ${t.snackBuffer} servings for children/emergencies`
          }
        ]
      },
      {
        title: 'Generator Fuel (Unleaded)',
        total: t.genEnabled ? `${t.fuelWithReserve} L` : 'Off',
        rows: t.genEnabled
          ? [
              {
                key: 'gen_fuel',
                main: `${t.fuelWithReserve} L unleaded (~${t.jerrycans} × 20 L jerrycan${t.jerrycans === 1 ? '' : 's'})`,
                sub: `${t.genWatts}W (~${t.burnRate} L/hr half-load) × ${t.genHours}h/day × ${t.days}d = ${t.baseFuel} L + 20% reserve`
              }
            ]
          : [
              {
                key: 'gen_fuel_off',
                main: 'Generator calculation disabled',
                sub: 'Toggle on Generator Fuel Estimate above if using a generator'
              }
            ]
      },
      {
        title: 'Power & Lighting',
        total: `${t.powerBanks} banks • ${t.gasCylinders} gas`,
        rows: [
          {
            key: 'power_batteries',
            main: `Spare batteries: ${t.spareBatteries} cells (AA/AAA/D)`,
            sub: 'For torches, headlamps, and battery AM/FM radio'
          },
          {
            key: 'power_banks',
            main: `Charged power banks: ${t.powerBanks} units (10,000+ mAh)`,
            sub: 'Keep phones and medical/emergency gear charged'
          },
          {
            key: 'power_gas',
            main: `Camp stove gas cylinders: ${t.gasCylinders} canisters`,
            sub: 'For boiling water and heating non-perishable meals outdoors'
          }
        ]
      }
    ];

    calcTargetsList.innerHTML = '';
    groups.forEach((group) => {
      const card = document.createElement('div');
      card.className = 'target-group';

      const header = document.createElement('div');
      header.className = 'target-group-header';

      const title = document.createElement('h3');
      title.className = 'target-group-title';
      title.textContent = group.title;

      const total = document.createElement('span');
      total.className = 'target-group-total';
      total.textContent = group.total;

      header.append(title, total);

      const rowsWrap = document.createElement('div');
      rowsWrap.className = 'target-rows';

      group.rows.forEach((row) => {
        const checked = Boolean(state.supplyCalc.checked[row.key]);
        const label = document.createElement('label');
        label.className = `target-row${checked ? ' checked' : ''}`;

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'checklist-checkbox';
        checkbox.checked = checked;
        checkbox.addEventListener('change', () => {
          state.supplyCalc.checked[row.key] = checkbox.checked;
          saveState();
          renderSupplyCalc();
        });

        const body = document.createElement('div');
        body.className = 'target-row-body';

        const main = document.createElement('span');
        main.className = 'target-row-main';
        main.textContent = row.main;

        const sub = document.createElement('span');
        sub.className = 'target-row-sub';
        sub.textContent = row.sub;

        body.append(main, sub);
        label.append(checkbox, body);
        rowsWrap.appendChild(label);
      });

      card.append(header, rowsWrap);
      calcTargetsList.appendChild(card);
    });
  }

  function updateSupplyCalcField(field, value, syncInputValues = false) {
    state.supplyCalc[field] = value;
    saveState();
    if (syncInputValues) {
      syncSupplyCalcInputs();
    } else {
      calcGenFields.hidden = !state.supplyCalc.genEnabled;
      updatePresetButtonStates();
    }
    renderSupplyCalc();
  }

  function pushTargetsToWatchChecklist() {
    const t = computeSupplyTargets();
    const watchItems = state.checklists.watch.items;

    const upsertTargetItem = (id, text) => {
      const existing = watchItems.find((item) => item.id === id);
      if (existing) {
        if (existing.text !== text) {
          existing.text = text;
          existing.done = false;
        }
      } else {
        watchItems.unshift({ id, text, done: false });
      }
    };

    upsertTargetItem(
      'sc_water_drinking',
      `Store ${t.drinkingWater}L drinking water (${t.days}d for ${t.people} people${t.pets > 0 ? ` + ${t.pets} pet${t.pets === 1 ? '' : 's'}` : ''})`
    );
    upsertTargetItem(
      'sc_water_hygiene',
      `Fill ${t.hygieneWater}L washing & flushing water containers (${t.days}d)`
    );

    if (t.genEnabled) {
      upsertTargetItem(
        'sc_fuel',
        `Store ${t.fuelWithReserve}L unleaded generator fuel (+20% reserve for ${t.genWatts}W, ${t.genHours}h/d × ${t.days}d)`
      );
    } else {
      state.checklists.watch.items = state.checklists.watch.items.filter(
        (item) => item.id !== 'sc_fuel'
      );
    }

    saveState();
    renderChecklists();
    showToast('Water & fuel targets pushed to 48h Watch');
  }

  // Storm Mode: Flashlight
  async function requestWakeLock() {
    try {
      if ('wakeLock' in navigator && !wakeLock) {
        wakeLock = await navigator.wakeLock.request('screen');
        wakeLock.addEventListener('release', () => {
          wakeLock = null;
        });
      }
    } catch {
      // Ignore if wake lock is blocked or unsupported
    }
  }

  function releaseWakeLock() {
    if (wakeLock) {
      wakeLock.release().catch(() => {});
      wakeLock = null;
    }
  }

  function openFlashlight(mode) {
    flashlightMode = mode;
    flashlightOverlay.classList.remove('mode-red', 'mode-white');
    flashlightOverlay.classList.add(mode === 'red' ? 'mode-red' : 'mode-white');
    flashlightModeLabel.textContent = mode === 'red' ? 'RED NIGHT LIGHT' : 'WHITE MAX LIGHT';
    flashlightOverlay.hidden = false;
    requestWakeLock();
  }

  function closeFlashlight() {
    flashlightMode = null;
    flashlightOverlay.hidden = true;
    if (!rearTorchOn) releaseWakeLock();
  }

  // Rear camera LED torch (Android Chrome only)
  function setRearTorchButtonState(on) {
    flashlightRearBtn.classList.toggle('active', on);
    flashlightRearBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    flashlightRearBtn.textContent = on ? 'Rear Flashlight* (ON)' : 'Rear Flashlight*';
  }

  function stopRearTorch() {
    if (rearTorchTrack) {
      rearTorchTrack.applyConstraints({ advanced: [{ torch: false }] }).catch(() => {});
      rearTorchTrack.stop();
      rearTorchTrack = null;
    }
    if (rearTorchStream) {
      rearTorchStream.getTracks().forEach((track) => track.stop());
      rearTorchStream = null;
    }
    rearTorchOn = false;
    setRearTorchButtonState(false);
    if (!flashlightMode) releaseWakeLock();
  }

  async function toggleRearTorch() {
    if (rearTorchOn) {
      stopRearTorch();
      return;
    }
    if (rearTorchStarting) return;

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showToast("Rear LED torch isn't supported on this browser — use White Light instead");
      return;
    }

    rearTorchStarting = true;
    let stream = null;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });
      const track = stream.getVideoTracks()[0];
      const capabilities = track && track.getCapabilities ? track.getCapabilities() : {};
      if (!track || !capabilities.torch) {
        stream.getTracks().forEach((t) => t.stop());
        showToast("Rear LED torch isn't supported on this browser — use White Light instead");
        return;
      }

      await track.applyConstraints({ advanced: [{ torch: true }] });

      rearTorchStream = stream;
      rearTorchTrack = track;
      rearTorchOn = true;
      track.addEventListener('ended', () => {
        if (rearTorchTrack === track) stopRearTorch();
      });
      setRearTorchButtonState(true);
      requestWakeLock();
    } catch {
      // Permission denied or torch unavailable — clean up and fall back gracefully
      if (stream) stream.getTracks().forEach((t) => t.stop());
      rearTorchStream = null;
      rearTorchTrack = null;
      rearTorchOn = false;
      setRearTorchButtonState(false);
      showToast("Rear LED torch isn't supported on this browser — use White Light instead");
    } finally {
      rearTorchStarting = false;
    }
  }

  // Storm Mode: Quick Dial & Radio
  function sanitizeTel(number) {
    return number.replace(/[^0-9+*#]/g, '');
  }

  function renderQuickDial() {
    quickDialList.innerHTML = '';
    if (state.quickDial.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'empty-state';
      empty.textContent = 'No emergency numbers saved. Tap Add / Edit to add one.';
      quickDialList.appendChild(empty);
      return;
    }

    state.quickDial.forEach((entry) => {
      const wrapper = document.createElement('a');
      wrapper.className = `dial-card${entry.priority ? ' priority' : ''}`;
      wrapper.href = `tel:${sanitizeTel(entry.number)}`;

      const labelEl = document.createElement('span');
      labelEl.className = 'dial-label';
      labelEl.textContent = entry.label;

      const numEl = document.createElement('span');
      numEl.className = 'dial-number';
      numEl.textContent = entry.number;

      wrapper.append(labelEl, numEl);

      if (editingNumbers) {
        wrapper.addEventListener('click', (e) => e.preventDefault());
        const removeBtn = document.createElement('button');
        removeBtn.type = 'button';
        removeBtn.className = 'card-remove-btn';
        removeBtn.setAttribute('aria-label', `Delete ${entry.label}`);
        removeBtn.textContent = '\u00D7';
        removeBtn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          state.quickDial = state.quickDial.filter((d) => d.id !== entry.id);
          saveState();
          renderQuickDial();
        });
        wrapper.appendChild(removeBtn);
      }

      quickDialList.appendChild(wrapper);
    });
  }

  function renderRadios() {
    radioList.innerHTML = '';
    if (state.radios.length === 0) {
      const empty = document.createElement('li');
      empty.className = 'empty-state';
      empty.textContent = 'No radio stations saved. Add your local AM/FM station.';
      radioList.appendChild(empty);
      return;
    }

    state.radios.forEach((station) => {
      const li = document.createElement('li');
      li.className = 'radio-item';

      const nameEl = document.createElement('span');
      nameEl.className = 'radio-station';
      nameEl.textContent = station.station;

      const freqEl = document.createElement('span');
      freqEl.className = 'radio-freq';
      freqEl.textContent = station.freq;

      li.append(nameEl, freqEl);

      if (editingRadios) {
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'icon-delete-btn';
        delBtn.setAttribute('aria-label', `Remove ${station.station}`);
        delBtn.textContent = '\u00D7';
        delBtn.addEventListener('click', () => {
          state.radios = state.radios.filter((r) => r.id !== station.id);
          saveState();
          renderRadios();
        });
        li.appendChild(delBtn);
      }

      radioList.appendChild(li);
    });
  }

  // Storm Mode: Local Directory (Darwin, Palmerston & Rural)
  function syncShelterPlanInputs() {
    shelterPrimaryInput.value = state.shelterPlan.primary || '';
    shelterBackupInput.value = state.shelterPlan.backup || '';
    shelterNotesInput.value = state.shelterPlan.notes || '';
  }

  function setShelterChoice(slot, shelter) {
    const formatted = `${shelter.name} — ${shelter.address}`;
    state.shelterPlan[slot] = formatted;
    saveState();
    syncShelterPlanInputs();
    renderDirectory();
    showToast(`Saved ${slot} shelter`);
  }

  function renderDirectory() {
    directoryRegionButtons.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.region === directoryRegion);
    });

    const query = directorySearch.trim().toLowerCase();
    const matches = LOCAL_SHELTERS.filter((item) => {
      if (directoryRegion !== 'All' && item.region !== directoryRegion) return false;
      if (!query) return true;
      const haystack = `${item.name} ${item.address} ${item.suburb} ${item.region} ${item.category} ${item.note}`.toLowerCase();
      return haystack.includes(query);
    });

    directoryCountLabel.textContent = `${matches.length} of ${LOCAL_SHELTERS.length} locations shown`;
    directoryListEl.innerHTML = '';

    if (matches.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'empty-state';
      empty.textContent = 'No shelters match that suburb or region filter.';
      directoryListEl.appendChild(empty);
      return;
    }

    const regionsToShow = directoryRegion === 'All' ? DIRECTORY_REGIONS : [directoryRegion];

    regionsToShow.forEach((regionName) => {
      const regionItems = matches.filter((item) => item.region === regionName);
      if (regionItems.length === 0) return;

      const group = document.createElement('div');
      group.className = 'directory-region-group';

      const heading = document.createElement('h4');
      heading.className = 'directory-region-title';
      heading.textContent = regionName;
      group.appendChild(heading);

      const publicShelters = regionItems.filter((item) => item.category !== 'Car Park');
      const carParks = regionItems.filter((item) => item.category === 'Car Park');

      const appendItems = (items, subLabel) => {
        if (items.length === 0) return;
        const sub = document.createElement('p');
        sub.className = 'directory-subhead';
        sub.textContent = subLabel;
        group.appendChild(sub);

        items.forEach((item) => {
          const isCarPark = item.category === 'Car Park';
          const isCommunity = item.category === 'Community Shelter';

          const card = document.createElement('div');
          card.className = `shelter-card${isCarPark ? ' carpark' : ''}`;

          const top = document.createElement('div');
          top.className = 'shelter-top';

          const name = document.createElement('span');
          name.className = 'shelter-name';
          name.textContent = item.name;

          const badge = document.createElement('span');
          badge.className = `shelter-type-badge${isCarPark ? ' carpark' : isCommunity ? ' community' : ''}`;
          badge.textContent = item.category;

          top.append(name, badge);

          const addr = document.createElement('span');
          addr.className = 'shelter-address';
          addr.textContent = item.address;

          card.append(top, addr);

          if (item.note) {
            const note = document.createElement('span');
            note.className = 'shelter-note';
            note.textContent = item.note;
            card.appendChild(note);
          }

          const actions = document.createElement('div');
          actions.className = 'shelter-actions';

          const fullValue = `${item.name} — ${item.address}`;
          const isPrimary = state.shelterPlan.primary === fullValue;
          const isBackup = state.shelterPlan.backup === fullValue;

          const primaryBtn = document.createElement('button');
          primaryBtn.type = 'button';
          primaryBtn.className = `shelter-pick-btn${isPrimary ? ' active' : ''}`;
          primaryBtn.textContent = isPrimary ? 'Primary ✓' : 'Set Primary';
          primaryBtn.addEventListener('click', () => setShelterChoice('primary', item));

          const backupBtn = document.createElement('button');
          backupBtn.type = 'button';
          backupBtn.className = `shelter-pick-btn${isBackup ? ' active' : ''}`;
          backupBtn.textContent = isBackup ? 'Backup ✓' : 'Set Backup';
          backupBtn.addEventListener('click', () => setShelterChoice('backup', item));

          actions.append(primaryBtn, backupBtn);
          card.appendChild(actions);

          group.appendChild(card);
        });
      };

      appendItems(publicShelters, 'Public Emergency Shelters');
      appendItems(carParks, 'Undercover Car Park Shelters');

      directoryListEl.appendChild(group);
    });
  }

  // Log & Notes
  function formatTimestamp(isoString) {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return isoString;
    return date.toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function addLogEntry(category, text) {
    const clean = text.trim();
    if (!clean) return;
    state.logs.unshift({
      id: uid('log'),
      category,
      text: clean,
      timestamp: new Date().toISOString()
    });
    saveState();
    renderLogs();
    showToast(`Logged: ${category}`);
  }

  function renderLogs() {
    filterButtons.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.filter === state.logFilter);
    });

    const filtered = state.logFilter === 'All'
      ? state.logs
      : state.logs.filter((entry) => entry.category === state.logFilter);

    logCountLabel.textContent = `${filtered.length} ${filtered.length === 1 ? 'entry' : 'entries'}`;
    logList.innerHTML = '';

    if (filtered.length === 0) {
      const empty = document.createElement('li');
      empty.className = 'empty-state';
      empty.textContent = state.logs.length === 0
        ? 'No log entries yet. Use quick stamps or add a note above.'
        : 'No entries match this filter.';
      logList.appendChild(empty);
      return;
    }

    filtered.forEach((entry) => {
      const li = document.createElement('li');
      li.className = 'log-entry';

      const top = document.createElement('div');
      top.className = 'log-entry-top';

      const badge = document.createElement('span');
      badge.className = 'log-badge';
      badge.dataset.cat = entry.category;
      badge.textContent = entry.category;

      const time = document.createElement('span');
      time.className = 'log-time';
      time.textContent = formatTimestamp(entry.timestamp);

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'icon-delete-btn';
      delBtn.setAttribute('aria-label', 'Delete log entry');
      delBtn.textContent = '\u00D7';
      delBtn.addEventListener('click', () => {
        state.logs = state.logs.filter((item) => item.id !== entry.id);
        saveState();
        renderLogs();
      });

      top.append(badge, time, delBtn);

      const msg = document.createElement('p');
      msg.className = 'log-message';
      msg.textContent = entry.text;

      li.append(top, msg);
      logList.appendChild(li);
    });
  }

  // Event Listeners
  navButtons.forEach((btn) => {
    btn.addEventListener('click', () => setActiveTab(btn.dataset.tab));
  });

  segmentButtons.forEach((btn) => {
    btn.addEventListener('click', () => setActiveChecklist(btn.dataset.checklist));
  });

  addChecklistForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = newChecklistItemInput.value.trim();
    if (!text) return;
    state.checklists[state.activeChecklist].items.push({
      id: uid('chk'),
      text,
      done: false
    });
    newChecklistItemInput.value = '';
    saveState();
    renderChecklists();
  });

  resetActiveListBtn.addEventListener('click', () => {
    const active = state.checklists[state.activeChecklist];
    if (!confirm(`Uncheck all items in "${active.title}"?`)) return;
    active.items.forEach((item) => {
      item.done = false;
    });
    saveState();
    renderChecklists();
    showToast(`Reset ${active.title}`);
  });

  resetChecklistsBtn.addEventListener('click', () => {
    if (!confirm('Reset all three prep checklists back to unchecked?')) return;
    Object.values(state.checklists).forEach((list) => {
      list.items.forEach((item) => {
        item.done = false;
      });
    });
    saveState();
    renderChecklists();
    showToast('All checklists reset');
  });

  flashlightRedBtn.addEventListener('click', () => openFlashlight('red'));
  flashlightWhiteBtn.addEventListener('click', () => openFlashlight('white'));
  flashlightRearBtn.addEventListener('click', toggleRearTorch);

  flashlightOverlay.addEventListener('click', () => {
    closeFlashlight();
  });

  toggleEditNumbersBtn.addEventListener('click', () => {
    editingNumbers = !editingNumbers;
    addNumberForm.hidden = !editingNumbers;
    toggleEditNumbersBtn.textContent = editingNumbers ? 'Done' : 'Add / Edit';
    renderQuickDial();
  });

  cancelNumberBtn.addEventListener('click', () => {
    editingNumbers = false;
    addNumberForm.hidden = true;
    toggleEditNumbersBtn.textContent = 'Add / Edit';
    renderQuickDial();
  });

  addNumberForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const label = dialLabelInput.value.trim();
    const number = dialNumberInput.value.trim();
    if (!label || !number) return;
    state.quickDial.push({
      id: uid('dial'),
      label,
      number,
      priority: false
    });
    dialLabelInput.value = '';
    dialNumberInput.value = '';
    saveState();
    renderQuickDial();
    showToast('Emergency number saved');
  });

  toggleEditRadioBtn.addEventListener('click', () => {
    editingRadios = !editingRadios;
    addRadioForm.hidden = !editingRadios;
    toggleEditRadioBtn.textContent = editingRadios ? 'Done' : 'Add / Edit';
    renderRadios();
  });

  cancelRadioBtn.addEventListener('click', () => {
    editingRadios = false;
    addRadioForm.hidden = true;
    toggleEditRadioBtn.textContent = 'Add / Edit';
    renderRadios();
  });

  addRadioForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const station = radioStationInput.value.trim();
    const freq = radioFreqInput.value.trim();
    if (!station || !freq) return;
    state.radios.push({
      id: uid('rad'),
      station,
      freq
    });
    radioStationInput.value = '';
    radioFreqInput.value = '';
    saveState();
    renderRadios();
    showToast('Radio station saved');
  });

  quickStampButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      addLogEntry(btn.dataset.category, btn.dataset.text);
    });
  });

  logForm.addEventListener('submit', (e) => {
    e.preventDefault();
    addLogEntry(logCategorySelect.value, logTextInput.value);
    logTextInput.value = '';
  });

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.logFilter = btn.dataset.filter;
      saveState();
      renderLogs();
    });
  });

  exportLogBtn.addEventListener('click', async () => {
    if (state.logs.length === 0) {
      showToast('No log entries to copy');
      return;
    }
    const lines = state.logs.map(
      (entry) => `[${formatTimestamp(entry.timestamp)}] (${entry.category}) ${entry.text}`
    );
    const text = lines.join('\n');
    try {
      await navigator.clipboard.writeText(text);
      showToast('Log copied to clipboard');
    } catch {
      showToast('Clipboard unavailable');
    }
  });

  clearLogBtn.addEventListener('click', () => {
    if (state.logs.length === 0) return;
    if (!confirm('Delete all log entries from this device?')) return;
    state.logs = [];
    saveState();
    renderLogs();
    showToast('Log cleared');
  });

  // Supply Calc Event Listeners
  const bindCalcNumberInput = (input, field, min, max, fallback, allowFloat = false) => {
    input.addEventListener('input', () => {
      if (input.value.trim() === '') return;
      const parsed = clampNumber(input.value, min, max, fallback);
      updateSupplyCalcField(field, allowFloat ? parsed : Math.round(parsed), false);
    });
    input.addEventListener('blur', () => {
      const parsed = clampNumber(input.value, min, max, fallback);
      updateSupplyCalcField(field, allowFloat ? parsed : Math.round(parsed), true);
    });
  };

  bindCalcNumberInput(calcAdultsInput, 'adults', 0, 50, 0);
  bindCalcNumberInput(calcChildrenInput, 'children', 0, 50, 0);
  bindCalcNumberInput(calcPetsInput, 'pets', 0, 30, 0);
  bindCalcNumberInput(calcSnacksInput, 'snackBuffer', 0, 200, 0);
  bindCalcNumberInput(calcDaysInput, 'days', 1, 30, 1);

  calcDayButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      updateSupplyCalcField('days', Number(btn.dataset.days), true);
    });
  });

  calcGenEnabledInput.addEventListener('change', () => {
    updateSupplyCalcField('genEnabled', calcGenEnabledInput.checked, true);
  });

  bindCalcNumberInput(calcGenWattsInput, 'genWatts', 500, 15000, 2000);
  bindCalcNumberInput(calcGenHoursInput, 'genHours', 1, 24, 6, true);

  calcGenPresetButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.supplyCalc.genWatts = Number(btn.dataset.watts);
      state.supplyCalc.genHours = Number(btn.dataset.hours);
      saveState();
      syncSupplyCalcInputs();
      renderSupplyCalc();
    });
  });

  calcResetBtn.addEventListener('click', () => {
    state.supplyCalc = cloneDefaults().supplyCalc;
    saveState();
    syncSupplyCalcInputs();
    renderSupplyCalc();
    showToast('Supply calculator reset to defaults');
  });

  pushTargetsBtn.addEventListener('click', pushTargetsToWatchChecklist);

  // Local Directory Event Listeners
  shelterPrimaryInput.addEventListener('input', () => {
    state.shelterPlan.primary = shelterPrimaryInput.value;
    saveState();
  });
  shelterBackupInput.addEventListener('input', () => {
    state.shelterPlan.backup = shelterBackupInput.value;
    saveState();
  });
  shelterNotesInput.addEventListener('input', () => {
    state.shelterPlan.notes = shelterNotesInput.value;
    saveState();
  });

  directorySearchInput.addEventListener('input', () => {
    directorySearch = directorySearchInput.value;
    renderDirectory();
  });

  directoryRegionButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      directoryRegion = btn.dataset.region;
      renderDirectory();
    });
  });

  // Live Trackers: Custom Link Listeners
  toggleCustomLinkBtn.addEventListener('click', () => {
    const opening = customLinkForm.hidden;
    customLinkForm.hidden = !opening;
    toggleCustomLinkBtn.textContent = opening ? 'Close' : '+ Add Custom Link';
    if (opening) customLinkTitleInput.focus();
  });

  cancelCustomLinkBtn.addEventListener('click', () => {
    customLinkForm.hidden = true;
    toggleCustomLinkBtn.textContent = '+ Add Custom Link';
  });

  customLinkForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = customLinkTitleInput.value.trim();
    const normalizedUrl = normalizeTrackerUrl(customLinkUrlInput.value);
    const note = customLinkNoteInput.value.trim();
    if (!title || !normalizedUrl) {
      showToast('Enter a valid title and web URL');
      return;
    }
    state.customLinks.push({
      id: uid('lnk'),
      title,
      url: normalizedUrl,
      note
    });
    customLinkTitleInput.value = '';
    customLinkUrlInput.value = '';
    customLinkNoteInput.value = '';
    customLinkForm.hidden = true;
    toggleCustomLinkBtn.textContent = '+ Add Custom Link';
    saveState();
    renderCustomLinks();
    showToast('Custom link saved');
  });

  window.addEventListener('online', updateConnectionStatus);
  window.addEventListener('offline', updateConnectionStatus);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && (flashlightMode || rearTorchOn)) {
      requestWakeLock();
    }
  });

  // Service Worker Registration
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./service-worker.js').catch(() => {});
    });
  }

  // Initial Render
  updateConnectionStatus();
  setActiveTab(state.activeTab);
  renderChecklists();
  syncSupplyCalcInputs();
  renderSupplyCalc();
  renderQuickDial();
  renderRadios();
  renderCustomLinks();
  syncShelterPlanInputs();
  renderDirectory();
  renderLogs();
})();
