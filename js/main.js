const Main = (function () {
  function ensureAuth() {
    const user = window.StorageAPI.getCurrentUser();
    if (!user) {
      window.location.href = "login.html";
    }
  }

  function getFilters() {
    const status = document.getElementById("state-filter")?.value || "all";
    const search = document.getElementById("search-input")?.value || "";
    return { status, search };
  }

  async function refresh() {
    const { status, search } = getFilters();

    const filters = {};
    if (status !== "all") filters.status = status;
    if (search) filters.q = search;

    const tasks = await window.StorageAPI.loadTasks(filters);
    window.UI.render(tasks);
  }

  async function init() {
    ensureAuth();

    await window.TaskManager.init();

    document.getElementById("add-task-btn").addEventListener("click", () => {
      window.UI.openTaskModal();
    });

    const state = document.getElementById("state-filter");
    const search = document.getElementById("search-input");
    state.addEventListener("change", refresh);
    search.addEventListener("input", debounce(refresh, 200));

    refresh();
  }

  function debounce(fn, ms) {
    let t;
    return (...a) => {
      clearTimeout(t);
      t = setTimeout(() => fn(...a), ms);
    };
  }

  return { init, refresh };
})();

window.Main = Main;

document.addEventListener("DOMContentLoaded", async () => {
  try {
    await Main.init();
  } catch (e) {
    console.error(e);
  }
});
