const TaskManager = (function () {
  let tasks = [];

  function sortTasks(arr) {
    return arr.slice().sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  }

  async function init() {
    const loaded = await window.StorageAPI.loadTasks();
    tasks = Array.isArray(loaded)
      ? loaded.map((t) => Object.assign({}, t))
      : [];
    tasks = sortTasks(tasks);
  }

  function getAll() {
    return tasks.slice();
  }

  async function addTask(data) {
  const user = window.StorageAPI.getCurrentUser();

  const payload = {
    title: data.title || "Untitled",
    description: data.description || "",
    status: data.status || "todo",
    priority: data.priority || "medium",
    category: data.category || "Default",
    userId: user?.user?._id || user?.id || user?.email, 
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };

  const created = await window.StorageAPI.createTask(payload);
  if (created) {
    tasks.unshift(created);
    tasks = sortTasks(tasks);
  }
  return created;
}


  async function updateTask(id, updates) {
    const updated = await window.StorageAPI.updateTask(id, updates);
    if (updated) {
      const i = tasks.findIndex((x) => x.id === id);
      if (i !== -1) tasks[i] = updated;
      else tasks.unshift(updated);
      tasks = sortTasks(tasks);
    }
    return updated;
  }

  async function deleteTask(id) {
    const ok = await window.StorageAPI.deleteTask(id);
    if (ok) {
      tasks = tasks.filter((x) => x.id !== id);
    }
    return ok;
  }

  async function setStatus(id, status) {
    return updateTask(id, { status });
  }

  async function toggleDone(id) {
    const t = tasks.find((x) => x.id === id);
    if (!t) return null;
    const newStatus = t.status === "done" ? "todo" : "done";
    return setStatus(id, newStatus);
  }

  return {
    init,
    getAll,
    addTask,
    updateTask,
    deleteTask,
    setStatus,
    toggleDone,
    _internal: () => tasks,
  };
})();

window.TaskManager = TaskManager;
