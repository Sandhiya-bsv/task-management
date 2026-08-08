const USERS_KEY = "taskSphere.users";
const SESSION_KEY = "taskSphere.session";

/* ================= AUTH ================= */

const authView = document.getElementById("auth-view");
const appView = document.getElementById("app-view");
const tabLogin = document.getElementById("tab-login");
const tabRegister = document.getElementById("tab-register");
const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");
const loginError = document.getElementById("login-error");
const registerError = document.getElementById("register-error");

const loginUsername = document.getElementById("login-username");
const loginPassword = document.getElementById("login-password");
const regUsername = document.getElementById("reg-username");
const regEmail = document.getElementById("reg-email");
const regPassword = document.getElementById("reg-password");
const regConfirm = document.getElementById("reg-confirm");
const loginUsernameHint = document.getElementById("login-username-hint");
const regUsernameHint = document.getElementById("reg-username-hint");
const regEmailHint = document.getElementById("reg-email-hint");
const regConfirmHint = document.getElementById("reg-confirm-hint");
const loginShowPw = document.getElementById("login-show-password");
const regShowPw = document.getElementById("reg-show-password");

const forgotPasswordLink = document.getElementById("forgot-password-link");
const forgotModal = document.getElementById("forgot-modal");
const forgotForm = document.getElementById("forgot-form");
const forgotEmail = document.getElementById("forgot-email");
const forgotPassword = document.getElementById("forgot-password");
const forgotConfirm = document.getElementById("forgot-confirm");
const forgotShowPw = document.getElementById("forgot-show-password");
const forgotCancel = document.getElementById("forgot-cancel");

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_PATTERN = /^[a-zA-Z0-9_]{3,20}$/;
const PASSWORD_RULES = [
  { id: "rule-length", test: (p) => p.length >= 8 },
  { id: "rule-upper", test: (p) => /[A-Z]/.test(p) },
  { id: "rule-lower", test: (p) => /[a-z]/.test(p) },
  { id: "rule-number", test: (p) => /\d/.test(p) },
  { id: "rule-special", test: (p) => /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>/?]/.test(p) },
];
const FORGOT_RULES = PASSWORD_RULES.map((r) => ({ ...r, id: "f-" + r.id }));

function normalizeEmail(email) {
  return email.trim().toLowerCase();
}

function normalizeUsername(username) {
  return username.trim();
}

function loadUsers() {
  const raw = localStorage.getItem(USERS_KEY);
  return raw ? JSON.parse(raw) : {};
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function getSession() {
  return localStorage.getItem(SESSION_KEY);
}

function setSession(username) {
  localStorage.setItem(SESSION_KEY, username);
}

function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

function switchTab(tab) {
  const isLogin = tab === "login";
  tabLogin.classList.toggle("active", isLogin);
  tabRegister.classList.toggle("active", !isLogin);
  loginForm.classList.toggle("hidden", !isLogin);
  registerForm.classList.toggle("hidden", isLogin);
  loginError.classList.add("hidden");
  registerError.classList.add("hidden");
}

function validateEmail(email) {
  return EMAIL_PATTERN.test(email);
}

function validateUsername(username) {
  return USERNAME_PATTERN.test(username);
}

function findUserByEmail(email) {
  return Object.values(loadUsers()).find((u) => u.email === email);
}

function validatePassword(password) {
  return PASSWORD_RULES.every((r) => r.test(password));
}

function updatePasswordStrength(rules, value, barId, labelId) {
  const bar = document.getElementById(barId);
  const label = document.getElementById(labelId);
  const score = rules.filter((r) => r.test(value)).length;
  const percent = (score / rules.length) * 100;
  bar.style.setProperty("--width", percent + "%");

  let color = "#718096";
  let text = "Strength: None";
  if (value === "") {
    text = "Strength: None";
  } else if (score <= 2) {
    color = "#e53e3e";
    text = "Strength: Weak";
  } else if (score <= 4) {
    color = "#e0a458";
    text = "Strength: Medium";
  } else {
    color = "#48bb78";
    text = "Strength: Strong - Verified";
  }
  bar.style.setProperty("--color", color);
  label.textContent = text;
  label.style.color = color;
}

function updatePasswordRules(password) {
  PASSWORD_RULES.forEach((rule) => {
    document.getElementById(rule.id).classList.toggle("valid", rule.test(password));
  });
}

function updateLoginUsernameHint() {
  const u = loginUsername.value.trim();
  if (u === "") {
    loginUsernameHint.textContent = "Sign in with your username.";
    loginUsernameHint.style.color = "";
    return;
  }
  if (loadUsers()[u]) {
    loginUsernameHint.textContent = "\u2713 Verified - enter your password.";
    loginUsernameHint.style.color = "#48bb78";
  } else {
    loginUsernameHint.textContent = "\u2715 Account not found with this username.";
    loginUsernameHint.style.color = "#e53e3e";
  }
}

function updateRegUsernameHint() {
  const u = regUsername.value.trim();
  if (u === "") {
    regUsernameHint.textContent = "3-20 characters (letters, numbers, underscore).";
    regUsernameHint.style.color = "";
  } else if (!validateUsername(u)) {
    regUsernameHint.textContent = "\u2715 Invalid: use 3-20 letters, numbers or underscore.";
    regUsernameHint.style.color = "#e53e3e";
  } else if (loadUsers()[u]) {
    regUsernameHint.textContent = "\u2715 Username already taken.";
    regUsernameHint.style.color = "#e53e3e";
  } else {
    regUsernameHint.textContent = "\u2713 Username available.";
    regUsernameHint.style.color = "#48bb78";
  }
}

function updateRegEmailHint() {
  const e = regEmail.value.trim();
  if (e === "") {
    regEmailHint.textContent = "Enter a valid email address.";
    regEmailHint.style.color = "";
  } else if (!validateEmail(e)) {
    regEmailHint.textContent = "\u2715 Please enter a valid email address.";
    regEmailHint.style.color = "#e53e3e";
  } else if (findUserByEmail(normalizeEmail(e))) {
    regEmailHint.textContent = "\u2715 This email is already registered.";
    regEmailHint.style.color = "#e53e3e";
  } else {
    regEmailHint.textContent = "\u2713 Email looks good.";
    regEmailHint.style.color = "#48bb78";
  }
}

function updateRegConfirmHint() {
  const c = regConfirm.value;
  const p = regPassword.value;
  if (c === "") {
    regConfirmHint.textContent = "";
  } else if (c !== p) {
    regConfirmHint.textContent = "\u2715 Passwords do not match.";
    regConfirmHint.style.color = "#e53e3e";
  } else {
    regConfirmHint.textContent = "\u2713 Passwords match.";
    regConfirmHint.style.color = "#48bb78";
  }
}

tabLogin.addEventListener("click", () => switchTab("login"));
tabRegister.addEventListener("click", () => switchTab("register"));
document.getElementById("goto-register").addEventListener("click", () => switchTab("register"));
document.getElementById("goto-login").addEventListener("click", () => switchTab("login"));

loginShowPw.addEventListener("change", (e) => {
  loginPassword.type = e.target.checked ? "text" : "password";
});

regShowPw.addEventListener("change", (e) => {
  regPassword.type = e.target.checked ? "text" : "password";
  regConfirm.type = e.target.checked ? "text" : "password";
});

regPassword.addEventListener("input", (e) => {
  const rulesEl = document.getElementById("password-rules");
  updatePasswordRules(e.target.value);
  rulesEl.classList.toggle("visible", !validatePassword(e.target.value));
  updatePasswordStrength(PASSWORD_RULES, e.target.value, "reg-strength-bar", "reg-strength-label");
  updateRegConfirmHint();
});

regConfirm.addEventListener("input", updateRegConfirmHint);
loginUsername.addEventListener("input", updateLoginUsernameHint);
regUsername.addEventListener("input", updateRegUsernameHint);
regEmail.addEventListener("input", updateRegEmailHint);

loginForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const username = normalizeUsername(loginUsername.value);
  const password = loginPassword.value;

  const users = loadUsers();
  const user = users[username];

  if (!user || user.password !== password) {
    loginError.textContent = "Invalid username or password.";
    loginError.classList.remove("hidden");
    return;
  }

  setSession(username);
  showToast("Welcome back, " + username + "!", "success");
  enterApp();
});

registerForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const username = normalizeUsername(regUsername.value);
  const email = normalizeEmail(regEmail.value);
  const password = regPassword.value;
  const confirm = regConfirm.value;

  if (!validateUsername(username)) {
    registerError.textContent = "Username must be 3-20 characters (letters, numbers, underscore).";
    registerError.classList.remove("hidden");
    return;
  }
  if (loadUsers()[username]) {
    registerError.textContent = "Username already exists.";
    registerError.classList.remove("hidden");
    return;
  }
  if (!validateEmail(email)) {
    registerError.textContent = "Please enter a valid email address.";
    registerError.classList.remove("hidden");
    return;
  }
  if (findUserByEmail(email)) {
    registerError.textContent = "This email is already registered.";
    registerError.classList.remove("hidden");
    return;
  }
  if (!validatePassword(password)) {
    registerError.textContent = "Password does not meet the required rules.";
    registerError.classList.remove("hidden");
    return;
  }
  if (password !== confirm) {
    registerError.textContent = "Passwords do not match.";
    registerError.classList.remove("hidden");
    return;
  }

  const users = loadUsers();
  users[username] = { email, password, createdAt: new Date().toISOString() };
  saveUsers(users);

  setSession(username);
  showToast("Account created. Welcome to TaskSphere!", "success");
  enterApp();
});

/* ================= FORGOT PASSWORD ================= */

forgotPasswordLink.addEventListener("click", () => {
  forgotModal.classList.remove("hidden");
  forgotForm.reset();
});

forgotCancel.addEventListener("click", closeForgotModal);

forgotShowPw.addEventListener("change", (e) => {
  forgotPassword.type = e.target.checked ? "text" : "password";
  forgotConfirm.type = e.target.checked ? "text" : "password";
});

forgotPassword.addEventListener("input", (e) => {
  const rulesEl = document.getElementById("forgot-password-rules");
  FORGOT_RULES.forEach((rule) => {
    document.getElementById(rule.id).classList.toggle("valid", rule.test(e.target.value));
  });
  const allValid = FORGOT_RULES.every((r) => r.test(e.target.value));
  rulesEl.classList.toggle("visible", !allValid);
  updatePasswordStrength(FORGOT_RULES, e.target.value, "forgot-strength-bar", "forgot-strength-label");
});

forgotForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const email = normalizeEmail(forgotEmail.value);
  const password = forgotPassword.value;
  const confirm = forgotConfirm.value;
  const users = loadUsers();
  const user = findUserByEmail(email);
  const username = Object.keys(users).find((u) => users[u] === user);

  if (!validateEmail(email)) {
    showToast("Please enter a valid email address.", "error");
    return;
  }
  if (!user) {
    showToast("No account found with this email.", "error");
    return;
  }
  if (!validatePassword(password)) {
    showToast("New password does not meet the required rules.", "error");
    return;
  }
  if (password !== confirm) {
    showToast("New passwords do not match.", "error");
    return;
  }

  users[username].password = password;
  users[username].updatedAt = new Date().toISOString();
  saveUsers(users);

  closeForgotModal();
  showToast("Password reset successfully. Please sign in.", "success");
  switchTab("login");
});

function closeForgotModal() {
  forgotModal.classList.add("hidden");
}

/* ================= TASKS ================= */

const headerUsername = document.getElementById("header-username");
const datetimeEl = document.getElementById("datetime");
const logoutBtn = document.getElementById("logout-btn");
const taskForm = document.getElementById("task-form");
const addTaskBtn = document.getElementById("add-task-btn");
const taskCloseBtn = document.getElementById("task-close-btn");
const taskIdInput = document.getElementById("task-id");
const taskTitleInput = document.getElementById("task-title");
const taskDescriptionInput = document.getElementById("task-description");
const taskDueInput = document.getElementById("task-due");
const taskStatusInput = document.getElementById("task-status");
const submitBtn = document.getElementById("submit-btn");
const cancelBtn = document.getElementById("cancel-btn");
const taskList = document.getElementById("task-list");
const emptyMessage = document.getElementById("empty-message");
const filterStatus = document.getElementById("filter-status");
const searchInput = document.getElementById("search-input");

const statTotal = document.getElementById("stat-total");
const statPending = document.getElementById("stat-pending");
const statInProgress = document.getElementById("stat-inprogress");
const statCompleted = document.getElementById("stat-completed");
const statOverdue = document.getElementById("stat-overdue");
const progressFill = document.getElementById("progress-fill");
const progressPercent = document.getElementById("progress-percent");
const progressSub = document.getElementById("progress-sub");

let currentUser = null;
let editingId = null;

function tasksKey() {
  return "taskSphere.tasks." + currentUser;
}

function loadTasks() {
  const raw = localStorage.getItem(tasksKey());
  return raw ? JSON.parse(raw) : [];
}

function saveTasks(tasks) {
  localStorage.setItem(tasksKey(), JSON.stringify(tasks));
}

function getTaskById(id) {
  return loadTasks().find((t) => t.id === id);
}

function todayStr() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + m + "-" + day;
}

function isOverdue(task) {
  return task.status !== "completed" && task.dueDate && task.dueDate < todayStr();
}

function addTask(task) {
  const tasks = loadTasks();
  task.id = Date.now().toString();
  task.createdAt = new Date().toISOString();
  tasks.push(task);
  saveTasks(tasks);
  showToast('New task assigned: "' + task.title + '"', "success");
  logHistory("Task added", task.title);
}

function updateTask(id, updates) {
  const tasks = loadTasks();
  const index = tasks.findIndex((t) => t.id === id);
  if (index === -1) return false;

  const previous = tasks[index];
  tasks[index] = { ...previous, ...updates };
  saveTasks(tasks);

  if (previous.status !== "completed" && updates.status === "completed") {
    showToast('Task completed: "' + updates.title + '"', "success");
    playMotivationalChime();
    logHistory("Task completed", updates.title);
  } else if (updates.status !== "completed" && isOverdue({ ...previous, ...updates })) {
    showToast('Task overdue: "' + updates.title + '"', "warning");
    logHistory("Task updated", updates.title);
  } else {
    showToast('Task updated: "' + updates.title + '"', "warning");
    logHistory("Task updated", updates.title);
  }
  return true;
}

function deleteTask(id) {
  const deleted = getTaskById(id);
  const tasks = loadTasks().filter((t) => t.id !== id);
  saveTasks(tasks);
  if (editingId === id) {
    resetForm();
  }
  showToast('Task deleted: "' + (deleted ? deleted.title : "") + '"', "error");
  logHistory("Task deleted", deleted ? deleted.title : "");
}

function daysUntil(dueDate) {
  if (!dueDate) return null;
  const [y, m, d] = dueDate.split("-").map(Number);
  const due = new Date(y, m - 1, d).setHours(0, 0, 0, 0);
  const today = new Date().setHours(0, 0, 0, 0);
  return Math.round((due - today) / 86400000);
}

function overdueText(task) {
  const days = daysUntil(task.dueDate);
  if (days === null || days >= 0) return "";
  const abs = Math.abs(days);
  return "Overdue by " + abs + (abs === 1 ? " day" : " days");
}

function formatDueDate(dueDate) {
  if (!dueDate) return "No due date";
  const [y, m, d] = dueDate.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  const options = { day: "numeric", month: "short", year: "numeric" };
  return "Due: " + date.toLocaleDateString(undefined, options);
}

const STATUS_LABELS = {
  pending: "Pending",
  "in-progress": "In Progress",
  completed: "Completed",
};

function renderTasks() {
  const filter = filterStatus.value;
  const query = searchInput.value.trim().toLowerCase();

  const tasks = loadTasks()
    .filter((t) => {
      if (filter === "overdue") return isOverdue(t);
      if (filter === "all") return true;
      return t.status === filter;
    })
    .filter(
      (t) =>
        !query ||
        t.title.toLowerCase().includes(query) ||
        (t.description || "").toLowerCase().includes(query)
    );

  taskList.innerHTML = "";

  if (tasks.length === 0) {
    emptyMessage.classList.remove("hidden");
    return;
  }
  emptyMessage.classList.add("hidden");

  tasks.forEach((task) => {
    const overdue = isOverdue(task);
    const li = document.createElement("li");
    li.className = "task-item status-" + task.status + (overdue ? " is-overdue" : "");
    li.dataset.id = task.id;

    const badgeHtml = task.status === "completed"
      ? '<span class="badge badge-completed">Done</span>'
      : overdue
        ? '<span class="badge badge-overdue">Overdue</span>'
        : '<span class="badge">' + STATUS_LABELS[task.status] + "</span>";

    const overdueTextStr = overdue ? overdueText(task) : "";
    const dueText = overdueTextStr || formatDueDate(task.dueDate);

    li.innerHTML = `
      <div class="task-content">
        <div class="task-title-row">
          <span class="task-title"></span>
          ${badgeHtml}
        </div>
        <div class="task-desc"></div>
        <div class="task-meta">
          <span class="due-date${overdue ? " overdue" : ""}">${overdue ? "! " : ""}${dueText}</span>
          <span> &middot; ${STATUS_LABELS[task.status]}</span>
        </div>
      </div>
      <div class="task-actions">
        ${task.status !== "completed" ? '<button class="btn-complete">Complete</button>' : ""}
        <button class="btn-edit" title="Edit task">✏️</button>
        <button class="btn-delete" title="Delete task">🗑️</button>
      </div>
    `;

    li.querySelector(".task-title").textContent = task.title;
    li.querySelector(".task-desc").textContent = task.description || "";

    const completeBtn = li.querySelector(".btn-complete");
    if (completeBtn) {
      completeBtn.addEventListener("click", async () => {
        const ok = await confirmAction(
          "Complete Task?",
          'Mark "' + task.title + '" as completed?',
          "Yes, Complete"
        );
        if (!ok) return;
        updateTask(task.id, { title: task.title, status: "completed" });
        renderTasks();
        renderStats();
      });
    }
    li.querySelector(".btn-edit").addEventListener("click", async () => {
      const ok = await confirmAction(
        "Edit Task?",
        'Do you want to edit "' + task.title + '"?',
        "Yes, Edit"
      );
      if (ok) editTask(task.id);
    });
    li.querySelector(".btn-delete").addEventListener("click", async () => {
      const ok = await confirmAction(
        "Delete Task?",
        'This will permanently delete "' + task.title + '". Continue?',
        "Yes, Delete"
      );
      if (ok) {
        deleteTask(task.id);
        renderTasks();
        renderStats();
      }
    });

    taskList.appendChild(li);
  });
}

function renderStats() {
  const tasks = loadTasks();
  const total = tasks.length;
  const pending = tasks.filter((t) => t.status === "pending").length;
  const inProgress = tasks.filter((t) => t.status === "in-progress").length;
  const completed = tasks.filter((t) => t.status === "completed").length;
  const overdue = tasks.filter(isOverdue).length;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

  animateValue(statTotal, total, "");
  animateValue(statPending, pending, "");
  animateValue(statInProgress, inProgress, "");
  animateValue(statCompleted, completed, "");
  animateValue(statOverdue, overdue, "");

  progressFill.style.width = percent + "%";
  animateValue(progressPercent, percent, "%");

  if (total === 0) {
    progressSub.textContent = "No tasks yet. Assign your first task!";
  } else if (percent === 100) {
    progressSub.textContent = "All tasks completed. Great job!";
  } else {
    progressSub.textContent = completed + " of " + total + " tasks completed" + (overdue > 0 ? " - " + overdue + " overdue" : "");
  }
}

function animateValue(el, to, suffix) {
  const from = parseInt(el.textContent, 10) || 0;
  if (from === to) {
    el.textContent = to + suffix;
    return;
  }
  const duration = 500;
  const start = performance.now();
  function tick(now) {
    const p = Math.min((now - start) / duration, 1);
    const val = Math.round(from + (to - from) * p);
    el.textContent = val + suffix;
    if (p < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

function editTask(id) {
  const task = getTaskById(id);
  if (!task) return;

  editingId = id;
  openTaskForm();
  taskIdInput.value = id;
  taskTitleInput.value = task.title;
  taskDescriptionInput.value = task.description || "";
  taskDueInput.value = task.dueDate || "";
  taskStatusInput.value = task.status;
  submitBtn.textContent = "Update Task";
  cancelBtn.classList.remove("hidden");
  taskTitleInput.focus();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function openTaskForm() {
  addTaskBtn.classList.add("hidden");
  taskForm.classList.remove("hidden");
  taskForm.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function closeTaskForm() {
  addTaskBtn.classList.remove("hidden");
  taskForm.classList.add("hidden");
}

function resetForm() {
  editingId = null;
  taskForm.reset();
  taskIdInput.value = "";
  submitBtn.textContent = "Add Task";
  cancelBtn.classList.add("hidden");
  closeTaskForm();
}

taskForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const title = taskTitleInput.value.trim();
  if (!title) return;

  const dueDate = taskDueInput.value;
  if (!dueDate) {
    showToast("Please assign a due date to the task.", "warning");
    taskDueInput.focus();
    return;
  }

  const taskData = {
    title,
    description: taskDescriptionInput.value.trim(),
    dueDate,
    status: taskStatusInput.value,
  };

  if (editingId) {
    const ok = await confirmAction(
      "Update Task?",
      'Save changes to "' + title + '"?',
      "Yes, Update"
    );
    if (!ok) return;
    updateTask(editingId, taskData);
  } else {
    addTask(taskData);
  }

  resetForm();
  renderTasks();
  renderStats();
});

cancelBtn.addEventListener("click", resetForm);
taskCloseBtn.addEventListener("click", resetForm);
addTaskBtn.addEventListener("click", () => {
  resetForm();
  openTaskForm();
  taskTitleInput.focus();
});
filterStatus.addEventListener("change", renderTasks);
searchInput.addEventListener("input", renderTasks);

logoutBtn.addEventListener("click", async () => {
  const ok = await confirmAction(
    "Logout?",
    "Are you sure you want to logout of TaskSphere?",
    "Yes, Logout"
  );
  if (!ok) return;
  clearSession();
  currentUser = null;
  if (quoteTimer) clearInterval(quoteTimer);
  appView.classList.add("hidden");
  authView.classList.remove("hidden");
  loginForm.reset();
  loginError.classList.add("hidden");
  showToast("You have been logged out.", "warning");
});

/* ================= TOASTS ================= */

const toastContainer = document.getElementById("toast-container");

function showToast(message, type, sound) {
  const icons = { success: "\u2713", error: "\u2715", warning: "!" };
  const toast = document.createElement("div");
  toast.className = "toast " + type;
  toast.innerHTML = '<span class="toast-icon">' + icons[type] + "</span><span></span>";
  toast.lastElementChild.textContent = message;
  toastContainer.appendChild(toast);

  if (sound !== false) {
    playNotificationSound(type);
  }

  setTimeout(() => {
    toast.classList.add("out");
    toast.addEventListener("animationend", () => toast.remove());
  }, 3500);
}

/* ================= NOTIFICATION SOUNDS ================= */

function playTone(freq, start, duration, type, volume) {
  const osc = audioContext.createOscillator();
  const gain = audioContext.createGain();
  osc.type = type || "sine";
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume || 0.2, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain);
  gain.connect(audioContext.destination);
  osc.start(start);
  osc.stop(start + duration + 0.05);
}

function playClickSound() {
  try {
    const settings = loadSettings();
    const choice = settings.clickSound || "click";
    if (choice === "none") return;

    if (choice === "custom" && settings.customSound) {
      if (!clickAudioEl) {
        clickAudioEl = new Audio(settings.customSound);
      } else {
        clickAudioEl.src = settings.customSound;
      }
      clickAudioEl.currentTime = 0;
      clickAudioEl.play().catch(() => {});
      return;
    }

    if (!ensureAudioContext()) return;
    const now = audioContext.currentTime;
    if (choice === "click") {
      playTone(700, now, 0.07, "sine", 0.12);
      playTone(950, now + 0.05, 0.06, "sine", 0.1);
    } else if (choice === "pop") {
      playTone(300, now, 0.05, "square", 0.1);
      playTone(150, now + 0.04, 0.06, "square", 0.08);
    } else if (choice === "beep") {
      playTone(880, now, 0.09, "sine", 0.14);
    }
  } catch (err) {
    // audio is optional - ignore failures
  }
}

let clickAudioEl = null;

function applyClickSoundButtons() {
  const settings = loadSettings();
  const choice = settings.clickSound || "click";
  document.querySelectorAll(".sound-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.sound === choice);
  });
}

document.addEventListener("click", (e) => {
  if (e.target.closest("button") && !e.target.closest(".sound-btn, #sound-upload-btn, #sound-remove-btn")) {
    playClickSound();
  }
});

/* ---- Click sound settings ---- */

const soundFileInput = document.getElementById("sound-file-input");
const soundUploadBtn = document.getElementById("sound-upload-btn");
const soundRemoveBtn = document.getElementById("sound-remove-btn");

document.querySelectorAll(".sound-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const settings = loadSettings();
    settings.clickSound = btn.dataset.sound;
    saveSettings(settings);
    applyClickSoundButtons();
    playClickSound();
  });
});

soundUploadBtn.addEventListener("click", () => soundFileInput.click());

soundFileInput.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const settings = loadSettings();
    settings.clickSound = "custom";
    settings.customSound = reader.result;
    saveSettings(settings);
    applyClickSoundButtons();
    playClickSound();
    showToast("Custom click sound applied.", "success");
  };
  reader.readAsDataURL(file);
});

soundRemoveBtn.addEventListener("click", () => {
  const settings = loadSettings();
  settings.clickSound = "click";
  delete settings.customSound;
  saveSettings(settings);
  applyClickSoundButtons();
  playClickSound();
  showToast("Click sound reset to default.", "warning");
});

function ensureAudioContext() {
  if (!audioContext) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return false;
    audioContext = new Ctx();
  }
  if (audioContext.state === "suspended") {
    audioContext.resume();
  }
  return true;
}

function playNotificationSound(type) {
  try {
    if (!ensureAudioContext()) return;
    const now = audioContext.currentTime;
    if (type === "success") {
      playTone(659.25, now, 0.15, "sine", 0.2);
      playTone(880, now + 0.12, 0.2, "sine", 0.2);
    } else if (type === "error") {
      playTone(440, now, 0.15, "sine", 0.2);
      playTone(329.63, now + 0.14, 0.25, "sine", 0.2);
    } else {
      playTone(523.25, now, 0.12, "sine", 0.2);
      playTone(523.25, now + 0.15, 0.12, "sine", 0.2);
    }
  } catch (err) {
    // audio is optional - ignore failures
  }
}

/* ================= MOTIVATIONAL BGM (after completing a task) ================= */

let audioContext = null;

function playMotivationalChime() {
  try {
    if (!ensureAudioContext()) return;
    const now = audioContext.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    const durations = [0.14, 0.14, 0.14, 0.35];

    notes.forEach((freq, i) => {
      playTone(freq, now + i * 0.13, durations[i], "triangle", 0.25);
    });
  } catch (err) {
    // audio is optional - ignore failures
  }
}

/* ================= CONFIRMATION MODAL ================= */

const modal = document.getElementById("confirm-modal");
const modalTitle = document.getElementById("modal-title");
const modalMessage = document.getElementById("modal-message");
const modalOk = document.getElementById("modal-ok");
const modalCancel = document.getElementById("modal-cancel");

function confirmAction(title, message, okLabel) {
  return new Promise((resolve) => {
    modalTitle.textContent = title;
    modalMessage.textContent = message;
    modalOk.textContent = okLabel || "Confirm";
    modal.classList.remove("hidden");

    function finish(result) {
      modal.classList.add("hidden");
      modalOk.removeEventListener("click", onOk);
      modalCancel.removeEventListener("click", onCancel);
      resolve(result);
    }

    function onOk() { finish(true); }
    function onCancel() { finish(false); }

    modalOk.addEventListener("click", onOk);
    modalCancel.addEventListener("click", onCancel);
  });
}

/* ================= MOTIVATIONAL QUOTES ================= */

const QUOTES = [
  "Dream big, work hard, stay focused.",
  "Small steps every day lead to big results.",
  "Your only limit is you. Keep going!",
  "Done is better than perfect. Start now.",
  "The secret of getting ahead is getting started.",
  "Believe you can and you are halfway there.",
  "Every task completed is one step closer to your goal.",
  "Success is the sum of small efforts repeated daily.",
  "You don't have to be great to start, but you have to start to be great.",
  "Discipline is choosing what you want most over what you want now.",
  "Great things never come from comfort zones.",
  "Stay consistent. Momentum beats motivation.",
  "Progress, not perfection.",
  "Hard work beats talent when talent doesn't work hard.",
];

const quoteText = document.getElementById("quote-text");
let quoteIndex = 0;
let quoteTimer = null;

function showNextQuote() {
  quoteText.classList.add("fading");
  setTimeout(() => {
    quoteIndex = (quoteIndex + 1) % QUOTES.length;
    quoteText.textContent = QUOTES[quoteIndex];
    quoteText.classList.remove("fading");
  }, 500);
}

function startQuoteRotation() {
  if (quoteTimer) clearInterval(quoteTimer);
  quoteText.textContent = QUOTES[quoteIndex];
  quoteTimer = setInterval(showNextQuote, 10000);
}

/* ================= SETTINGS / PROFILE / HISTORY ================= */

const settingsBtn = document.getElementById("settings-btn");
const settingsModal = document.getElementById("settings-modal");
const settingsClose = document.getElementById("settings-close");
const headerAvatar = document.getElementById("header-avatar");
const settingsAvatar = document.getElementById("settings-avatar");
const avatarInput = document.getElementById("avatar-input");
const avatarBtn = document.getElementById("avatar-btn");
const avatarRemove = document.getElementById("avatar-remove");
const historyList = document.getElementById("history-list");
const historyEmpty = document.getElementById("history-empty");

function settingsKey() {
  return "taskSphere.settings." + currentUser;
}

function historyKey() {
  return "taskSphere.history." + currentUser;
}

function loadSettings() {
  return JSON.parse(localStorage.getItem(settingsKey()) || "{}");
}

function saveSettings(settings) {
  localStorage.setItem(settingsKey(), JSON.stringify(settings));
}

function getUserProfile() {
  return loadUsers()[currentUser] || {};
}

function saveUserProfile(updates) {
  const users = loadUsers();
  users[currentUser] = { ...(users[currentUser] || {}), ...updates };
  saveUsers(users);
}

function avatarDataUrl() {
  const letter = (currentUser ? currentUser[0] : "U").toUpperCase();
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96">' +
    '<rect width="96" height="96" rx="48" fill="#667eea"/>' +
    '<text x="48" y="62" font-size="42" font-weight="bold" fill="#ffffff" text-anchor="middle" font-family="Arial">' +
    letter +
    "</text></svg>";
  return "data:image/svg+xml," + encodeURIComponent(svg);
}

function applyAvatar() {
  const avatar = getUserProfile().avatar;
  const src = avatar || avatarDataUrl();
  headerAvatar.src = src;
  settingsAvatar.src = src;
}

function applyTheme(theme) {
  document.body.setAttribute("data-theme", theme);
  document.querySelectorAll(".theme-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.theme === theme);
  });
  const s = loadSettings();
  s.theme = theme;
  saveSettings(s);
}

function applyFont(font) {
  document.body.setAttribute("data-font", font);
  document.querySelectorAll(".font-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.font === font);
  });
  const s = loadSettings();
  s.font = font;
  saveSettings(s);
}

function applySettings() {
  const s = loadSettings();
  applyTheme(s.theme || "light");
  applyFont(s.font || "default");
  applyAvatar();
  applyClickSoundButtons();
  applyCustomTheme();
}

/* ---- Custom theme upload ---- */

const themeFileInput = document.getElementById("theme-file-input");
const themeUploadBtn = document.getElementById("theme-upload-btn");
const themeRemoveBtn = document.getElementById("theme-remove-btn");

let customThemeStyle = document.getElementById("custom-theme-style");
if (!customThemeStyle) {
  customThemeStyle = document.createElement("style");
  customThemeStyle.id = "custom-theme-style";
  document.head.appendChild(customThemeStyle);
}

function applyCustomTheme() {
  customThemeStyle.textContent = loadSettings().customThemeCss || "";
}

themeUploadBtn.addEventListener("click", () => themeFileInput.click());

themeFileInput.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const s = loadSettings();
    s.customThemeCss = reader.result;
    saveSettings(s);
    applyCustomTheme();
    showToast("Custom theme applied. Enjoy!", "success");
  };
  reader.readAsText(file);
});

themeRemoveBtn.addEventListener("click", () => {
  const s = loadSettings();
  delete s.customThemeCss;
  saveSettings(s);
  applyCustomTheme();
  showToast("Custom theme removed.", "warning");
});

settingsBtn.addEventListener("click", () => {
  settingsModal.classList.remove("hidden");
  renderHistory();
});

settingsClose.addEventListener("click", () => settingsModal.classList.add("hidden"));

document.querySelectorAll(".settings-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".settings-tab").forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
    document.getElementById("tab-appearance").classList.toggle("hidden", tab.dataset.tab !== "appearance");
    document.getElementById("tab-history").classList.toggle("hidden", tab.dataset.tab !== "history");
    if (tab.dataset.tab === "history") renderHistory();
  });
});

document.querySelectorAll(".theme-btn").forEach((btn) => {
  btn.addEventListener("click", () => applyTheme(btn.dataset.theme));
});

document.querySelectorAll(".font-btn").forEach((btn) => {
  btn.addEventListener("click", () => applyFont(btn.dataset.font));
});

avatarBtn.addEventListener("click", () => avatarInput.click());

avatarInput.addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  if (!file.type.startsWith("image/")) {
    showToast("Please choose an image file.", "error");
    return;
  }
  const ok = await confirmAction(
    "Upload Photo?",
    "Do you want to apply this image as your profile picture?",
    "Yes, Upload"
  );
  if (!ok) {
    avatarInput.value = "";
    return;
  }
  const reader = new FileReader();
  reader.onload = (ev) => {
    const img = new Image();
    img.onload = () => {
      const size = 128;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, size, size);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.8);
      try {
        saveUserProfile({ avatar: dataUrl });
        applyAvatar();
        showToast("Profile picture updated.", "success");
      } catch (err) {
        showToast("Image is too large to save.", "error");
      }
    };
    img.onerror = () => showToast("Could not read that image.", "error");
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
});

avatarRemove.addEventListener("click", async () => {
  const ok = await confirmAction(
    "Remove Photo?",
    "Do you want to remove your profile picture?",
    "Yes, Remove"
  );
  if (!ok) return;
  saveUserProfile({ avatar: null });
  applyAvatar();
  showToast("Profile picture removed.", "warning");
});

function logHistory(action, title) {
  const key = historyKey();
  let hist = JSON.parse(localStorage.getItem(key) || "[]");
  hist.unshift({ time: new Date().toISOString(), action, title });
  hist = hist.slice(0, 100);
  localStorage.setItem(key, JSON.stringify(hist));
}

function historyIcon(action) {
  if (action === "Task added") return "+";
  if (action === "Task completed") return "\u2713";
  if (action === "Task deleted") return "\u2715";
  return "\u270e";
}

function renderHistory() {
  const hist = JSON.parse(localStorage.getItem(historyKey()) || "[]");
  historyList.innerHTML = "";
  historyEmpty.classList.toggle("hidden", hist.length > 0);
  hist.forEach((entry) => {
    const li = document.createElement("li");
    li.className = "history-item";
    const d = new Date(entry.time);
    const timeStr =
      d.toLocaleDateString(undefined, { day: "numeric", month: "short" }) +
      ", " +
      d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
    li.innerHTML =
      '<span class="history-icon">' +
      historyIcon(entry.action) +
      '</span><div class="history-body"><strong>' +
      entry.action +
      "</strong> <span class='history-task'>" +
      entry.title +
      "</span><small>" +
      timeStr +
      "</small></div>";
    historyList.appendChild(li);
  });
}

/* ================= VIEW SWITCHING ================= */

function formatTime() {
  const now = new Date();
  let hours = now.getHours();
  const minutes = now.getMinutes();
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;
  return String(hours).padStart(2, "0") + ":" + String(minutes).padStart(2, "0") + " " + ampm;
}

function updateDateTime() {
  const now = new Date();
  const options = { weekday: "long", day: "numeric", month: "long", year: "numeric" };
  datetimeEl.textContent = now.toLocaleDateString(undefined, options) + " - " + formatTime();
}

function updateGreeting() {
  headerUsername.textContent = currentUser;
  updateDateTime();
}

function enterApp() {
  currentUser = getSession();
  if (!currentUser) return;

  authView.classList.add("hidden");
  appView.classList.remove("hidden");
  startQuoteRotation();
  updateGreeting();
  applySettings();
  setInterval(updateDateTime, 30000);

  const tasks = loadTasks();
  const overdueCount = tasks.filter(isOverdue).length;
  if (overdueCount > 0) {
    setTimeout(() => showToast(overdueCount + " task(s) are overdue. Review them!", "warning"), 800);
  }

  renderTasks();
  renderStats();
}

if (getSession()) {
  enterApp();
} else {
  authView.classList.remove("hidden");
}
