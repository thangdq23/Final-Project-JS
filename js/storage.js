const STORAGE_PREFIX = "todo_app_v1";
const API_BASE = "https://api-class-o1lo.onrender.com/api/thangdq23";

const StorageAPI = {
  getCurrentUser() {
    try {
      return JSON.parse(localStorage.getItem("user"));
    } catch (e) {
      return null;
    }
  },

  _keyFor(user) {
    if (!user) return `${STORAGE_PREFIX}_tasks_guest`;
    const id =
      (user.user && user.user.email) ||
      user.email ||
      user.id ||
      user.name ||
      "user";
    return `${STORAGE_PREFIX}_tasks_${id}`;
  },

  _loadLocal() {
    const user = this.getCurrentUser();
    const key = this._keyFor(user);
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  },

  _saveLocal(tasks) {
    const user = this.getCurrentUser();
    const key = this._keyFor(user);
    localStorage.setItem(key, JSON.stringify(tasks));
  },

  _normalize(doc) {
    if (!doc) return doc;
    const t = Object.assign({}, doc);
    if (t._id && !t.id) {
      t.id = t._id;
    }
    return t;
  },

  async loadTasks(filters = {}) {
    const user = this.getCurrentUser();
    if (user && user.accessToken) {
      try {
        const params = {
          userId: user.user?._id || user.id || user.email,
          ...filters,
        };

        const res = await axios.get(`${API_BASE}/tasks`, {
          headers: { Authorization: `Bearer ${user.accessToken}` },
          params,
        });

        const data = res.data?.data || [];
        const normalized = data.map((d) => this._normalize(d));
        this._saveLocal(normalized);
        return normalized;
      } catch (e) {
        return this._loadLocal();
      }
    }
    return this._loadLocal();
  },

  async createTask(payload) {
    const user = this.getCurrentUser();
    if (user && user.accessToken) {
      try {
        const res = await axios.post(`${API_BASE}/tasks`, payload, {
          headers: { Authorization: `Bearer ${user.accessToken}` },
        });
        const doc = res.data && res.data.data ? res.data.data : null;
        const normalized = this._normalize(doc);
        const all = this._loadLocal();
        all.unshift(normalized);
        this._saveLocal(all);
        return normalized;
      } catch (e) {}
    }

    const localId =
      Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    const t = Object.assign({ id: localId }, payload, {
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
    const all = this._loadLocal();
    all.unshift(t);
    this._saveLocal(all);
    return t;
  },

  async updateTask(id, updates) {
    const user = this.getCurrentUser();
    if (user && user.accessToken && id) {
      try {
        const res = await axios.patch(`${API_BASE}/tasks/${id}`, updates, {
          headers: { Authorization: `Bearer ${user.accessToken}` },
        });
        const doc = res.data && res.data.data ? res.data.data : null;
        const normalized = this._normalize(doc);
        const all = this._loadLocal();
        const i = all.findIndex((x) => x.id === id);
        if (i !== -1) {
          all[i] = normalized;
        }
        this._saveLocal(all);
        return normalized;
      } catch (e) {}
    }

    const all = this._loadLocal();
    const i = all.findIndex((x) => x.id === id);
    if (i !== -1) {
      all[i] = Object.assign({}, all[i], updates, { updatedAt: Date.now() });
      this._saveLocal(all);
      return all[i];
    }
    return null;
  },

  async deleteTask(id) {
    const user = this.getCurrentUser();
    if (user && user.accessToken && id) {
      try {
        await axios.delete(`${API_BASE}/tasks/${id}`, {
          headers: { Authorization: `Bearer ${user.accessToken}` },
        });
        const all = this._loadLocal().filter((x) => x.id !== id);
        this._saveLocal(all);
        return true;
      } catch (e) {}
    }

    const all = this._loadLocal().filter((x) => x.id !== id);
    this._saveLocal(all);
    return true;
  },
};

window.StorageAPI = StorageAPI;
