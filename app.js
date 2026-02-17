const STORAGE_KEY = 'galileo_reperibilita_v1';

const today = new Date();
const tomorrow = new Date(today);
tomorrow.setDate(today.getDate() + 1);

const formatDateToInput = (d) => d.toISOString().split('T')[0];
const toItalianDate = (date) =>
  new Intl.DateTimeFormat('it-IT', { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' }).format(
    new Date(date),
  );

const demoShifts = [
  {
    id: crypto.randomUUID(),
    name: 'Dr.ssa Anna Verdi',
    role: 'Medico',
    department: 'Pronto Soccorso',
    function: 'Guardia diurna',
    date: formatDateToInput(today),
    timeRange: '08:00 - 20:00',
    phone: '+39 333 1234567',
    email: 'anna.verdi@ospedale.it',
  },
  {
    id: crypto.randomUUID(),
    name: 'Marco Bianchi',
    role: 'Infermiere',
    department: 'Cardiologia',
    function: 'Supporto emergenze',
    date: formatDateToInput(today),
    timeRange: '14:00 - 22:00',
    phone: '+39 334 6543210',
    email: 'marco.bianchi@ospedale.it',
  },
  {
    id: crypto.randomUUID(),
    name: 'Dr. Luca Neri',
    role: 'Medico',
    department: 'Terapia Intensiva',
    function: 'Reperibilità notturna',
    date: formatDateToInput(tomorrow),
    timeRange: '20:00 - 08:00',
    phone: '+39 345 7654321',
    email: 'luca.neri@ospedale.it',
  },
];

function loadShifts() {
  const cached = localStorage.getItem(STORAGE_KEY);
  if (!cached) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(demoShifts));
    return [...demoShifts];
  }

  try {
    const parsed = JSON.parse(cached);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch (_error) {
    // fallback handled below
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(demoShifts));
  return [...demoShifts];
}

function saveShifts(shifts) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(shifts));
}

const page = document.body.dataset.page;

function initGestionePage() {
  const shifts = loadShifts();
  const dateFilter = document.getElementById('dateFilter');
  const roleFilter = document.getElementById('roleFilter');
  const departmentFilter = document.getElementById('departmentFilter');
  const shiftGrid = document.getElementById('shiftGrid');
  const resultInfo = document.getElementById('resultInfo');
  const heroStats = document.getElementById('heroStats');
  const gridHeader = document.getElementById('gridHeader');

  gridHeader.innerHTML = ['Nominativo', 'Ruolo', 'Reparto', 'Funzione', 'Fascia', 'Telefono', 'Email']
    .map((h) => `<div class="cell">${h}</div>`)
    .join('');

  const updateDepartmentFilter = () => {
    const current = departmentFilter.value;
    const departments = [...new Set(shifts.map((x) => x.department))].sort((a, b) => a.localeCompare(b));
    departmentFilter.innerHTML = '<option value="all">Tutti i reparti</option>';
    departments.forEach((dep) => {
      const opt = document.createElement('option');
      opt.value = dep;
      opt.textContent = dep;
      departmentFilter.appendChild(opt);
    });
    if (departments.includes(current)) {
      departmentFilter.value = current;
    }
  };

  const getFiltered = () =>
    shifts
      .filter((s) => s.date === dateFilter.value)
      .filter((s) => (roleFilter.value === 'all' ? true : s.role === roleFilter.value))
      .filter((s) => (departmentFilter.value === 'all' ? true : s.department === departmentFilter.value))
      .sort((a, b) => a.timeRange.localeCompare(b.timeRange));

  const renderStats = () => {
    const currentDate = dateFilter.value;
    const forCurrentDate = shifts.filter((s) => s.date === currentDate);
    const medici = forCurrentDate.filter((s) => s.role === 'Medico').length;
    const infermieri = forCurrentDate.filter((s) => s.role === 'Infermiere').length;

    heroStats.innerHTML = `
      <div class="stat"><span>Data selezionata</span><strong>${toItalianDate(currentDate)}</strong></div>
      <div class="stat"><span>Medici reperibili</span><strong>${medici}</strong></div>
      <div class="stat"><span>Infermieri reperibili</span><strong>${infermieri}</strong></div>
    `;
  };

  const renderGrid = () => {
    const filtered = getFiltered();
    resultInfo.textContent =
      filtered.length > 0
        ? `${filtered.length} reperibilità trovate per ${toItalianDate(dateFilter.value)}.`
        : `Nessuna reperibilità trovata per ${toItalianDate(dateFilter.value)}.`;

    shiftGrid.innerHTML = '';
    filtered.forEach((shift) => {
      const row = document.createElement('div');
      row.className = 'row';
      row.innerHTML = `
        <div class="cell"><strong>${shift.name}</strong><br><small>${toItalianDate(shift.date)}</small></div>
        <div class="cell">${shift.role}</div>
        <div class="cell">${shift.department}</div>
        <div class="cell">${shift.function}</div>
        <div class="cell">${shift.timeRange}</div>
        <div class="cell"><a href="tel:${shift.phone}">${shift.phone}</a></div>
        <div class="cell"><a href="mailto:${shift.email}">${shift.email}</a></div>
      `;
      shiftGrid.appendChild(row);
    });

    renderStats();
  };

  document.getElementById('btnOggi').addEventListener('click', () => {
    dateFilter.value = formatDateToInput(today);
    renderGrid();
  });
  document.getElementById('btnDomani').addEventListener('click', () => {
    dateFilter.value = formatDateToInput(tomorrow);
    renderGrid();
  });

  dateFilter.value = formatDateToInput(today);
  ['change', 'input'].forEach((evt) => {
    dateFilter.addEventListener(evt, renderGrid);
    roleFilter.addEventListener(evt, renderGrid);
    departmentFilter.addEventListener(evt, renderGrid);
  });

  updateDepartmentFilter();
  renderGrid();
}

function initInserimentoPage() {
  const shifts = loadShifts();
  const form = document.getElementById('masterForm');
  const editList = document.getElementById('editList');
  const editInfo = document.getElementById('editInfo');
  const cancelEditBtn = document.getElementById('cancelEditBtn');

  const resetForm = () => {
    form.reset();
    form.elements.id.value = '';
    form.elements.date.value = formatDateToInput(today);
    editInfo.textContent = 'Compila i campi per creare una nuova reperibilità.';
  };

  const populateForm = (shift) => {
    form.elements.id.value = shift.id;
    form.elements.name.value = shift.name;
    form.elements.role.value = shift.role;
    form.elements.department.value = shift.department;
    form.elements.function.value = shift.function;
    form.elements.date.value = shift.date;
    form.elements.timeRange.value = shift.timeRange;
    form.elements.phone.value = shift.phone;
    form.elements.email.value = shift.email;
    editInfo.textContent = `Stai modificando: ${shift.name} (${shift.department}, ${shift.date}).`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderList = () => {
    const ordered = [...shifts].sort((a, b) => `${a.date}${a.timeRange}`.localeCompare(`${b.date}${b.timeRange}`));
    editList.innerHTML = '';

    ordered.forEach((shift) => {
      const item = document.createElement('article');
      item.className = 'mini-item';
      item.innerHTML = `
        <div>
          <strong>${shift.name}</strong>
          <p>${toItalianDate(shift.date)} • ${shift.role} • ${shift.department}</p>
          <p>${shift.function} • ${shift.timeRange}</p>
        </div>
        <button type="button" class="chip" data-id="${shift.id}">Modifica</button>
      `;
      editList.appendChild(item);
    });

    editList.querySelectorAll('button[data-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = shifts.find((s) => s.id === btn.dataset.id);
        if (target) populateForm(target);
      });
    });
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const payload = {
      id: formData.get('id')?.toString() || crypto.randomUUID(),
      name: formData.get('name').toString().trim(),
      role: formData.get('role').toString(),
      department: formData.get('department').toString().trim(),
      function: formData.get('function').toString().trim(),
      date: formData.get('date').toString(),
      timeRange: formData.get('timeRange').toString().trim(),
      phone: formData.get('phone').toString().trim(),
      email: formData.get('email').toString().trim(),
    };

    const existingIndex = shifts.findIndex((x) => x.id === payload.id);
    if (existingIndex >= 0) {
      shifts[existingIndex] = payload;
    } else {
      shifts.push(payload);
    }

    saveShifts(shifts);
    renderList();
    resetForm();
  });

  cancelEditBtn.addEventListener('click', resetForm);

  const preselectedId = new URLSearchParams(window.location.search).get('editId');
  if (preselectedId) {
    const preselected = shifts.find((s) => s.id === preselectedId);
    if (preselected) populateForm(preselected);
  } else {
    resetForm();
  }

  renderList();
}

if (page === 'gestione') {
  initGestionePage();
}

if (page === 'inserimento') {
  initInserimentoPage();
}
