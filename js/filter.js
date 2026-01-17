
const Filter = {
  byStatus(tasks, status) {
    if (!status || status === "all") return tasks;
    return tasks.filter((t) => t.status === status);
  },

  bySearch(tasks, q) {
    if (!q) return tasks;
    const s = q.trim().toLowerCase();
    return tasks.filter(
      (t) =>
        t.title.toLowerCase().includes(s) ||
        (t.description || "").toLowerCase().includes(s) ||
        (t.category || "").toLowerCase().includes(s)
    );
  },

  byCategory(tasks, category) {
    if (!category || category === "all") return tasks;
    return tasks.filter((t) => t.category === category);
  },
};

window.Filter = Filter;
