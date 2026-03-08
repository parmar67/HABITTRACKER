const showLogin = document.getElementById("showLogin");
const showSignup = document.getElementById("showSignup");
const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");

const authSection = document.getElementById("authSection");
const appSection = document.getElementById("appSection");

const usernameSpan = document.getElementById("username");
const sidebarUsername = document.getElementById("sidebarUsername");

const logoutBtn = document.getElementById("logoutBtn");
const sidebarLogoutBtn = document.getElementById("sidebarLogoutBtn");

const habitForm = document.getElementById("habitForm");
const habitInput = document.getElementById("habitInput");
const habitCategory = document.getElementById("habitCategory");
const habitReminder = document.getElementById("habitReminder");
const filterCategory = document.getElementById("filterCategory");
const habitList = document.getElementById("habitList");

const totalHabits = document.getElementById("totalHabits");
const completedHabits = document.getElementById("completedHabits");
const pendingHabits = document.getElementById("pendingHabits");
const successRate = document.getElementById("successRate");
const bestStreak = document.getElementById("bestStreak");

const progressFill = document.getElementById("progressFill");
const progressText = document.getElementById("progressText");

const liveTime = document.getElementById("liveTime");
const liveDate = document.getElementById("liveDate");
const selectedDateInput = document.getElementById("selectedDate");

const menuToggle = document.getElementById("menuToggle");
const closeSidebar = document.getElementById("closeSidebar");
const sidebar = document.getElementById("sidebar");
const sidebarOverlay = document.getElementById("sidebarOverlay");

const menuDashboard = document.getElementById("menuDashboard");
const menuProfile = document.getElementById("menuProfile");
const sidebarProfileCard = document.getElementById("sidebarProfileCard");
const menuAnalytics = document.getElementById("menuAnalytics");
const menuCalendar = document.getElementById("menuCalendar");
const menuTheme = document.getElementById("menuTheme");

const dashboardView = document.getElementById("dashboardView");
const profileView = document.getElementById("profileView");
const analyticsView = document.getElementById("analyticsView");
const calendarView = document.getElementById("calendarView");

const profileForm = document.getElementById("profileForm");
const profileNameInput = document.getElementById("profileNameInput");
const profilePhotoInput = document.getElementById("profilePhotoInput");
const profilePreview = document.getElementById("profilePreview");
const sidebarProfileImage = document.getElementById("sidebarProfileImage");

const recentActivityList = document.getElementById("recentActivityList");

const calendarMonthTitle = document.getElementById("calendarMonthTitle");
const calendarGrid = document.getElementById("calendarGrid");
const calendarDaySummary = document.getElementById("calendarDaySummary");
const prevMonthBtn = document.getElementById("prevMonthBtn");
const nextMonthBtn = document.getElementById("nextMonthBtn");

let currentUser = null;
let habitChart;
let analyticsDoughnutChart;
let analyticsBarChart;
let analyticsLineChart;
let liveClockInterval = null;
let calendarDate = new Date();

const defaultAvatar =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="200" height="200">
      <rect width="100%" height="100%" fill="#334155"/>
      <circle cx="100" cy="78" r="34" fill="#94a3b8"/>
      <circle cx="100" cy="210" r="72" fill="#94a3b8"/>
    </svg>
  `);

/* ---------- SIDEBAR ---------- */
function openSidebar() {
  sidebar.classList.add("open");
  sidebarOverlay.classList.add("show");
}

function closeSidebarMenu() {
  sidebar.classList.remove("open");
  sidebarOverlay.classList.remove("show");
}

menuToggle.addEventListener("click", openSidebar);
closeSidebar.addEventListener("click", closeSidebarMenu);
sidebarOverlay.addEventListener("click", closeSidebarMenu);

/* ---------- THEME ---------- */
function getThemeKey() {
  return currentUser ? `theme_${currentUser.email}` : "theme_guest";
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
}

function loadTheme() {
  const theme = localStorage.getItem(getThemeKey()) || "dark";
  applyTheme(theme);
}

function toggleTheme() {
  const current = document.documentElement.getAttribute("data-theme") || "dark";
  const next = current === "dark" ? "light" : "dark";
  localStorage.setItem(getThemeKey(), next);
  applyTheme(next);
  render();
  renderAnalytics();
  renderCalendar();
}

menuTheme.addEventListener("click", toggleTheme);

/* ---------- VIEW SWITCH ---------- */
function setActiveMenu(button) {
  [menuDashboard, menuProfile, menuAnalytics, menuCalendar].filter(Boolean).forEach((btn) => btn.classList.remove("active"));
  if (button) button.classList.add("active");
}

function showView(viewName) {
  dashboardView.classList.add("hidden");
  profileView.classList.add("hidden");
  analyticsView.classList.add("hidden");
  calendarView.classList.add("hidden");

  if (viewName === "dashboard") {
    dashboardView.classList.remove("hidden");
    setActiveMenu(menuDashboard);
    render();
  }

  if (viewName === "profile") {
    profileView.classList.remove("hidden");
    setActiveMenu(menuProfile || sidebarProfileCard);
    updateProfileUI();
  }

  if (viewName === "analytics") {
    analyticsView.classList.remove("hidden");
    setActiveMenu(menuAnalytics);
    renderAnalytics();
  }

  if (viewName === "calendar") {
    calendarView.classList.remove("hidden");
    setActiveMenu(menuCalendar);
    renderCalendar();
  }

  closeSidebarMenu();
}

if (menuDashboard) menuDashboard.addEventListener("click", () => showView("dashboard"));
if (menuProfile) menuProfile.addEventListener("click", () => showView("profile"));
if (menuAnalytics) menuAnalytics.addEventListener("click", () => showView("analytics"));
if (menuCalendar) menuCalendar.addEventListener("click", () => showView("calendar"));
if (sidebarProfileCard) {
  sidebarProfileCard.addEventListener("click", () => showView("profile"));
  sidebarProfileCard.addEventListener("keypress", (e) => {
    if (e.key === "Enter" || e.key === " ") showView("profile");
  });
}

/* ---------- TABS ---------- */
showLogin.onclick = () => {
  showLogin.classList.add("active");
  showSignup.classList.remove("active");
  loginForm.classList.remove("hidden");
  signupForm.classList.add("hidden");
};

showSignup.onclick = () => {
  showSignup.classList.add("active");
  showLogin.classList.remove("active");
  signupForm.classList.remove("hidden");
  loginForm.classList.add("hidden");
};

/* ---------- STORAGE ---------- */
function getUsers() {
  return JSON.parse(localStorage.getItem("users")) || [];
}

function saveUsers(users) {
  localStorage.setItem("users", JSON.stringify(users));
}

function saveCurrentUser(user) {
  localStorage.setItem("currentUser", JSON.stringify(user));
}

function getCurrentUser() {
  return JSON.parse(localStorage.getItem("currentUser")) || null;
}

function clearCurrentUser() {
  localStorage.removeItem("currentUser");
}

function getHabitsKey() {
  return "habits_" + currentUser.email;
}

function getHabits() {
  return JSON.parse(localStorage.getItem(getHabitsKey())) || [];
}

function saveHabits(habits) {
  localStorage.setItem(getHabitsKey(), JSON.stringify(habits));
}

/* ---------- DATE HELPERS ---------- */
function getTodayDate() {
  return new Date().toISOString().split("T")[0];
}

function formatDateTime(dateString) {
  if (!dateString) return "";
  return new Date(dateString).toLocaleString();
}

function formatShortDate(dateString) {
  const d = new Date(dateString);
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function getDateKey(dateObj) {
  return dateObj.toISOString().split("T")[0];
}

/* ---------- LIVE CLOCK ---------- */
function updateLiveClock() {
  const now = new Date();
  liveTime.textContent = now.toLocaleTimeString();
  liveDate.textContent = now.toLocaleDateString(undefined, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric"
  });
}

/* ---------- PROFILE ---------- */
function getProfilePhoto(user) {
  return user.profilePhoto || defaultAvatar;
}

function updateProfileUI() {
  if (!currentUser) return;

  usernameSpan.textContent = currentUser.name;
  sidebarUsername.textContent = currentUser.name;
  profileNameInput.value = currentUser.name || "";

  const photo = getProfilePhoto(currentUser);
  profilePreview.src = photo;
  sidebarProfileImage.src = photo;
}

function updateUserInStorage(updatedUser) {
  const users = getUsers().map((u) => {
    if (u.email === updatedUser.email) return updatedUser;
    return u;
  });

  saveUsers(users);
  saveCurrentUser(updatedUser);
  currentUser = updatedUser;
}

profileForm.addEventListener("submit", (e) => {
  e.preventDefault();

  if (!currentUser) return;

  const newName = profileNameInput.value.trim();
  if (!newName) {
    alert("Name ખાલી ન રાખો.");
    return;
  }

  currentUser.name = newName;
  updateUserInStorage(currentUser);
  updateProfileUI();
  alert("Profile updated successfully");
});

profilePhotoInput.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file || !currentUser) return;

  const reader = new FileReader();
  reader.onload = function (event) {
    currentUser.profilePhoto = event.target.result;
    updateUserInStorage(currentUser);
    updateProfileUI();
    alert("Photo updated successfully");
  };
  reader.readAsDataURL(file);
});

/* ---------- SIGNUP / LOGIN ---------- */
signupForm.onsubmit = (e) => {
  e.preventDefault();

  const name = document.getElementById("signupName").value.trim();
  const email = document.getElementById("signupEmail").value.trim();
  const pass = document.getElementById("signupPassword").value.trim();

  const users = getUsers();
  const alreadyExists = users.find((u) => u.email === email);

  if (alreadyExists) {
    alert("આ email થી account પહેલેથી છે.");
    return;
  }

  users.push({
    name,
    email,
    pass,
    profilePhoto: ""
  });

  saveUsers(users);
  alert("Account created successfully");
  signupForm.reset();
  showLogin.click();
};

loginForm.onsubmit = (e) => {
  e.preventDefault();

  const email = document.getElementById("loginEmail").value.trim();
  const pass = document.getElementById("loginPassword").value.trim();

  const users = getUsers();
  const user = users.find((u) => u.email === email && u.pass === pass);

  if (!user) {
    alert("Invalid login");
    return;
  }

  currentUser = user;
  saveCurrentUser(user);
  openApp();
};

/* ---------- LOGOUT ---------- */
function logoutUser() {
  clearCurrentUser();
  currentUser = null;
  appSection.classList.add("hidden");
  authSection.classList.remove("hidden");
  closeSidebarMenu();

  if (liveClockInterval) {
    clearInterval(liveClockInterval);
    liveClockInterval = null;
  }
}

logoutBtn.onclick = logoutUser;
sidebarLogoutBtn.onclick = logoutUser;

/* ---------- OPEN APP ---------- */
function openApp() {
  if (!currentUser) return;

  authSection.classList.add("hidden");
  appSection.classList.remove("hidden");

  selectedDateInput.value = new Date().toLocaleDateString();

  loadTheme();
  updateProfileUI();
  render();
  renderAnalytics();
  renderCalendar();
  updateLiveClock();
  showView("dashboard");

  if (liveClockInterval) clearInterval(liveClockInterval);
  liveClockInterval = setInterval(updateLiveClock, 1000);
}

/* ---------- HABITS ---------- */
habitForm.onsubmit = (e) => {
  e.preventDefault();

  const habitName = habitInput.value.trim();
  if (!habitName) return;

  const selectedDate = getTodayDate();
  const habits = getHabits();

  habits.push({
    id: Date.now(),
    name: habitName,
    category: habitCategory.value,
    reminder: habitReminder.value || "",
    done: false,
    createdDate: selectedDate,
    completedAt: null
  });

  saveHabits(habits);
  habitInput.value = "";
  habitReminder.value = "";
  render();
  renderAnalytics();
  renderCalendar();
};

function toggleHabit(id) {
  let habits = getHabits();

  habits = habits.map((h) => {
    if (h.id === id) {
      h.done = !h.done;
      h.completedAt = h.done ? new Date().toISOString() : null;
    }
    return h;
  });

  saveHabits(habits);
  render();
  renderAnalytics();
  renderCalendar();
}

function deleteHabit(id) {
  let habits = getHabits();
  habits = habits.filter((h) => h.id !== id);
  saveHabits(habits);
  render();
  renderAnalytics();
  renderCalendar();
}

function editHabit(id) {
  let habits = getHabits();
  const habit = habits.find((h) => h.id === id);
  if (!habit) return;

  const newName = prompt("નવી habit name લખો:", habit.name);
  if (newName === null) return;

  const trimmed = newName.trim();
  if (!trimmed) {
    alert("Habit name ખાલી ન રાખો.");
    return;
  }

  habit.name = trimmed;
  saveHabits(habits);
  render();
  renderAnalytics();
  renderCalendar();
}

function getFilteredHabits() {
  const allHabits = getHabits();
  const selectedDate = getTodayDate();
  const selectedCategory = filterCategory.value;

  let result = allHabits.filter((h) => h.createdDate === selectedDate);

  if (selectedCategory !== "All") {
    result = result.filter((h) => h.category === selectedCategory);
  }

  return result;
}

function renderHabits() {
  const habits = getFilteredHabits();
  habitList.innerHTML = "";

  if (habits.length === 0) {
    habitList.innerHTML = `<li>No habits found for selected date.</li>`;
    return;
  }

  habits.forEach((h) => {
    const li = document.createElement("li");

    li.innerHTML = `
      <div class="habit-row">
        <div class="habit-name ${h.done ? "habit-done" : ""}">
          ${h.name}
        </div>

        <div class="habit-actions">
          <button class="done-btn" onclick="toggleHabit(${h.id})">
            ${h.done ? "Undo" : "Done"}
          </button>
          <button class="edit-btn" onclick="editHabit(${h.id})">Edit</button>
          <button class="delete-btn" onclick="deleteHabit(${h.id})">Delete</button>
        </div>
      </div>

      <div class="habit-time">
        Category: ${h.category}<br>
        Added on: ${h.createdDate}<br>
        Reminder: ${h.reminder || "No reminder"}<br>
        ${h.completedAt ? `Completed on: ${formatDateTime(h.completedAt)}` : "Status: Pending"}
      </div>
    `;

    habitList.appendChild(li);
  });
}

function calculateBestStreak() {
  const habits = getHabits();
  const completedDates = [...new Set(habits.filter((h) => h.done).map((h) => h.createdDate))].sort();

  if (completedDates.length === 0) return 0;

  let maxStreak = 1;
  let currentStreak = 1;

  for (let i = 1; i < completedDates.length; i++) {
    const prev = new Date(completedDates[i - 1]);
    const curr = new Date(completedDates[i]);
    const diff = Math.round((curr - prev) / (1000 * 60 * 60 * 24));

    if (diff === 1) {
      currentStreak++;
      if (currentStreak > maxStreak) maxStreak = currentStreak;
    } else if (diff !== 0) {
      currentStreak = 1;
    }
  }

  return maxStreak;
}

function updateStats() {
  const habits = getFilteredHabits();
  const completed = habits.filter((h) => h.done).length;
  const pending = habits.length - completed;
  const percent = habits.length ? Math.round((completed / habits.length) * 100) : 0;

  totalHabits.textContent = habits.length;
  completedHabits.textContent = completed;
  pendingHabits.textContent = pending;
  successRate.textContent = percent + "%";
  bestStreak.textContent = calculateBestStreak();

  progressFill.style.width = percent + "%";
  progressText.textContent = percent + "%";
}

/* ---------- DASHBOARD CHART ---------- */
function getLegendTextColor() {
  return document.documentElement.getAttribute("data-theme") === "light" ? "#0f172a" : "#ffffff";
}

function getGridColor() {
  return document.documentElement.getAttribute("data-theme") === "light"
    ? "rgba(15,23,42,0.08)"
    : "rgba(255,255,255,0.08)";
}

function renderChart() {
  const habits = getFilteredHabits();
  const completed = habits.filter((h) => h.done).length;
  const pending = habits.length - completed;
  const percent = habits.length ? Math.round((completed / habits.length) * 100) : 0;
  const textColor = getLegendTextColor();

  const ctx = document.getElementById("habitChart").getContext("2d");

  if (habitChart) habitChart.destroy();

  const centerTextPlugin = {
    id: "centerTextPlugin",
    beforeDraw(chart) {
      const { width, height, ctx } = chart;
      ctx.save();
      ctx.font = "bold 28px Arial";
      ctx.fillStyle = textColor;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(percent + "%", width / 2, height / 2 - 10);

      ctx.font = "14px Arial";
      ctx.fillStyle = textColor;
      ctx.fillText("Completed", width / 2, height / 2 + 18);
      ctx.restore();
    }
  };

  habitChart = new Chart(ctx, {
    type: "doughnut",
    data: {
      labels: ["Completed", "Pending"],
      datasets: [{
        data: [completed, pending],
        backgroundColor: ["#22c55e", "#3b82f6"],
        borderColor: ["rgba(255,255,255,0.15)", "rgba(255,255,255,0.15)"],
        borderWidth: 3,
        hoverOffset: 8,
        cutout: "72%"
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "bottom",
          labels: {
            color: textColor,
            usePointStyle: true,
            padding: 20
          }
        }
      }
    },
    plugins: [centerTextPlugin]
  });
}

/* ---------- ANALYTICS ---------- */
function getLast7DaysData() {
  const habits = getHabits();
  const labels = [];
  const totals = [];
  const completions = [];

  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateKey = d.toISOString().split("T")[0];

    labels.push(formatShortDate(dateKey));

    const dayHabits = habits.filter((h) => h.createdDate === dateKey);
    const completed = dayHabits.filter((h) => h.done).length;

    totals.push(dayHabits.length);
    completions.push(completed);
  }

  return { labels, totals, completions };
}

function renderAnalyticsDoughnutChart() {
  const habits = getHabits();
  const completed = habits.filter((h) => h.done).length;
  const pending = habits.length - completed;
  const textColor = getLegendTextColor();

  const ctx = document.getElementById("analyticsDoughnutChart").getContext("2d");

  if (analyticsDoughnutChart) analyticsDoughnutChart.destroy();

  analyticsDoughnutChart = new Chart(ctx, {
    type: "doughnut",
    data: {
      labels: ["Completed", "Pending"],
      datasets: [{
        data: [completed, pending],
        backgroundColor: ["#22c55e", "#f59e0b"],
        borderWidth: 3,
        borderColor: ["rgba(255,255,255,0.15)", "rgba(255,255,255,0.15)"],
        cutout: "68%"
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "bottom",
          labels: {
            color: textColor,
            usePointStyle: true,
            padding: 18
          }
        }
      }
    }
  });
}

function renderAnalyticsBarChart() {
  const { labels, completions } = getLast7DaysData();
  const textColor = getLegendTextColor();

  const ctx = document.getElementById("analyticsBarChart").getContext("2d");

  if (analyticsBarChart) analyticsBarChart.destroy();

  analyticsBarChart = new Chart(ctx, {
    type: "bar",
    data: {
      labels,
      datasets: [{
        label: "Completed Habits",
        data: completions,
        backgroundColor: "rgba(59,130,246,0.85)",
        borderRadius: 12,
        borderSkipped: false
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: { color: textColor }
        }
      },
      scales: {
        x: {
          ticks: { color: textColor },
          grid: { display: false }
        },
        y: {
          beginAtZero: true,
          ticks: { color: textColor, stepSize: 1 },
          grid: { color: getGridColor() }
        }
      }
    }
  });
}

function renderAnalyticsLineChart() {
  const { labels, totals, completions } = getLast7DaysData();
  const pending = totals.map((t, i) => t - completions[i]);
  const textColor = getLegendTextColor();

  const ctx = document.getElementById("analyticsLineChart").getContext("2d");

  if (analyticsLineChart) analyticsLineChart.destroy();

  analyticsLineChart = new Chart(ctx, {
    type: "line",
    data: {
      labels,
      datasets: [
        {
          label: "Completed",
          data: completions,
          borderColor: "#22c55e",
          backgroundColor: "rgba(34,197,94,0.18)",
          fill: false,
          tension: 0.35
        },
        {
          label: "Pending",
          data: pending,
          borderColor: "#ef4444",
          backgroundColor: "rgba(239,68,68,0.18)",
          fill: false,
          tension: 0.35
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: { color: textColor }
        }
      },
      scales: {
        x: {
          ticks: { color: textColor },
          grid: { display: false }
        },
        y: {
          beginAtZero: true,
          ticks: { color: textColor, stepSize: 1 },
          grid: { color: getGridColor() }
        }
      }
    }
  });
}

function renderRecentActivity() {
  const habits = [...getHabits()].sort((a, b) => {
    const aTime = new Date(a.completedAt || a.createdDate).getTime();
    const bTime = new Date(b.completedAt || b.createdDate).getTime();
    return bTime - aTime;
  });

  recentActivityList.innerHTML = "";

  if (habits.length === 0) {
    recentActivityList.innerHTML = `<div class="empty-state">હજુ સુધી કોઈ activity નથી.</div>`;
    return;
  }

  habits.slice(0, 8).forEach((habit) => {
    const div = document.createElement("div");
    div.className = "activity-item";

    div.innerHTML = `
      <strong>${habit.name}</strong>
      <div class="activity-meta">
        Category: ${habit.category}<br>
        Added: ${habit.createdDate}<br>
        Status: ${habit.done ? "Completed" : "Pending"}<br>
        Reminder: ${habit.reminder || "No reminder"}<br>
        ${habit.completedAt ? `Completed At: ${formatDateTime(habit.completedAt)}` : ""}
      </div>
    `;

    recentActivityList.appendChild(div);
  });
}

function renderAnalytics() {
  renderAnalyticsDoughnutChart();
  renderAnalyticsBarChart();
  renderAnalyticsLineChart();
  renderRecentActivity();
}

/* ---------- CALENDAR ---------- */
function getHabitsByDate(dateKey) {
  return getHabits().filter((h) => h.createdDate === dateKey);
}

function renderCalendarDaySummary(dateKey) {
  const habits = getHabitsByDate(dateKey);
  if (habits.length === 0) {
    calendarDaySummary.innerHTML = `Selected Date: <strong>${dateKey}</strong><br>કોઈ habit નથી.`;
    return;
  }

  const completed = habits.filter((h) => h.done).length;
  const pending = habits.length - completed;

  calendarDaySummary.innerHTML = `
    <strong>${dateKey}</strong><br>
    Total Habits: ${habits.length}<br>
    Completed: ${completed}<br>
    Pending: ${pending}<br><br>
    ${habits.map((h) => `• ${h.name} (${h.category}) - ${h.done ? "Done" : "Pending"}`).join("<br>")}
  `;
}

function renderCalendar() {
  const year = calendarDate.getFullYear();
  const month = calendarDate.getMonth();

  calendarMonthTitle.textContent = calendarDate.toLocaleDateString(undefined, {
    month: "long",
    year: "numeric"
  });

  calendarGrid.innerHTML = "";

  const firstDay = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();

  for (let i = 0; i < firstDay; i++) {
    const empty = document.createElement("div");
    empty.className = "calendar-day empty";
    calendarGrid.appendChild(empty);
  }

  for (let day = 1; day <= totalDays; day++) {
    const dateObj = new Date(year, month, day);
    const dateKey = getDateKey(dateObj);
    const dayHabits = getHabitsByDate(dateKey);
    const completed = dayHabits.filter((h) => h.done).length;

    const dayEl = document.createElement("div");
    dayEl.className = "calendar-day";
    dayEl.innerHTML = `
      <div class="calendar-day-number">${day}</div>
      <div class="calendar-badges">
        ${dayHabits.length ? `<span class="badge badge-blue">T:${dayHabits.length}</span>` : ""}
        ${completed ? `<span class="badge badge-green">C:${completed}</span>` : ""}
      </div>
    `;

    dayEl.addEventListener("click", () => {
      renderCalendarDaySummary(dateKey);
    });

    calendarGrid.appendChild(dayEl);
  }
}

prevMonthBtn.addEventListener("click", () => {
  calendarDate.setMonth(calendarDate.getMonth() - 1);
  renderCalendar();
});

nextMonthBtn.addEventListener("click", () => {
  calendarDate.setMonth(calendarDate.getMonth() + 1);
  renderCalendar();
});

/* ---------- RENDER ---------- */
function render() {
  renderHabits();
  updateStats();
  renderChart();
}

// selectedDate is locked to today, so no change listener needed.

filterCategory.addEventListener("change", () => {
  render();
});

/* ---------- AUTO LOGIN ---------- */
window.toggleHabit = toggleHabit;
window.deleteHabit = deleteHabit;
window.editHabit = editHabit;

window.addEventListener("load", () => {
  applyTheme("dark");
  updateLiveClock();

  const savedUser = getCurrentUser();
  if (savedUser) {
    currentUser = savedUser;
    openApp();
  }
});