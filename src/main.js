import './style.css';

// --- State & Storage ---
let state = {
  user: JSON.parse(localStorage.getItem('prod_user')) || null,
  view: 'auth', // auth, dashboard, habits
  authMode: 'login', // login, signup
  theme: localStorage.getItem('prod_theme') || 'dark',
  habits: [],
  events: JSON.parse(localStorage.getItem(`prod_events_${JSON.parse(localStorage.getItem('prod_user'))?.name}`)) || [],
  periods: JSON.parse(localStorage.getItem(`prod_periods_${JSON.parse(localStorage.getItem('prod_user'))?.name}`)) || {}
};

// Users database
const getUsers = () => JSON.parse(localStorage.getItem('prod_users')) || [];
const setUsers = (users) => localStorage.setItem('prod_users', JSON.stringify(users));

function loadUserHabits() {
  if (state.user) {
    state.habits = JSON.parse(localStorage.getItem(`prod_habits_${state.user.name}`)) || [];
    state.events = JSON.parse(localStorage.getItem(`prod_events_${state.user.name}`)) || [];
    state.periods = JSON.parse(localStorage.getItem(`prod_periods_${state.user.name}`)) || {};
  } else {
    state.habits = [];
    state.events = [];
    state.periods = {};
  }
}

function saveState() {
  localStorage.setItem('prod_user', JSON.stringify(state.user));
  localStorage.setItem('prod_theme', state.theme);
  if (state.user) {
    localStorage.setItem(`prod_habits_${state.user.name}`, JSON.stringify(state.habits));
    localStorage.setItem(`prod_events_${state.user.name}`, JSON.stringify(state.events));
    localStorage.setItem(`prod_periods_${state.user.name}`, JSON.stringify(state.periods));
  }
}
loadUserHabits();

// --- Theme Management ---
function applyTheme() {
  document.documentElement.setAttribute('data-theme', state.theme);
}

function toggleTheme() {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  saveState();
  applyTheme();
}

// --- Icons (simple SVG loader or strings) ---
const PIGGY_SVG = `
<svg class="piggy-svg" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
  <!-- Body -->
  <path d="M160,110 a60,50 0 1,0 -120,0 a60,50 0 1,0 120,0" />
  <!-- Snout -->
  <rect x="35" y="105" width="15" height="25" rx="5" />
  <!-- Legs -->
  <rect x="60" y="150" width="15" height="20" rx="2" />
  <rect x="125" y="150" width="15" height="20" rx="2" />
  <!-- Ear -->
  <path d="M70,70 L55,50 L85,65 Z" fill="rgba(255,255,255,0.3)" />
  <!-- Tail -->
  <path d="M160,100 Q180,80 170,105" fill="none" stroke="currentColor" stroke-width="3" />
  <!-- Coin Slot -->
  <rect x="90" y="65" width="20" height="5" rx="2" fill="rgba(0,0,0,0.2)" />
</svg>
`;

// --- UI Components ---

function renderAuth() {
  const isLogin = state.authMode === 'login';
  return `
    <div class="auth-container">
      <div class="auth-card glass">
        <h1>${isLogin ? 'Login' : 'Sign Up'}</h1>
        <p style="margin-bottom: 20px; opacity: 0.7">${isLogin ? 'Welcome back!' : 'Create your account'}</p>
        <div class="input-group">
          <label>Username</label>
          <input type="text" id="username" placeholder="Type your name...">
        </div>
        <div class="input-group">
          <label>Password</label>
          <input type="password" id="password" placeholder="••••••••">
        </div>
        <button class="btn" id="auth-submit-btn">${isLogin ? 'Sign In' : 'Create Account'}</button>
        <p style="margin-top: 20px; font-size: 0.9rem">
          ${isLogin ? "Don't have an account?" : "Already have an account?"}
          <a href="#" id="toggle-auth" style="color: var(--primary-pink); text-decoration: none; font-weight: 600">
            ${isLogin ? 'Sign Up' : 'Login'}
          </a>
        </p>
      </div>
    </div>
  `;
}

function renderDashboard() {
  return `
    <div class="dashboard">
      <div class="welcome-header" style="display: flex; justify-content: space-between; align-items: flex-start">
        <div>
          <h1>Hey <span>${state.user.name}</span></h1>
          <p>Ready to track your progress today?</p>
        </div>
        <button class="btn btn-secondary" style="width: auto" onclick="window.logout()">Logout</button>
      </div>
      <div class="nav-grid">
        <div class="nav-card glass" onclick="window.setView('habits')">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color: var(--primary-pink)"><path d="M12 2v20"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
          <h2>Habit Tracker</h2>
        </div>
        <div class="nav-card glass" onclick="window.setView('events')">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color: var(--primary-pink)"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
          <h2>Event Tracker</h2>
        </div>
        <div class="nav-card glass" onclick="window.setView('periods')">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color: var(--primary-pink)"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
          <h2>Period Tracker</h2>
        </div>
      </div>
    </div>
  `;
}

function renderHabits() {
  return `
    <div class="page-container">
      <div class="page-header">
        <h1>Habit Tracker</h1>
        <button class="btn" style="width: auto; padding: 10px 20px" id="add-task-btn">+ New Task</button>
      </div>
      <div class="habit-list">
        ${state.habits.length === 0 ? '<p style="grid-column: 1/-1; text-align: center; opacity: 0.5">No tasks yet. Add one to start saving!</p>' : ''}
        ${state.habits.map((h, i) => renderHabitCard(h, i)).join('')}
      </div>
      <button class="btn btn-secondary" style="margin-top: 40px; width: auto" onclick="window.setView('dashboard')">← Back to Dashboard</button>
    </div>

    <!-- Modal -->
    <div class="modal-overlay" id="modal">
      <div class="modal-content glass">
        <h2>Add New Task</h2>
        <div class="input-group" style="margin-top: 20px">
          <label>Task Name</label>
          <input type="text" id="new-task-name" placeholder="e.g. Morning Gym">
        </div>
        <button class="btn" id="save-task-btn">Create Task</button>
        <button class="btn btn-secondary" id="close-modal-btn">Cancel</button>
      </div>
    </div>

    <!-- Heatmap Modal -->
    <div class="modal-overlay" id="heatmap-modal">
      <div class="modal-content glass" style="max-width: 800px">
        <h2 id="heatmap-title">Activity Map</h2>
        <div class="heatmap-container" id="heatmap-body"></div>
        <button class="btn btn-secondary" style="margin-top: 20px" id="close-heatmap-btn">Close</button>
      </div>
    </div>
  `;
}

function renderHabitCard(habit, index) {
  const lastVal = habit.lastVal !== undefined ? habit.lastVal :0 ;
  return `
    <div class="habit-card glass">
      <button class="delete-btn" onclick="window.deleteHabit(${index})">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
      </button>
      <div class="habit-name">${habit.name}</div>
      <div class="piggy-container">
        ${PIGGY_SVG}
        <button class="piggy-eye-btn" onclick="window.showHeatmap(${index})">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4"><path d="M21 15.5V17M21 7V8.5M21 11.25V12.75M3 15.5V17M3 7V8.5M3 11.25V12.75M19 4H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2z"/></svg>
        </button>
      </div>
      <div class="balance-display">₹${habit.balance || 0}</div>
      <div class="counter-controls">
        <button class="circle-btn" onclick="window.updateBalance(${index}, -1)">-</button>
        <input type="number" class="val-input" id="val-input-${index}" value="${lastVal}" placeholder="Val">
        <button class="circle-btn" onclick="window.updateBalance(${index}, 1)">+</button>
      </div>
    </div>
  `;
}

// --- App Navigation ---
window.setView = (view) => {
  state.view = view;
  render();
};

window.deleteHabit = (index) => {
  if (confirm('Delete this task?')) {
    state.habits.splice(index, 1);
    saveState();
    render();
  }
};

window.updateBalance = (index, sign) => {
  const input = document.getElementById(`val-input-${index}`);
  const val = parseInt(input.value) || 0;
  
  if (sign > 0) {
    state.habits[index].balance = (state.habits[index].balance || 0) + val;
    const d = new Date();
    const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    if (!state.habits[index].activity) state.habits[index].activity = {};
    state.habits[index].activity[today] = 'pink';
  } else {
    state.habits[index].balance = Math.max(0, (state.habits[index].balance || 0) - val);
    const d = new Date();
    const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    if (!state.habits[index].activity) state.habits[index].activity = {};
    state.habits[index].activity[today] = 'default';
  }
  
  // Keep the input value by storing it in habit state temporarily (optional)
  // or just don't reset it in the next render by passing it to renderHabitCard.
  state.habits[index].lastVal = val; 

  saveState();
  render();
};

window.showHeatmap = (index) => {
  const habit = state.habits[index];
  const overlay = document.getElementById('heatmap-modal');
  const body = document.getElementById('heatmap-body');
  document.getElementById('heatmap-title').innerText = `${habit.name} - Activity`;
  
  body.innerHTML = '';
  // Generate 365 days (approx 53 weeks)
  const activity = habit.activity || {};
  for (let i = 0; i < 365; i++) {
    const cell = document.createElement('div');
    cell.className = 'heatmap-cell';
    // Backtracking from today
    const d = new Date();
    d.setDate(d.getDate() - (364 - i));
    const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    
    if (activity[dateStr] === 'pink') {
      cell.classList.add('pink');
    }
    body.appendChild(cell);
  }
  
  overlay.style.display = 'flex';
};
function renderEvents() {
  return `
    <div class="page-container">
      <div class="page-header">
        <h1>Event Tracker</h1>
        <button class="btn" style="width: auto; padding: 10px 20px" id="add-event-btn">+ New Event</button>
      </div>

      <div class="global-activity-section glass" style="padding: 20px; margin-bottom: 40px">
        <h2 style="margin-bottom: 20px">Global Activity Feed</h2>
        <div class="yearly-calendar-container">
          ${renderGlobalYearlyCalendar()}
        </div>
      </div>

      <div class="event-grid">
        ${state.events.length === 0 ? '<p style="grid-column: 1/-1; text-align: center; opacity: 0.5">No events yet. Add one to track activities!</p>' : ''}
        ${state.events.map((e, i) => renderEventCard(e, i)).join('')}
      </div>

      <button class="btn btn-secondary" style="margin-top: 40px; width: auto" onclick="window.setView('dashboard')">← Back to Dashboard</button>
    </div>

    <!-- Add Event Modal -->
    <div class="modal-overlay" id="event-modal">
      <div class="modal-content glass">
        <h2>Add New Event</h2>
        <div class="input-group" style="margin-top: 20px">
          <label>Event Name</label>
          <input type="text" id="new-event-name" placeholder="e.g. Coding, Gym, Meditation">
        </div>
        <div class="input-group">
          <label>Choose Color</label>
          <div class="color-picker" id="event-color-picker">
            <div class="color-option selected" data-color="#ff4d94" style="background: #ff4d94"></div>
            <div class="color-option" data-color="#4d94ff" style="background: #4d94ff"></div>
            <div class="color-option" data-color="#4dff94" style="background: #4dff94"></div>
            <div class="color-option" data-color="#ff944d" style="background: #ff944d"></div>
            <div class="color-option" data-color="#944dff" style="background: #944dff"></div>
            <div class="color-option" data-color="#ffff4d" style="background: #ffff4d"></div>
          </div>
        </div>
        <button class="btn" id="save-event-btn">Create Event</button>
        <button class="btn btn-secondary" id="close-event-modal-btn">Cancel</button>
      </div>
    </div>

    <!-- Event Detail Calendar Modal -->
    <div class="modal-overlay" id="event-detail-modal">
      <div class="modal-content glass" style="max-width: 900px">
        <h2 id="event-detail-title">Event Activity</h2>
        <div class="yearly-calendar-container" id="event-detail-calendar" style="margin-top: 20px">
          <!-- Calendar injected here -->
        </div>
        <button class="btn btn-secondary" style="margin-top: 20px" id="close-event-detail-btn">Close</button>
      </div>
    </div>
  `;
}

function renderEventCard(event, index) {
  return `
    <div class="event-card glass" onclick="window.showEventDetail(${index})">
      <div class="event-color-indicator" style="background: ${event.color}"></div>
      <div class="event-info">
        <span class="event-name">${event.name}</span>
      </div>
      <button class="delete-event-btn" onclick="event.stopPropagation(); window.deleteEvent(${index})">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
      </button>
    </div>
  `;
}

function renderGlobalYearlyCalendar() {
  const currentYear = new Date().getFullYear();
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  
  return `
    <div class="months-grid">
      ${months.map((month, i) => `
        <div class="month-section">
          <div class="month-name">${month}</div>
          <div class="month-grid-container">
            ${renderMonthlyGrid(i, currentYear)}
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

function renderDayHeaders() {
  const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  return days.map(d => `<div class="day-header">${d}</div>`).join('');
}

function renderMonthlyGrid(monthIndex, year, specificEventIndex = null) {
  const firstDay = new Date(year, monthIndex, 1);
  const firstDayOfWeek = firstDay.getDay(); // 0: Sunday, 1: Monday...
  const lastDay = new Date(year, monthIndex + 1, 0);
  const numDays = lastDay.getDate();
  
  let html = renderDayHeaders();

  // Add empty placeholders for days before the 1st of the month
  for (let p = 0; p < firstDayOfWeek; p++) {
    html += `<div class="calendar-day empty" style="opacity: 0; pointer-events: none"></div>`;
  }

  for (let i = 1; i <= numDays; i++) {
    const d = new Date(year, monthIndex, i);
    const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    
    let style = '';
    let classes = 'calendar-day';
    
    if (specificEventIndex !== null) {
      const event = state.events[specificEventIndex];
      const isActive = event.activity && event.activity[dateStr];
      if (isActive) style = `background: ${event.color}`;
      classes += ' clickable-day';
    } else {
      // Global View: Multi-color proportion
      const activeEvents = state.events.filter(e => e.activity && e.activity[dateStr]);
      if (activeEvents.length === 1) {
        style = `background: ${activeEvents[0].color}`;
      } else if (activeEvents.length > 1) {
        const segments = [];
        const percent = 100 / activeEvents.length;
        activeEvents.forEach((e, idx) => {
          segments.push(`${e.color} ${idx * percent}% ${(idx + 1) * percent}%`);
        });
        style = `background: linear-gradient(to right, ${segments.join(', ')})`;
      }
    }
    
    const clickHandler = specificEventIndex !== null ? `onclick="window.toggleDay(${specificEventIndex}, '${dateStr}')"` : '';
    html += `<div class="${classes}" style="${style}" ${clickHandler} title="${dateStr}"></div>`;
  }
  return html;
}

window.showEventDetail = (index) => {
  const event = state.events[index];
  const overlay = document.getElementById('event-detail-modal');
  const body = document.getElementById('event-detail-calendar');
  document.getElementById('event-detail-title').innerText = `${event.name} Tracker`;
  
  const currentYear = new Date().getFullYear();
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  
  body.innerHTML = `
    <div class="months-grid">
      ${months.map((month, i) => `
        <div class="month-section">
          <div class="month-name">${month}</div>
          <div class="month-grid-container">
            ${renderMonthlyGrid(i, currentYear, index)}
          </div>
        </div>
      `).join('')}
    </div>
  `;
  
  overlay.style.display = 'flex';
};

window.toggleDay = (eventIndex, dateStr) => {
  const event = state.events[eventIndex];
  if (!event.activity) event.activity = {};
  
  if (event.activity[dateStr]) {
    delete event.activity[dateStr];
  } else {
    event.activity[dateStr] = true;
  }
  
  saveState();
  // Re-render local calendar and main view
  window.showEventDetail(eventIndex);
};

window.deleteEvent = (index) => {
  if (confirm('Delete this event?')) {
    state.events.splice(index, 1);
    saveState();
    render();
  }
};

function renderPeriods() {
  const currentYear = new Date().getFullYear();
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  
  return `
    <div class="page-container">
      <div class="page-header">
        <h1>Period Tracker</h1>
        <div style="display: flex; gap: 15px; font-size: 0.8rem; opacity: 0.7">
          <div style="display: flex; align-items: center; gap: 5px"><div style="width: 12px; height: 12px; background: #ffb3b3; border-radius: 2px"></div> Light</div>
          <div style="display: flex; align-items: center; gap: 5px"><div style="width: 12px; height: 12px; background: #ff4d4d; border-radius: 2px"></div> Medium</div>
          <div style="display: flex; align-items: center; gap: 5px"><div style="width: 12px; height: 12px; background: #b30000; border-radius: 2px"></div> Heavy</div>
        </div>
      </div>

      <div class="period-dashboard glass" style="padding: 30px">
        <p style="margin-bottom: 20px; opacity: 0.7; text-align: center">Tap a day to cycle between intensities (Light → Medium → Heavy → Clear)</p>
        <div class="months-grid">
          ${months.map((month, i) => `
            <div class="month-section">
              <div class="month-name">${month}</div>
              <div class="month-grid-container">
                ${renderPeriodMonthlyGrid(i, currentYear)}
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <button class="btn btn-secondary" style="margin-top: 40px; width: auto" onclick="window.setView('dashboard')">← Back to Dashboard</button>
    </div>
  `;
}

function renderPeriodMonthlyGrid(monthIndex, year) {
  const firstDay = new Date(year, monthIndex, 1);
  const firstDayOfWeek = firstDay.getDay();
  const lastDay = new Date(year, monthIndex + 1, 0);
  const numDays = lastDay.getDate();
  
  let html = renderDayHeaders();

  for (let p = 0; p < firstDayOfWeek; p++) {
    html += `<div class="calendar-day empty" style="opacity: 0; pointer-events: none"></div>`;
  }

  const FLOW_COLORS = {
    'light': '#ffb3b3',
    'medium': '#ff4d4d',
    'heavy': '#b30000'
  };

  for (let i = 1; i <= numDays; i++) {
    const d = new Date(year, monthIndex, i);
    const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    
    const flow = state.periods[dateStr];
    const style = flow ? `background: ${FLOW_COLORS[flow]}; box-shadow: 0 0 10px ${FLOW_COLORS[flow]}44` : '';
    
    html += `<div class="calendar-day clickable-day" style="${style}" onclick="window.cyclePeriodFlow('${dateStr}')" title="${dateStr}"></div>`;
  }
  return html;
}

window.cyclePeriodFlow = (dateStr) => {
  const current = state.periods[dateStr];
  const order = [null, 'light', 'medium', 'heavy'];
  const nextIndex = (order.indexOf(current || null) + 1) % order.length;
  const next = order[nextIndex];
  
  if (next) {
    state.periods[dateStr] = next;
  } else {
    delete state.periods[dateStr];
  }
  
  saveState();
  render();
};

window.logout = () => {
  state.user = null;
  state.view = 'auth';
  state.habits = [];
  saveState();
  render();
};

// --- Rendering ---
function render() {
  const app = document.getElementById('app');
  applyTheme();

  if (!state.user && state.view !== 'auth') {
    state.view = 'auth';
  }

  if (state.view === 'auth') {
    app.innerHTML = renderAuth();
    
    document.getElementById('toggle-auth').onclick = (e) => {
      e.preventDefault();
      state.authMode = state.authMode === 'login' ? 'signup' : 'login';
      render();
    };

    document.getElementById('auth-submit-btn').onclick = () => {
      const name = document.getElementById('username').value.trim();
      const pass = document.getElementById('password').value;
      
      if (!name || !pass) {
        alert('Please fill in all fields');
        return;
      }

      let users = getUsers();

      if (state.authMode === 'signup') {
        const existing = users.find(u => u.name === name);
        if (existing) {
          alert('Username already exists!');
        } else {
          users.push({ name, pass });
          setUsers(users);
          alert('Account created! Please login.');
          state.authMode = 'login';
          render();
        }
      } else {
        const user = users.find(u => u.name === name && u.pass === pass);
        if (user) {
          state.user = { name: user.name };
          state.view = 'dashboard';
          loadUserHabits();
          saveState();
          render();
        } else {
          alert('Invalid username or password');
        }
      }
    };
  } else if (state.view === 'dashboard') {
    app.innerHTML = renderDashboard();
  } else if (state.view === 'habits') {
    app.innerHTML = renderHabits();
    
    // Modal events
    document.getElementById('add-task-btn').onclick = () => {
      document.getElementById('modal').style.display = 'flex';
    };
    document.getElementById('close-modal-btn').onclick = () => {
      document.getElementById('modal').style.display = 'none';
    };
    document.getElementById('save-task-btn').onclick = () => {
      const name = document.getElementById('new-task-name').value;
      if (name) {
        state.habits.push({ name, balance: 0, activity: {} });
        saveState();
        render();
      }
    };
    document.getElementById('close-heatmap-btn').onclick = () => {
      document.getElementById('heatmap-modal').style.display = 'none';
    };
  } else if (state.view === 'events') {
    app.innerHTML = renderEvents();
    
    // Modal events
    document.getElementById('add-event-btn').onclick = () => {
      document.getElementById('event-modal').style.display = 'flex';
    };
    
    document.getElementById('close-event-modal-btn').onclick = () => {
      document.getElementById('event-modal').style.display = 'none';
    };

    // Color picker
    const colorOptions = document.querySelectorAll('.color-option');
    let selectedColor = '#ff4d94';
    colorOptions.forEach(opt => {
      opt.onclick = () => {
        colorOptions.forEach(o => o.classList.remove('selected'));
        opt.classList.add('selected');
        selectedColor = opt.dataset.color;
      };
    });

    document.getElementById('save-event-btn').onclick = () => {
      const name = document.getElementById('new-event-name').value.trim();
      if (name) {
        state.events.push({ name, color: selectedColor, activity: {} });
        saveState();
        render();
      }
    };

    document.getElementById('close-event-detail-btn').onclick = () => {
      document.getElementById('event-detail-modal').style.display = 'none';
      render(); // Refresh global view
    };
  } else if (state.view === 'periods') {
    app.innerHTML = renderPeriods();
  }

  // Theme Toggle Button
  if (!document.querySelector('.theme-toggle')) {
    const toggle = document.createElement('button');
    toggle.className = 'theme-toggle';
    toggle.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>';
    toggle.onclick = toggleTheme;
    document.body.appendChild(toggle);
  }
}

// Initial Render
render();
