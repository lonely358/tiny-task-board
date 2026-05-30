const STORAGE_KEY = "tiny-task-board";
const statuses = ["todo", "doing", "done"];

const taskForm = document.querySelector("#taskForm");
const taskTitle = document.querySelector("#taskTitle");
const taskNote = document.querySelector("#taskNote");
const clearDoneButton = document.querySelector("#clearDoneButton");
const taskTemplate = document.querySelector("#taskTemplate");
const lists = {
  todo: document.querySelector("#todoList"),
  doing: document.querySelector("#doingList"),
  done: document.querySelector("#doneList"),
};

let tasks = loadTasks();

function loadTasks() {
  const savedTasks = localStorage.getItem(STORAGE_KEY);

  if (!savedTasks) {
    return [
      {
        id: crypto.randomUUID(),
        title: "Create your first task",
        note: "Tasks are saved in this browser.",
        status: "todo",
      },
    ];
  }

  try {
    return JSON.parse(savedTasks);
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function renderTasks() {
  Object.values(lists).forEach((list) => {
    list.innerHTML = "";
  });

  tasks.forEach((task) => {
    const card = taskTemplate.content.firstElementChild.cloneNode(true);
    card.querySelector(".task-title").textContent = task.title;
    card.querySelector(".task-note").textContent = task.note || "No note added.";

    const currentIndex = statuses.indexOf(task.status);
    const leftButton = card.querySelector(".move-left");
    const rightButton = card.querySelector(".move-right");
    leftButton.disabled = currentIndex === 0;
    rightButton.disabled = currentIndex === statuses.length - 1;

    leftButton.addEventListener("click", () => moveTask(task.id, -1));
    rightButton.addEventListener("click", () => moveTask(task.id, 1));
    card.querySelector(".delete-task").addEventListener("click", () => deleteTask(task.id));

    lists[task.status].append(card);
  });
}

function addTask(title, note) {
  tasks.unshift({
    id: crypto.randomUUID(),
    title,
    note,
    status: "todo",
  });
  saveTasks();
  renderTasks();
}

function moveTask(taskId, direction) {
  tasks = tasks.map((task) => {
    if (task.id !== taskId) {
      return task;
    }

    const nextIndex = statuses.indexOf(task.status) + direction;
    return {
      ...task,
      status: statuses[Math.max(0, Math.min(statuses.length - 1, nextIndex))],
    };
  });
  saveTasks();
  renderTasks();
}

function deleteTask(taskId) {
  tasks = tasks.filter((task) => task.id !== taskId);
  saveTasks();
  renderTasks();
}

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  addTask(taskTitle.value.trim(), taskNote.value.trim());
  taskForm.reset();
  taskTitle.focus();
});

clearDoneButton.addEventListener("click", () => {
  tasks = tasks.filter((task) => task.status !== "done");
  saveTasks();
  renderTasks();
});

renderTasks();
