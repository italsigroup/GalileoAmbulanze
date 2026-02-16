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
  {
    id: crypto.randomUUID(),
    name: 'Elisa Romano',
    role: 'Infermiere',
    department: 'Pediatria',
    function: 'Reperibilità weekend',
    date: formatDateToInput(tomorrow),
    timeRange: '08:00 - 14:00',
    phone: '+39 346 7711223',
    email: 'elisa.romano@ospedale.it',
  },
];

const shifts = [...demoShifts];

const dateFilter = document.getElementById('dateFilter');
const roleFilter = document.getElementById('roleFilter');
const departmentFilter = document.getElementById('departmentFilter');
const shiftList = document.getElementById('shiftList');
const resultInfo = document.getElementById('resultInfo');
const cardTemplate = document.getElementById('shiftCardTemplate');
const heroStats = document.getElementById('heroStats');

function updateDepartmentFilter() {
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
}

function renderStats() {
  const currentDate = dateFilter.value;
  const forCurrentDate = shifts.filter((s) => s.date === currentDate);
  const medici = forCurrentDate.filter((s) => s.role === 'Medico').length;
  const infermieri = forCurrentDate.filter((s) => s.role === 'Infermiere').length;

  heroStats.innerHTML = `
    <div class="stat"><span>Data selezionata</span><strong>${toItalianDate(currentDate)}</strong></div>
    <div class="stat"><span>Medici reperibili</span><strong>${medici}</strong></div>
    <div class="stat"><span>Infermieri reperibili</span><strong>${infermieri}</strong></div>
  `;
}

function getFilteredShifts() {
  return shifts
    .filter((s) => s.date === dateFilter.value)
    .filter((s) => (roleFilter.value === 'all' ? true : s.role === roleFilter.value))
    .filter((s) => (departmentFilter.value === 'all' ? true : s.department === departmentFilter.value))
    .sort((a, b) => a.timeRange.localeCompare(b.timeRange));
}

function renderShifts() {
  shiftList.innerHTML = '';
  const filtered = getFilteredShifts();

  resultInfo.textContent =
    filtered.length > 0
      ? `${filtered.length} reperibilità trovate per ${toItalianDate(dateFilter.value)}.`
      : `Nessuna reperibilità trovata per ${toItalianDate(dateFilter.value)}.`;

  filtered.forEach((shift) => {
    const clone = cardTemplate.content.cloneNode(true);
    clone.querySelector('.badge-role').textContent = shift.role;
    clone.querySelector('.time-range').textContent = shift.timeRange;
    clone.querySelector('.name').textContent = shift.name;
    clone.querySelector('.department').textContent = `Reparto: ${shift.department}`;
    clone.querySelector('.function').textContent = `Funzione: ${shift.function}`;
    const phone = clone.querySelector('.phone');
    phone.textContent = shift.phone;
    phone.href = `tel:${shift.phone}`;
    const email = clone.querySelector('.email');
    email.textContent = shift.email;
    email.href = `mailto:${shift.email}`;
    clone.querySelector('.date').textContent = toItalianDate(shift.date);
    shiftList.appendChild(clone);
  });

  renderStats();
}

function addShift(form, source) {
  const formData = new FormData(form);
  shifts.push({
    id: crypto.randomUUID(),
    name: formData.get('name').toString().trim(),
    role: formData.get('role').toString(),
    department: formData.get('department').toString().trim(),
    function: formData.get('function').toString().trim(),
    date: formData.get('date').toString(),
    timeRange: formData.get('timeRange').toString().trim(),
    phone: formData.get('phone').toString().trim(),
    email: formData.get('email').toString().trim(),
    source,
  });

  updateDepartmentFilter();
  renderShifts();
}

document.getElementById('btnOggi').addEventListener('click', () => {
  dateFilter.value = formatDateToInput(today);
  renderShifts();
});

document.getElementById('btnDomani').addEventListener('click', () => {
  dateFilter.value = formatDateToInput(tomorrow);
  renderShifts();
});

dateFilter.value = formatDateToInput(today);

['change', 'input'].forEach((evt) => {
  dateFilter.addEventListener(evt, renderShifts);
  roleFilter.addEventListener(evt, renderShifts);
  departmentFilter.addEventListener(evt, renderShifts);
});

const masterForm = document.getElementById('masterForm');
masterForm.elements.date.value = formatDateToInput(today);
masterForm.addEventListener('submit', (event) => {
  event.preventDefault();
  addShift(masterForm, 'master');
  masterForm.reset();
  masterForm.elements.date.value = formatDateToInput(today);
});

const selfForm = document.getElementById('selfForm');
selfForm.elements.date.value = formatDateToInput(today);
selfForm.addEventListener('submit', (event) => {
  event.preventDefault();
  addShift(selfForm, 'self');
  selfForm.reset();
  selfForm.elements.date.value = formatDateToInput(today);
});

updateDepartmentFilter();
renderShifts();
