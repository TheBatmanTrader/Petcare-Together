const $ = (id) => document.getElementById(id);
const STORAGE_KEY = "petcare-together-v1";

const starter = {
  pets: [{id: crypto.randomUUID(), name: "Buddy", type: "Dog"}],
  tasks: [
    {id: crypto.randomUUID(), title: "Morning breakfast", pet: "Buddy", category: "Feeding", time: "08:00", assignee: "Family", done: false},
    {id: crypto.randomUUID(), title: "Fresh water check", pet: "Buddy", category: "Water", time: "09:00", assignee: "Anyone", done: false},
    {id: crypto.randomUUID(), title: "Evening walk", pet: "Buddy", category: "Walk", time: "18:00", assignee: "Family", done: false}
  ]
};

let state;
try {
  state = JSON.parse(localStorage.getItem(STORAGE_KEY)) || starter;
} catch {
  state = starter;
}

// Add defaults so existing saved data from earlier versions remains compatible.
state.tasks = (state.tasks || []).map(task => ({
  repeat: "none",
  completedOn: null,
  ...task
}));

function dateKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}-${String(date.getDate()).padStart(2,"0")}`;
}

function weekKey(date = new Date()) {
  const day = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  day.setUTCDate(day.getUTCDate() + 4 - (day.getUTCDay() || 7));
  const yearStart = new Date(Date.UTC(day.getUTCFullYear(), 0, 1));
  const week = Math.ceil((((day - yearStart) / 86400000) + 1) / 7);
  return `${day.getUTCFullYear()}-W${week}`;
}

function refreshRecurringTasks() {
  let changed = false;
  const today = dateKey();
  const thisWeek = weekKey();
  state.tasks.forEach(task => {
    if (!task.done || !task.completedOn || task.repeat === "none") return;
    const shouldReset = task.repeat === "daily"
      ? task.completedOn !== today
      : task.repeat === "weekly" && task.completedOn !== thisWeek;
    if (shouldReset) {
      task.done = false;
      task.completedOn = null;
      changed = true;
    }
  });
  if (changed) localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
refreshRecurringTasks();

const icons = {Dog:"🐶", Cat:"🐱", Bird:"🐦", Other:"🐾"};
const categoryIcon = {Feeding:"🥣", Walk:"🦮", Water:"💧", Grooming:"🧼", Medication:"🩺", Other:"🐾"};

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  render();
}

function render() {
  const filter = $("taskFilter").value;
  const visible = state.tasks
    .filter(task => filter === "all" || (filter === "done" ? task.done : !task.done))
    .sort((a,b) => a.time.localeCompare(b.time));

  $("totalCount").textContent = state.tasks.length;
  $("doneCount").textContent = state.tasks.filter(t => t.done).length;
  $("remainingCount").textContent = state.tasks.filter(t => !t.done).length;

  $("taskList").innerHTML = visible.length ? visible.map(task => `
    <article class="task ${task.done ? "done" : ""}">
      <input class="task-check" type="checkbox" data-task="${task.id}" ${task.done ? "checked" : ""} aria-label="Mark ${escapeHtml(task.title)} completed">
      <div class="task-main">
        <div class="task-title">${categoryIcon[task.category] || "🐾"} ${escapeHtml(task.title)}</div>
        <div class="task-meta">${escapeHtml(task.pet)} · ${escapeHtml(task.category)} · ${escapeHtml(task.assignee || "Unassigned")}</div>
        ${task.repeat && task.repeat !== "none" ? `<span class="repeat-label">↻ ${task.repeat === "daily" ? "Daily" : "Weekly"}</span>` : ""}
      </div>
      <span class="task-time">${escapeHtml(task.time)}</span>
      <button class="delete-task" type="button" data-delete-task="${task.id}" aria-label="Delete ${escapeHtml(task.title)}" title="Delete task">×</button>
    </article>`).join("") : `<div class="empty">No tasks here yet. Add a task to get started.</div>`;

  $("petList").innerHTML = state.pets.length ? state.pets.map(pet => `
    <div class="pet"><span class="pet-avatar">${icons[pet.type] || "🐾"}</span>
      <div><strong>${escapeHtml(pet.name)}</strong><small>${escapeHtml(pet.type)}</small></div>
    </div>`).join("") : `<div class="empty">Add your first pet to get started.</div>`;

  $("taskPet").innerHTML = state.pets.map(p => `<option value="${escapeHtml(p.name)}">${escapeHtml(p.name)}</option>`).join("");
  $("taskPet").disabled = state.pets.length === 0;
  $("addTaskTop").disabled = state.pets.length === 0;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  })[char]);
}

function openTaskDialog() {
  if (!state.pets.length) {
    alert("Add a pet before creating a care task.");
    $("petForm").classList.remove("hidden");
    $("petName").focus();
    return;
  }
  $("taskDialog").showModal();
  $("taskTitle").focus();
}

$("addTaskTop").addEventListener("click", openTaskDialog);
$("closeDialog").addEventListener("click", () => $("taskDialog").close());
$("cancelDialog").addEventListener("click", () => $("taskDialog").close());
$("taskFilter").addEventListener("change", render);

$("taskList").addEventListener("change", event => {
  const id = event.target.dataset.task;
  if (!id) return;
  const task = state.tasks.find(t => t.id === id);
  if (task) {
    task.done = event.target.checked;
    task.completedOn = task.done
      ? (task.repeat === "weekly" ? weekKey() : dateKey())
      : null;
    save();
  }
});

$("taskList").addEventListener("click", event => {
  const button = event.target.closest("[data-delete-task]");
  if (!button) return;
  const task = state.tasks.find(t => t.id === button.dataset.deleteTask);
  if (!task) return;
  if (!confirm(`Delete “${task.title}”?`)) return;
  state.tasks = state.tasks.filter(t => t.id !== task.id);
  save();
});

$("taskForm").addEventListener("submit", event => {
  event.preventDefault();
  const title = $("taskTitle").value.trim();
  if (!title || !state.pets.length) return;
  state.tasks.push({
    id: crypto.randomUUID(),
    title,
    pet: $("taskPet").value,
    category: $("taskCategory").value,
    time: $("taskTime").value,
    assignee: $("taskAssignee").value.trim() || "Unassigned",
    repeat: $("taskRepeat").value,
    completedOn: null,
    done: false
  });
  $("taskForm").reset();
  $("taskTime").value = "08:00";
  $("taskRepeat").value = "none";
  $("taskDialog").close();
  save();
});

$("addPet").addEventListener("click", () => {
  $("petForm").classList.toggle("hidden");
  $("petName").focus();
});

$("petForm").addEventListener("submit", event => {
  event.preventDefault();
  const name = $("petName").value.trim();
  if (!name) return;
  if (state.pets.some(p => p.name.toLowerCase() === name.toLowerCase())) {
    alert("A pet with that name is already on your list.");
    return;
  }
  state.pets.push({id: crypto.randomUUID(), name, type: $("petType").value});
  $("petForm").reset();
  $("petForm").classList.add("hidden");
  save();
});

render();
