const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000/api";

const state = {
  token: localStorage.getItem("token") || "",
  user: JSON.parse(localStorage.getItem("user") || "null"),
  allTasks: [],
  filteredTasks: [],
  activityHistory: [],
  calendarAnchor: new Date(),
  selectedDateKey: "",
  currentPage: "tasks"
};

const authSection = document.getElementById("authSection");
const todoSection = document.getElementById("todoSection");
const taskPageSection = document.getElementById("taskPageSection");
const calendarPageSection = document.getElementById("calendarPageSection");
const settingsPageSection = document.getElementById("settingsPageSection");
const menuToggleBtn = document.getElementById("menuToggleBtn");
const navMenu = document.getElementById("navMenu");
const railDashboardBtn = document.getElementById("railDashboardBtn");
const railAddTaskBtn = document.getElementById("railAddTaskBtn");
const railNotesBtn = document.getElementById("railNotesBtn");
const railPeopleBtn = document.getElementById("railPeopleBtn");
const railAnalyticsBtn = document.getElementById("railAnalyticsBtn");
const railTimerBtn = document.getElementById("railTimerBtn");
const railCalendarBtn = document.getElementById("railCalendarBtn");
const navHistoryBtn = document.getElementById("navHistoryBtn");
const navCalendarBtn = document.getElementById("navCalendarBtn");
const navSettingsBtn = document.getElementById("navSettingsBtn");
const navLoginDetails = document.getElementById("navLoginDetails");
const currentViewLabel = document.getElementById("currentViewLabel");
const historyPanel = document.getElementById("historyPanel");
const focusAddTaskBtn = document.getElementById("focusAddTaskBtn");
const greetingName = document.getElementById("greetingName");
const pendingTasksHeadline = document.getElementById("pendingTasksHeadline");
const progressLabel = document.getElementById("progressLabel");
const progressPercent = document.getElementById("progressPercent");
const progressFill = document.getElementById("progressFill");
const averageRatingValue = document.getElementById("averageRatingValue");
const doneWeekCount = document.getElementById("doneWeekCount");
const sidebarUserName = document.querySelector(".sidebar-user-name");
const allTasksCount = document.getElementById("allTasksCount");
const pendingTasksCount = document.getElementById("pendingTasksCount");
const completedTasksCount = document.getElementById("completedTasksCount");

const authForm = document.getElementById("authForm");
const registerBtn = document.getElementById("registerBtn");
const logoutBtn = document.getElementById("logoutBtn");
const themeToggleBtn = document.getElementById("themeToggleBtn");
const taskForm = document.getElementById("taskForm");
const taskTitleInput = document.getElementById("taskTitle");
const taskCategoryInput = document.getElementById("taskCategory");
const taskDateInput = document.getElementById("taskDate");
const taskList = document.getElementById("taskList");
const savingIndicator = document.getElementById("savingIndicator");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const statusFilter = document.getElementById("statusFilter");
const sortByDate = document.getElementById("sortByDate");
const ratingFilter = document.getElementById("ratingFilter");
const utilitySearchBtn = document.getElementById("utilitySearchBtn");
const utilityCopyBtn = document.getElementById("utilityCopyBtn");
const utilityMenuBtn = document.getElementById("utilityMenuBtn");
const toast = document.getElementById("toast");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");
const historyList = document.getElementById("historyList");
const settingsForm = document.getElementById("settingsForm");
const settingsUsernameInput = document.getElementById("settingsUsername");
const settingsEmailInput = document.getElementById("settingsEmail");
const settingsPhoneInput = document.getElementById("settingsPhone");
const settingsCreatedAtInput = document.getElementById("settingsCreatedAt");
const settingsLogoutBtn = document.getElementById("settingsLogoutBtn");
const settingsAvatar = document.getElementById("settingsAvatar");
const settingsAvatarImage = document.getElementById("settingsAvatarImage");
const settingsDisplayName = document.getElementById("settingsDisplayName");
const settingsMeta = document.getElementById("settingsMeta");
const settingsPhotoInput = document.getElementById("settingsPhotoInput");
const settingsPhotoBtn = document.getElementById("settingsPhotoBtn");
const settingsPhotoRemoveBtn = document.getElementById("settingsPhotoRemoveBtn");
const allTasksFilterBtn = document.getElementById("allTasksFilterBtn");
const pendingTasksFilterBtn = document.getElementById("pendingTasksFilterBtn");
const completedTasksFilterBtn = document.getElementById("completedTasksFilterBtn");

const prevMonthBtn = document.getElementById("prevMonthBtn");
const nextMonthBtn = document.getElementById("nextMonthBtn");
const goTodayBtn = document.getElementById("goTodayBtn");
const clearDateBtn = document.getElementById("clearDateBtn");
const calendarMonthSelect = document.getElementById("calendarMonthSelect");
const calendarYearSelect = document.getElementById("calendarYearSelect");
const calendarMonthLabel = document.getElementById("calendarMonthLabel");
const calendarGrid = document.getElementById("calendarGrid");
const calendarSelectedLabel = document.getElementById("calendarSelectedLabel");
const calendarTaskList = document.getElementById("calendarTaskList");
const activeDateLabel = document.getElementById("activeDateLabel");

let debounceTimer = null;

function getProfilePhotoKey() {
  if (!state.user) {
    return null;
  }

  if (state.user.id !== undefined && state.user.id !== null) {
    return `profilePhoto:${state.user.id}`;
  }

  return `profilePhoto:${String(state.user.username || "anonymous").toLowerCase()}`;
}

function getSavedProfilePhoto() {
  const key = getProfilePhotoKey();
  if (!key) {
    return "";
  }
  return localStorage.getItem(key) || "";
}

function saveProfilePhoto(dataUrl) {
  const key = getProfilePhotoKey();
  if (!key) {
    return;
  }
  if (dataUrl) {
    localStorage.setItem(key, dataUrl);
  } else {
    localStorage.removeItem(key);
  }
}

function renderProfileAvatar(photoDataUrl) {
  if (!settingsAvatar || !settingsAvatarImage) {
    return;
  }

  const hasPhoto = Boolean(photoDataUrl);
  settingsAvatarImage.classList.toggle("hidden", !hasPhoto);
  settingsAvatar.classList.toggle("hidden", hasPhoto);

  if (hasPhoto) {
    settingsAvatarImage.src = photoDataUrl;
  } else {
    settingsAvatarImage.removeAttribute("src");
  }
}

function parseApiDate(value) {
  if (!value) {
    return new Date();
  }

  if (typeof value === "string") {
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return new Date(`${value}T00:00:00`);
    }

    if (value.includes(" ") && !value.includes("T")) {
      // SQLite CURRENT_TIMESTAMP returns UTC as "YYYY-MM-DD HH:MM:SS".
      return new Date(value.replace(" ", "T") + "Z");
    }
  }

  return new Date(value);
}

function formatApiDateTime(value) {
  const parsed = parseApiDate(value);
  if (Number.isNaN(parsed.getTime())) {
    return String(value || "");
  }
  return parsed.toLocaleString();
}

function formatApiTime(value) {
  const parsed = parseApiDate(value);
  if (Number.isNaN(parsed.getTime())) {
    return String(value || "");
  }
  return parsed.toLocaleTimeString();
}

function applyTheme(theme) {
  const isDark = theme === "dark";
  document.body.classList.toggle("dark-theme", isDark);
  themeToggleBtn.textContent = isDark ? "☀" : "🌙";
  themeToggleBtn.title = isDark ? "Switch to light theme" : "Switch to dark theme";
  themeToggleBtn.setAttribute("aria-label", themeToggleBtn.title);
  localStorage.setItem("theme", isDark ? "dark" : "light");
}

function initializeTheme() {
  const savedTheme = localStorage.getItem("theme") || "light";
  applyTheme(savedTheme);
}

function getHistoryStorageKey() {
  if (!state.user) {
    return null;
  }

  if (state.user.id !== undefined && state.user.id !== null) {
    return `activityHistory:${state.user.id}`;
  }

  return `activityHistory:${String(state.user.username || "anonymous").toLowerCase()}`;
}

function loadHistoryForCurrentUser() {
  const key = getHistoryStorageKey();
  if (!key) {
    state.activityHistory = [];
    renderHistory();
    return;
  }

  state.activityHistory = JSON.parse(localStorage.getItem(key) || "[]");
  renderHistory();
}

function saveHistory() {
  const key = getHistoryStorageKey();
  if (!key) {
    return;
  }
  localStorage.setItem(key, JSON.stringify(state.activityHistory));
}

function addHistoryItem(message) {
  if (!state.user) {
    return;
  }

  const timestamp = new Date().toLocaleString();
  state.activityHistory.unshift(`${timestamp} - ${message}`);
  state.activityHistory = state.activityHistory.slice(0, 40);
  saveHistory();
  renderHistory();
}

function updateSidebarFilterActiveState() {
  if (!allTasksFilterBtn || !pendingTasksFilterBtn || !completedTasksFilterBtn) {
    return;
  }

  allTasksFilterBtn.classList.toggle("active", statusFilter.value === "all");
  pendingTasksFilterBtn.classList.toggle("active", statusFilter.value === "pending");
  completedTasksFilterBtn.classList.toggle("active", statusFilter.value === "completed");
}

function renderHistory() {
  historyList.innerHTML = "";
  if (!state.activityHistory.length) {
    historyList.innerHTML = "<li>No history yet.</li>";
    return;
  }

  for (const item of state.activityHistory) {
    const li = document.createElement("li");
    li.textContent = item;
    historyList.appendChild(li);
  }
}

function toDateKey(dateValue) {
  const date = parseApiDate(dateValue);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDateLabel(dateKey) {
  return new Date(`${dateKey}T00:00:00`).toDateString();
}

function getTaskDateKey(task) {
  return task.scheduled_for || toDateKey(task.created_at);
}

function setTaskDateDefaults() {
  const today = toDateKey(new Date());
  taskDateInput.min = today;
  if (!taskDateInput.value) {
    taskDateInput.value = today;
  }
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.remove("hidden");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.add("hidden"), 2600);
}

function setSaving(isSaving) {
  savingIndicator.classList.toggle("hidden", !isSaving);
}

function getDashboardMetrics() {
  const total = state.allTasks.length;
  const completed = state.allTasks.filter((task) => task.is_completed).length;
  const pending = total - completed;
  const totalRating = state.allTasks.reduce((sum, task) => sum + Number(task.rating || 0), 0);
  const averageRating = total ? totalRating / total : 0;

  const now = new Date();
  const oneWeekAgo = new Date(now);
  oneWeekAgo.setDate(now.getDate() - 7);

  const doneThisWeek = state.allTasks.filter((task) => {
    if (!task.is_completed) {
      return false;
    }
    const createdAt = parseApiDate(task.created_at);
    return createdAt >= oneWeekAgo;
  }).length;

  const percent = total ? Math.round((completed / total) * 100) : 0;

  return {
    total,
    completed,
    pending,
    doneThisWeek,
    percent,
    averageRating
  };
}

function renderDashboardSummary() {
  const metrics = getDashboardMetrics();

  if (pendingTasksHeadline) {
    pendingTasksHeadline.textContent = String(metrics.pending);
  }

  if (progressLabel) {
    progressLabel.textContent = `${metrics.completed} of ${metrics.total} tasks completed`;
  }

  if (progressPercent) {
    progressPercent.textContent = `${metrics.percent}%`;
  }

  if (progressFill) {
    progressFill.style.width = `${metrics.percent}%`;
  }

  if (averageRatingValue) {
    averageRatingValue.textContent = metrics.averageRating.toFixed(1);
  }

  if (doneWeekCount) {
    doneWeekCount.textContent = String(metrics.doneThisWeek);
  }

  if (allTasksCount) {
    allTasksCount.textContent = String(metrics.total);
  }

  if (pendingTasksCount) {
    pendingTasksCount.textContent = String(metrics.pending);
  }

  if (completedTasksCount) {
    completedTasksCount.textContent = String(metrics.completed);
  }
}

function setLoggedInUi() {
  const isLoggedIn = Boolean(state.token);
  authSection.classList.toggle("hidden", isLoggedIn);
  todoSection.classList.toggle("hidden", !isLoggedIn);

  if (isLoggedIn) {
    window.scrollTo(0, 0);
    navLoginDetails.textContent = `Login: ${state.user?.username || "User"}`;
    if (sidebarUserName) {
      sidebarUserName.textContent = state.user?.username || "TaskForge User";
    }
    if (greetingName) {
      greetingName.textContent = state.user?.username || "User";
    }
    renderSettingsProfile();
    loadHistoryForCurrentUser();
    setTaskDateDefaults();
    showPage(getPageFromHash(), { syncHash: false });
  } else {
    navLoginDetails.textContent = "Login details";
    if (sidebarUserName) {
      sidebarUserName.textContent = "TaskForge User";
    }
    if (greetingName) {
      greetingName.textContent = "User";
    }
    state.activityHistory = [];
    renderHistory();
  }
}

function getPageFromHash() {
  if (window.location.hash === "#calendar") {
    return "calendar";
  }
  if (window.location.hash === "#settings") {
    return "settings";
  }
  return "tasks";
}

function showPage(page, options = {}) {
  const { syncHash = true } = options;
  state.currentPage = page;
  const taskPage = page === "tasks";
  const calendarPage = page === "calendar";
  const settingsPage = page === "settings";

  taskPageSection.classList.toggle("hidden", !taskPage);
  calendarPageSection.classList.toggle("hidden", !calendarPage);
  settingsPageSection.classList.toggle("hidden", !settingsPage);

  currentViewLabel.textContent = taskPage
    ? "Current view: Task List"
    : calendarPage
      ? "Current view: Task Calendar"
      : "Current view: Settings";
  if (navMenu) {
    navMenu.classList.add("hidden");
  }

  addHistoryItem(
    taskPage
      ? "Opened Task List view"
      : calendarPage
        ? "Opened Task Calendar view"
        : "Opened Settings view"
  );

  if (syncHash) {
    const nextHash = taskPage ? "#tasks" : calendarPage ? "#calendar" : "#settings";
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
  }
}

function renderSettingsProfile() {
  if (!settingsForm || !state.user) {
    return;
  }

  const sourceName = String(state.user.username || "TaskForge").trim();
  const words = sourceName.split(/\s+/).filter(Boolean);
  const initials = words.length > 1
    ? `${words[0][0]}${words[1][0]}`
    : sourceName.slice(0, 2);

  settingsUsernameInput.value = state.user.username || "";
  settingsEmailInput.value = state.user.email || "";
  settingsPhoneInput.value = state.user.phone || "";
  settingsCreatedAtInput.value = state.user.created_at
    ? formatApiDateTime(state.user.created_at)
    : "-";

  if (settingsAvatar) {
    settingsAvatar.textContent = initials.toUpperCase();
  }

  renderProfileAvatar(getSavedProfilePhoto());

  if (settingsDisplayName) {
    settingsDisplayName.textContent = state.user.username || "TaskForge User";
  }

  if (settingsMeta) {
    const email = state.user.email || "No email";
    const phone = state.user.phone || "No phone";
    settingsMeta.textContent = `${email} • ${phone}`;
  }
}

async function syncCurrentUserProfile() {
  if (!state.token) {
    return;
  }

  try {
    const data = await request("/auth/me");
    state.user = data.user;
    localStorage.setItem("user", JSON.stringify(state.user));
    navLoginDetails.textContent = `Login: ${state.user?.username || "User"}`;
    if (sidebarUserName) {
      sidebarUserName.textContent = state.user?.username || "TaskForge User";
    }
    if (greetingName) {
      greetingName.textContent = state.user?.username || "User";
    }
    renderSettingsProfile();
  } catch (_error) {
    // Keep app usable even if profile refresh fails.
  }
}

function performLogout() {
  addHistoryItem("Logged out");

  state.token = "";
  state.user = null;
  state.allTasks = [];
  state.filteredTasks = [];
  state.selectedDateKey = "";
  state.calendarAnchor = new Date();
  state.currentPage = "tasks";

  localStorage.removeItem("token");
  localStorage.removeItem("user");

  taskList.innerHTML = "";
  calendarGrid.innerHTML = "";
  calendarTaskList.innerHTML = "";
  calendarSelectedLabel.textContent = "Select a date";
  calendarMonthLabel.textContent = "";
  activeDateLabel.classList.add("hidden");
  activeDateLabel.textContent = "";

  setLoggedInUi();
}

function initializeCalendarNavigation() {
  if (!calendarMonthSelect.options.length) {
    for (let month = 0; month < 12; month += 1) {
      const option = document.createElement("option");
      option.value = String(month);
      option.textContent = new Date(2000, month, 1).toLocaleString(undefined, { month: "long" });
      calendarMonthSelect.appendChild(option);
    }
  }

  if (!calendarYearSelect.options.length) {
    const currentYear = new Date().getFullYear();
    for (let year = currentYear - 5; year <= currentYear + 5; year += 1) {
      const option = document.createElement("option");
      option.value = String(year);
      option.textContent = String(year);
      calendarYearSelect.appendChild(option);
    }
  }
}

function syncCalendarNavigation() {
  calendarMonthSelect.value = String(state.calendarAnchor.getMonth());

  const anchorYear = state.calendarAnchor.getFullYear();
  const hasYear = [...calendarYearSelect.options].some((option) => Number(option.value) === anchorYear);
  if (!hasYear) {
    const option = document.createElement("option");
    option.value = String(anchorYear);
    option.textContent = String(anchorYear);
    calendarYearSelect.appendChild(option);
  }

  calendarYearSelect.value = String(anchorYear);
}

function getCalendarTasksByDate() {
  const grouped = new Map();
  for (const task of state.allTasks) {
    const key = getTaskDateKey(task);
    const existing = grouped.get(key) || [];
    existing.push(task);
    grouped.set(key, existing);
  }
  return grouped;
}

function renderCalendarDetail() {
  calendarTaskList.innerHTML = "";
  if (!state.selectedDateKey) {
    calendarSelectedLabel.textContent = "Select a date";
    return;
  }

  const items = state.allTasks
    .filter((task) => getTaskDateKey(task) === state.selectedDateKey)
    .sort((a, b) => parseApiDate(a.created_at).getTime() - parseApiDate(b.created_at).getTime());

  calendarSelectedLabel.textContent = `Tasks planned for ${formatDateLabel(state.selectedDateKey)}`;

  if (!items.length) {
    calendarTaskList.innerHTML = "<li>No task for this date.</li>";
    return;
  }

  for (const task of items) {
    const li = document.createElement("li");
    const when = task.scheduled_for ? `planned ${task.scheduled_for}` : `created ${formatApiTime(task.created_at)}`;
    li.textContent = `${task.title} (${when})`;
    calendarTaskList.appendChild(li);
  }
}

function renderCalendar() {
  calendarGrid.innerHTML = "";

  const year = state.calendarAnchor.getFullYear();
  const month = state.calendarAnchor.getMonth();
  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startOffset = firstDay.getDay();

  calendarMonthLabel.textContent = state.calendarAnchor.toLocaleString(undefined, {
    month: "long",
    year: "numeric"
  });
  syncCalendarNavigation();

  const tasksByDate = getCalendarTasksByDate();

  for (let i = 0; i < startOffset; i += 1) {
    const empty = document.createElement("div");
    empty.className = "calendar-empty";
    calendarGrid.appendChild(empty);
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const cellDate = new Date(year, month, day);
    const key = toDateKey(cellDate);
    const tasks = tasksByDate.get(key) || [];

    const button = document.createElement("button");
    button.type = "button";
    button.className = "calendar-day";
    if (tasks.length) {
      button.classList.add("has-tasks");
    }
    if (state.selectedDateKey === key) {
      button.classList.add("selected");
    }

    button.textContent = String(day);
    button.addEventListener("click", () => {
      state.selectedDateKey = key;
      showPage("tasks");
      renderVisibleTasks();
      renderCalendar();
      renderCalendarDetail();
    });

    if (tasks.length) {
      const count = document.createElement("span");
      count.className = "calendar-count";
      count.textContent = String(tasks.length);
      button.appendChild(count);
    }

    calendarGrid.appendChild(button);
  }

  renderCalendarDetail();
}

async function request(path, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {})
  };

  if (state.token) {
    headers.Authorization = `Bearer ${state.token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers
  });

  let payload = {};
  try {
    payload = await response.json();
  } catch (_e) {
    payload = {};
  }

  if (!response.ok) {
    throw new Error(payload.message || "Request failed");
  }

  return payload;
}

function renderTasks(tasks) {
  taskList.innerHTML = "";
  if (!tasks.length) {
    taskList.innerHTML = "<li class='task-item'>No tasks found.</li>";
    return;
  }

  for (const task of tasks) {
    const li = document.createElement("li");
    li.className = "task-item";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-check";
    checkbox.checked = task.is_completed;
    checkbox.addEventListener("change", () => updateTask(task.id, { is_completed: checkbox.checked }));

    const content = document.createElement("div");
    content.className = "task-content";

    const title = document.createElement("span");
    title.className = `task-title ${task.is_completed ? "done" : ""}`;
    title.textContent = task.title;

    const subtitle = document.createElement("span");
    subtitle.className = "task-subtitle";
    subtitle.textContent = task.is_completed ? "Task completed" : "Focus on this task";

    const ratingWrap = document.createElement("div");
    ratingWrap.className = "task-rating";

    const currentRating = Number.isInteger(task.rating) ? task.rating : Number(task.rating || 0);
    for (let i = 1; i <= 5; i += 1) {
      const starBtn = document.createElement("button");
      starBtn.type = "button";
      starBtn.className = `rating-star ${i <= currentRating ? "active" : ""}`;
      starBtn.textContent = "★";
      starBtn.title = `Rate ${i} star${i === 1 ? "" : "s"}`;
      starBtn.addEventListener("click", async () => {
        await updateTask(task.id, { rating: i });
      });
      ratingWrap.appendChild(starBtn);
    }

    const category = document.createElement("span");
    category.className = "task-category";
    category.textContent = task.category || "General";

    const dateChip = document.createElement("span");
    dateChip.className = "task-time";
    dateChip.textContent = task.scheduled_for || toDateKey(task.created_at);

    const editBtn = document.createElement("button");
    editBtn.className = "icon-btn";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", async () => {
      const newTitle = prompt("Update task title:", task.title);
      if (newTitle === null) {
        return;
      }

      const suggestedDate = task.scheduled_for || toDateKey(new Date());
      const newDate = prompt("Update planned date (YYYY-MM-DD):", suggestedDate);
      if (newDate === null) {
        return;
      }

      const newCategory = prompt("Update category:", task.category || "General");
      if (newCategory === null) {
        return;
      }

      await updateTask(task.id, {
        title: newTitle,
        category: newCategory,
        scheduled_for: newDate
      });
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "icon-btn delete";
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", async () => {
      setSaving(true);
      try {
        await request(`/tasks/${task.id}`, { method: "DELETE" });
        addHistoryItem(`Deleted task \"${task.title}\"`);
        await loadTasks();
      } catch (error) {
        showToast(error.message);
      } finally {
        setSaving(false);
      }
    });

    const badges = document.createElement("div");
    badges.className = "task-badges";
    badges.append(category, dateChip);

    const actions = document.createElement("div");
    actions.className = "task-actions";
    actions.append(editBtn, deleteBtn);

    content.append(title);
    li.append(checkbox, content, subtitle, ratingWrap, badges, actions);
    taskList.appendChild(li);
  }
}

function renderVisibleTasks() {
  const items = state.selectedDateKey
    ? state.filteredTasks.filter((task) => getTaskDateKey(task) === state.selectedDateKey)
    : state.filteredTasks;

  if (state.selectedDateKey) {
    activeDateLabel.classList.remove("hidden");
    activeDateLabel.textContent = `Showing tasks for ${formatDateLabel(state.selectedDateKey)}`;
  } else {
    activeDateLabel.classList.add("hidden");
    activeDateLabel.textContent = "";
  }

  renderTasks(items);
  renderDashboardSummary();
  updateSidebarFilterActiveState();
}

function buildQuery() {
  const params = new URLSearchParams();

  if (searchInput.value.trim()) {
    params.set("search", searchInput.value.trim());
  }

  if (statusFilter.value === "completed") {
    params.set("completed", "true");
  }

  if (statusFilter.value === "pending") {
    params.set("completed", "false");
  }

  if (categoryFilter.value) {
    params.set("category", categoryFilter.value);
  }

  if (ratingFilter && Number(ratingFilter.value) > 0) {
    params.set("rating_gte", ratingFilter.value);
  }

  params.set("sort", sortByDate.value);
  return `?${params.toString()}`;
}

async function loadTasks() {
  if (!state.token) {
    return;
  }

  setSaving(true);
  try {
    const [filteredTasks, allTasks] = await Promise.all([
      request(`/tasks${buildQuery()}`),
      request("/tasks?sort=desc")
    ]);

    state.filteredTasks = filteredTasks;
    state.allTasks = allTasks;

    renderVisibleTasks();
    renderCalendar();
  } catch (error) {
    showToast(error.message.includes("Failed to fetch") ? "Server unavailable" : error.message);
  } finally {
    setSaving(false);
  }
}

async function updateTask(id, payload) {
  setSaving(true);
  try {
    await request(`/tasks/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload)
    });
    addHistoryItem("Updated a task");
    await loadTasks();
  } catch (error) {
    showToast(error.message);
  } finally {
    setSaving(false);
  }
}

authForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;

  setSaving(true);
  try {
    const data = await request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ identifier: username, password })
    });

    state.token = data.token;
    state.user = data.user;
    localStorage.setItem("token", state.token);
    localStorage.setItem("user", JSON.stringify(state.user));
    setLoggedInUi();
    await syncCurrentUserProfile();
    await loadTasks();
  } catch (error) {
    showToast(error.message);
  } finally {
    setSaving(false);
  }
});

if (registerBtn) {
  registerBtn.addEventListener("click", async () => {
    const username = document.getElementById("username").value;
    const email = document.getElementById("email").value;
    const phone = document.getElementById("phone").value;
    const password = document.getElementById("password").value;

    setSaving(true);
    try {
      await request("/auth/register", {
        method: "POST",
        body: JSON.stringify({ username, email, phone, password })
      });
      showToast("Registration successful. Please login.");
      document.getElementById("email").value = "";
      document.getElementById("phone").value = "";
    } catch (error) {
      showToast(error.message);
    } finally {
      setSaving(false);
    }
  });
}

if (logoutBtn) {
  logoutBtn.addEventListener("click", performLogout);
}

taskForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  setSaving(true);
  try {
    await request("/tasks", {
      method: "POST",
      body: JSON.stringify({
        title: taskTitleInput.value,
        category: taskCategoryInput.value || "General",
        scheduled_for: taskDateInput.value
      })
    });

    addHistoryItem(
      `Created task \"${taskTitleInput.value}\" in ${taskCategoryInput.value || "General"} for ${taskDateInput.value}`
    );
    taskTitleInput.value = "";
    taskCategoryInput.value = "";
    setTaskDateDefaults();
    await loadTasks();
  } catch (error) {
    showToast(error.message);
  } finally {
    setSaving(false);
  }
});

function registerListeners() {
  const toggleSidebar = () => {
    if (!menuToggleBtn || !todoSection) {
      return;
    }

    const isCollapsed = todoSection.classList.toggle("sidebar-collapsed");
    menuToggleBtn.classList.toggle("active", isCollapsed);
  };

  const onFilterChange = () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      loadTasks();
    }, 260);
  };

  searchInput.addEventListener("input", onFilterChange);
  categoryFilter.addEventListener("change", onFilterChange);
  statusFilter.addEventListener("change", onFilterChange);
  sortByDate.addEventListener("change", onFilterChange);
  if (ratingFilter) {
    ratingFilter.addEventListener("change", onFilterChange);
  }

  if (allTasksFilterBtn) {
    allTasksFilterBtn.addEventListener("click", () => {
      statusFilter.value = "all";
      showPage("tasks");
      loadTasks();
    });
  }

  if (pendingTasksFilterBtn) {
    pendingTasksFilterBtn.addEventListener("click", () => {
      statusFilter.value = "pending";
      showPage("tasks");
      loadTasks();
    });
  }

  if (completedTasksFilterBtn) {
    completedTasksFilterBtn.addEventListener("click", () => {
      statusFilter.value = "completed";
      showPage("tasks");
      loadTasks();
    });
  }

  themeToggleBtn.addEventListener("click", () => {
    const isDark = document.body.classList.contains("dark-theme");
    applyTheme(isDark ? "light" : "dark");
  });

  if (focusAddTaskBtn) {
    focusAddTaskBtn.addEventListener("click", () => {
      showPage("tasks");
      taskTitleInput.focus();
    });
  }

  if (menuToggleBtn && todoSection) {
    menuToggleBtn.addEventListener("click", toggleSidebar);
  }

  if (utilityMenuBtn) {
    utilityMenuBtn.addEventListener("click", toggleSidebar);
  }

  if (utilitySearchBtn) {
    utilitySearchBtn.addEventListener("click", () => {
      showPage("tasks");
      searchInput.focus();
      addHistoryItem("Focused search field");
    });
  }

  if (utilityCopyBtn) {
    utilityCopyBtn.addEventListener("click", async () => {
      const viewText = state.currentPage === "tasks"
        ? "Task List"
        : state.currentPage === "calendar"
          ? "Task Calendar"
          : "Settings";

      try {
        await navigator.clipboard.writeText(`${window.location.origin}${window.location.pathname}${window.location.hash}`);
        showToast(`Copied ${viewText} link`);
        addHistoryItem(`Copied ${viewText} link`);
      } catch (_error) {
        showToast("Unable to copy link");
      }
    });
  }

  if (railDashboardBtn) {
    railDashboardBtn.addEventListener("click", () => {
      state.selectedDateKey = "";
      showPage("tasks");
      renderVisibleTasks();
      addHistoryItem("Opened Dashboard");
    });
  }

  if (railAddTaskBtn) {
    railAddTaskBtn.addEventListener("click", () => {
      showPage("tasks");
      taskTitleInput.focus();
      addHistoryItem("Opened Add Task");
    });
  }

  if (railNotesBtn) {
    railNotesBtn.addEventListener("click", () => {
      showPage("tasks");
      historyPanel.scrollIntoView({ behavior: "smooth", block: "start" });
      addHistoryItem("Opened Notes view");
    });
  }

  if (railPeopleBtn) {
    railPeopleBtn.addEventListener("click", () => {
      renderSettingsProfile();
      showPage("settings");
      addHistoryItem("Opened People view");
    });
  }

  if (railAnalyticsBtn) {
    railAnalyticsBtn.addEventListener("click", () => {
      showPage("tasks");
      sortByDate.value = "rating_desc";
      loadTasks();
      addHistoryItem("Opened Analytics view");
      showToast("Showing highest rated tasks");
    });
  }

  if (railTimerBtn) {
    railTimerBtn.addEventListener("click", () => {
      showPage("tasks");
      showToast("Focus timer panel is coming soon");
      addHistoryItem("Opened Timer view");
    });
  }

  if (railCalendarBtn) {
    railCalendarBtn.addEventListener("click", () => {
      showPage("calendar");
      addHistoryItem("Opened Calendar view");
    });
  }

  navHistoryBtn.addEventListener("click", () => {
    showPage("tasks");
    historyPanel.scrollIntoView({ behavior: "smooth", block: "start" });
    addHistoryItem("Opened Activity History");
  });

  navCalendarBtn.addEventListener("click", () => {
    showPage("calendar");
  });

  if (navSettingsBtn) {
    navSettingsBtn.addEventListener("click", () => {
      renderSettingsProfile();
      showPage("settings");
    });
  }

  if (settingsForm) {
    settingsForm.addEventListener("submit", async (event) => {
      event.preventDefault();

      setSaving(true);
      try {
        const data = await request("/auth/me", {
          method: "PUT",
          body: JSON.stringify({
            username: settingsUsernameInput.value,
            email: settingsEmailInput.value,
            phone: settingsPhoneInput.value
          })
        });

        if (data.token) {
          state.token = data.token;
          localStorage.setItem("token", state.token);
        }
        state.user = data.user;
        localStorage.setItem("user", JSON.stringify(state.user));
        navLoginDetails.textContent = `Login: ${state.user?.username || "User"}`;
        renderSettingsProfile();
        addHistoryItem("Updated account settings");
        showToast("Settings updated");
      } catch (error) {
        showToast(error.message);
      } finally {
        setSaving(false);
      }
    });
  }

  if (settingsLogoutBtn) {
    settingsLogoutBtn.addEventListener("click", performLogout);
  }

  if (settingsPhotoBtn && settingsPhotoInput) {
    settingsPhotoBtn.addEventListener("click", () => {
      settingsPhotoInput.click();
    });

    settingsPhotoInput.addEventListener("change", () => {
      const file = settingsPhotoInput.files?.[0];
      if (!file) {
        return;
      }

      if (!file.type.startsWith("image/")) {
        showToast("Please choose an image file");
        settingsPhotoInput.value = "";
        return;
      }

      if (file.size > 2 * 1024 * 1024) {
        showToast("Image must be smaller than 2MB");
        settingsPhotoInput.value = "";
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        const result = typeof reader.result === "string" ? reader.result : "";
        if (!result) {
          showToast("Unable to load image");
          return;
        }

        saveProfilePhoto(result);
        renderProfileAvatar(result);
        addHistoryItem("Updated profile photo");
        showToast("Profile photo updated");
      };
      reader.onerror = () => showToast("Unable to read selected image");
      reader.readAsDataURL(file);
      settingsPhotoInput.value = "";
    });
  }

  if (settingsPhotoRemoveBtn) {
    settingsPhotoRemoveBtn.addEventListener("click", () => {
      saveProfilePhoto("");
      renderProfileAvatar("");
      addHistoryItem("Removed profile photo");
      showToast("Profile photo removed");
    });
  }

  prevMonthBtn.addEventListener("click", () => {
    state.calendarAnchor = new Date(
      state.calendarAnchor.getFullYear(),
      state.calendarAnchor.getMonth() - 1,
      1
    );
    renderCalendar();
  });

  nextMonthBtn.addEventListener("click", () => {
    state.calendarAnchor = new Date(
      state.calendarAnchor.getFullYear(),
      state.calendarAnchor.getMonth() + 1,
      1
    );
    renderCalendar();
  });

  goTodayBtn.addEventListener("click", () => {
    state.calendarAnchor = new Date();
    renderCalendar();
  });

  clearDateBtn.addEventListener("click", () => {
    state.selectedDateKey = "";
    renderVisibleTasks();
    renderCalendar();
    addHistoryItem("Cleared date filter");
  });

  calendarMonthSelect.addEventListener("change", () => {
    state.calendarAnchor = new Date(
      Number(calendarYearSelect.value),
      Number(calendarMonthSelect.value),
      1
    );
    renderCalendar();
  });

  calendarYearSelect.addEventListener("change", () => {
    state.calendarAnchor = new Date(
      Number(calendarYearSelect.value),
      Number(calendarMonthSelect.value),
      1
    );
    renderCalendar();
  });

  window.addEventListener("hashchange", () => {
    const hashPage = getPageFromHash();
    if (hashPage !== state.currentPage) {
      showPage(hashPage, { syncHash: false });
    }
  });

  const sidebarPanel = document.querySelector(".sidebar-panel");
  if (sidebarPanel && menuToggleBtn && todoSection) {
    document.addEventListener("click", (event) => {
      const target = event.target;
      if (!(target instanceof Element)) {
        return;
      }

      const isClickInsideSidebar = sidebarPanel.contains(target);
      const isClickOnToggle = menuToggleBtn.contains(target);

      if (todoSection.classList.contains("sidebar-collapsed") && !isClickInsideSidebar && !isClickOnToggle) {
        todoSection.classList.remove("sidebar-collapsed");
        menuToggleBtn.classList.remove("active");
      }
    });
  }

  clearHistoryBtn.addEventListener("click", () => {
    state.activityHistory = [];
    saveHistory();
    renderHistory();
    showToast("History cleared");
  });
}

initializeCalendarNavigation();
initializeTheme();
setTaskDateDefaults();
setLoggedInUi();
showPage(getPageFromHash(), { syncHash: false });
registerListeners();
updateSidebarFilterActiveState();
renderDashboardSummary();

if (state.token) {
  syncCurrentUserProfile();
  loadTasks();
}
