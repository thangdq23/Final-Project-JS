const api = "https://api-class-o1lo.onrender.com/api/thangdq23";

async function login(email, password) {
  try {
    const { data } = await axios.post(`${api}/auth/login`, { email, password });
    const userData = data?.data || data;
    localStorage.setItem("user", JSON.stringify(userData));
    alert("Đăng nhập thành công");
    return userData;
  } catch (error) {
    alert(error.response?.data?.message || "Lỗi đăng nhập");
    throw error;
  }
}

async function register(email, password) {
  try {
    const { data } = await axios.post(`${api}/auth/register`, {
      email,
      password,
    });
    alert("Đăng ký thành công");
    return data;
  } catch (error) {
    alert(error.response?.data?.message || "Lỗi đăng ký");
    throw error;
  }
}

const loginForm = document.querySelector("#login-form");
if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = loginForm.querySelector('input[type="email"]').value.trim();
    const password = loginForm
      .querySelector('input[type="password"]')
      .value.trim();

    if (!email || !password) {
      alert("Vui lòng nhập đầy đủ thông tin");
      return;
    }

    await login(email, password);
    window.location.href = "index.html";
  });
}

const registerForm = document.querySelector("#register-form");
if (registerForm) {
  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const inputs = registerForm.querySelectorAll("input");
    const email = inputs[0].value.trim();
    const password = inputs[1].value.trim();
    const confirm = inputs[2].value.trim();

    const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!email || !password || !confirm) {
      alert("Vui lòng nhập đầy đủ thông tin");
      return;
    }

    if (!EMAIL_REGEX.test(email)) {
      alert("Vui lòng nhập địa chỉ email hợp lệ");
      return;
    }

    if (password.length < 6) {
      alert("Mật khẩu phải có ít nhất 6 ký tự");
      return;
    }

    if (password !== confirm) {
      alert("Mật khẩu xác nhận không khớp");
      return;
    }

    await register(email, password);
    window.location.href = "login.html";
  });
}

(function () {
  const user = JSON.parse(localStorage.getItem("user"));

  const guestActions = document.querySelector("#guest-actions");
  const userActions = document.querySelector("#user-actions");
  const welcomeText = document.querySelector("#welcome-text");
  const logoutBtn = document.querySelector("#logout-btn");

  if (!guestActions || !userActions) return;

  if (user) {
    guestActions.classList.add("hidden");
    userActions.classList.remove("hidden");
    welcomeText.textContent = `Xin chào, ${user.email || "Người dùng"}`;
  } else {
    guestActions.classList.remove("hidden");
    userActions.classList.add("hidden");
  }

  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      localStorage.removeItem("user");
      window.location.href = "login.html";
    });
  }
})();
