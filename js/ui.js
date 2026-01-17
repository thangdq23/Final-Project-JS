const UI = (function () {
  const lists = {
    todo: document.getElementById("todo-list"),
    doing: document.getElementById("doing-list"),
    done: document.getElementById("done-list"),
  };

  function priorityBadge(priority) {
    if (priority === "high")
      return '<span class="text-xs bg-gradient-to-r from-red-100 to-red-50 text-red-700 px-3 py-1.5 rounded-full font-medium">High</span>';
    if (priority === "medium")
      return '<span class="text-xs bg-gradient-to-r from-amber-100 to-amber-50 text-amber-700 px-3 py-1.5 rounded-full font-medium">Medium</span>';
    return '<span class="text-xs bg-gradient-to-r from-green-100 to-green-50 text-green-700 px-3 py-1.5 rounded-full font-medium">Low</span>';
  }

  function renderTaskCard(task) {
    return `
      <div class="bg-gradient-to-br from-white to-gray-50 p-5 rounded-xl border border-gray-200 ${
        task.priority === "high"
          ? "border-l-4 border-l-red-500"
          : task.priority === "medium"
          ? "border-l-4 border-l-amber-500"
          : "border-l-4 border-l-green-500"
      } shadow-sm hover:shadow-md transition duration-200" data-id="${task.id}">
        <div class="flex justify-between items-start gap-3">
          <div class="flex-1">
            <h3 class="font-semibold text-gray-800 text-sm leading-tight">${escapeHtml(
              task.title
            )}</h3>
            ${
              task.description
                ? `<p class="text-sm text-gray-600 mt-2">${escapeHtml(
                    task.description
                  )}</p>`
                : ""
            }
            <p class="text-xs text-gray-500 mt-2 font-medium">📂 ${escapeHtml(
              task.category || "Default"
            )}</p>
          </div>
          <div class="flex flex-col items-end gap-2 flex-shrink-0">
            ${priorityBadge(task.priority)}
            <div class="flex gap-2 text-xs">
              <button data-action="toggle" data-id="${
                task.id
              }" class="text-green-600 hover:text-green-700 font-medium hover:underline transition">${
      task.status === "done" ? "↩ Bỏ" : "✓  Hoàn thành"
    }</button>
              <button data-action="edit" data-id="${
                task.id
              }" class="text-blue-600 hover:text-blue-700 font-medium hover:underline transition">Sửa</button>
              <button data-action="delete" data-id="${
                task.id
              }" class="text-red-600 hover:text-red-700 font-medium hover:underline transition">Xoá</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function clearLists() {
    Object.values(lists).forEach((el) => (el.innerHTML = ""));
  }

  function render(tasks) {
    clearLists();
    const counts = { todo: 0, doing: 0, done: 0 };
    tasks.forEach((t) => {
      const html = renderTaskCard(t);
      counts[t.status] = (counts[t.status] || 0) + 1;
      const container = lists[t.status] || lists.todo;
      container.insertAdjacentHTML("beforeend", html);
    });

    document.getElementById("todo-count").textContent = counts.todo || 0;
    document.getElementById("doing-count").textContent = counts.doing || 0;
    document.getElementById("done-count").textContent = counts.done || 0;
  }

  function escapeHtml(s) {
    return String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function openTaskModal(existing) {
    const isEdit = !!existing;
    const modal = document.createElement("div");
    modal.className =
      "fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50";
    modal.innerHTML = `
      <div class="bg-white rounded-2xl w-11/12 md:w-1/2 p-8 shadow-2xl border border-gray-200">
        <h3 class="text-2xl font-bold mb-6 text-gray-800">${
          isEdit ? "Chỉnh sửa công việc" : "Thêm công việc mới"
        }</h3>
        <form id="task-form" class="space-y-5">
          <div>
            <label class="text-sm font-semibold text-gray-700 block mb-2">Tiêu đề</label>
            <input name="title" value="${
              isEdit ? escapeHtml(existing.title) : ""
            }" class="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition" placeholder="Nhập tiêu đề công việc..." required />
          </div>
          <div>
            <label class="text-sm font-semibold text-gray-700 block mb-2">Mô tả (tùy chọn)</label>
            <textarea name="description" class="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition resize-none" rows="3" placeholder="Nhập mô tả chi tiết...">${
              isEdit ? escapeHtml(existing.description || "") : ""
            }</textarea>
          </div>
          <div class="grid grid-cols-3 gap-4">
            <div>
              <label class="text-sm font-semibold text-gray-700 block mb-2">Mức độ ưu tiên</label>
              <select name="priority" class="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 transition">
                <option value="high" ${
                  isEdit && existing.priority === "high" ? "selected" : ""
                }>🔴 High</option>
                <option value="medium" ${
                  isEdit && existing.priority === "medium" ? "selected" : ""
                }>🟡 Medium</option>
                <option value="low" ${
                  isEdit && existing.priority === "low" ? "selected" : ""
                }>🟢 Low</option>
              </select>
            </div>
            <div>
              <label class="text-sm font-semibold text-gray-700 block mb-2">Trạng thái</label>
              <select name="status" class="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 transition">
                <option value="todo" ${
                  !isEdit || existing.status === "todo" ? "selected" : ""
                }>Todo</option>
                <option value="doing" ${
                  isEdit && existing.status === "doing" ? "selected" : ""
                }>Doing</option>
                <option value="done" ${
                  isEdit && existing.status === "done" ? "selected" : ""
                }>Done</option>
              </select>
            </div>
            <div>
              <label class="text-sm font-semibold text-gray-700 block mb-2">Danh mục</label>
              <input name="category" placeholder="" value="${
                isEdit ? escapeHtml(existing.category || "") : ""
              }" class="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 transition" />
            </div>
          </div>

          <div class="flex justify-end gap-3 mt-8 pt-6 border-t border-gray-200">
            <button type="button" id="cancel-modal" class="px-6 py-2.5 rounded-lg border border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition duration-200">Huỷ bỏ</button>
            <button type="submit" class="px-6 py-2.5 rounded-lg bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-medium transition duration-200 shadow-sm hover:shadow-md">Lưu công việc</button>
          </div>
        </form>
      </div>
    `;

    document.body.appendChild(modal);

    const form = modal.querySelector("#task-form");
    modal
      .querySelector("#cancel-modal")
      .addEventListener("click", () => modal.remove());

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const payload = {
        title: fd.get("title").trim(),
        description: fd.get("description").trim(),
        priority: fd.get("priority"),
        status: fd.get("status"),
        category: fd.get("category").trim() || "Default",
      };

      if (isEdit) {
        await window.TaskManager.updateTask(existing.id, payload);
      } else {
        await window.TaskManager.addTask(payload);
      }

      modal.remove();
      window.Main && window.Main.refresh();
    });
  }

  document.addEventListener("click", async (e) => {
    const btn = e.target.closest("button[data-action], a[data-action]");
    if (!btn) return;
    const action = btn.getAttribute("data-action");
    const id = btn.getAttribute("data-id");
    if (!action || !id) return;

    if (action === "edit") {
      const task = window.TaskManager._internal().find((t) => t.id === id);
      if (task) openTaskModal(task);
    } else if (action === "delete") {
      if (confirm("Xoá công việc này?")) {
        await window.TaskManager.deleteTask(id);
        window.Main && window.Main.refresh();
      }
    } else if (action === "toggle") {
      await window.TaskManager.toggleDone(id);
      window.Main && window.Main.refresh();
    }
  });

  return { render, openTaskModal };
})();

window.UI = UI;
