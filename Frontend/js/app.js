
const API_URL = "https://fitmit-backend.onrender.com/api";

const form = document.getElementById("auth-form");
const nameField = document.getElementById("name-field");
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const messageBox = document.getElementById("form-message");
const submitButton = document.getElementById("submit-button");
const submitLabel = document.getElementById("submit-label");
const loginTab = document.getElementById("login-tab");
const registerTab = document.getElementById("register-tab");
const title = document.getElementById("form-title");
const subtitle = document.getElementById("form-subtitle");
const switchPrompt = document.getElementById("switch-prompt");
const switchModeButton = document.getElementById("switch-mode");
const forgotButton = document.getElementById("forgot-password");
const passwordToggle = document.getElementById("toggle-password");

let mode = "login";

document.getElementById("current-year").textContent =
  new Date().getFullYear();

function showMessage(message, type = "error") {
  messageBox.textContent = message;
  messageBox.classList.toggle("success", type === "success");
  messageBox.hidden = false;
}

function clearMessage() {
  messageBox.textContent = "";
  messageBox.classList.remove("success");
  messageBox.hidden = true;
}

function setMode(nextMode) {
  mode = nextMode;
  clearMessage();

  const registering = mode === "register";

  nameField.hidden = !registering;
  nameInput.required = registering;
  passwordInput.autocomplete = registering
    ? "new-password"
    : "current-password";

  loginTab.classList.toggle("active", !registering);
  registerTab.classList.toggle("active", registering);

  loginTab.setAttribute("aria-selected", String(!registering));
  registerTab.setAttribute("aria-selected", String(registering));

  title.textContent = registering ? "Start your journey." : "Welcome back.";
  subtitle.textContent = registering
    ? "Create your account and make progress your way."
    : "Sign in to pick up where you left off.";

  submitLabel.textContent = registering ? "Create account" : "Sign in";
  switchPrompt.textContent = registering
    ? "Already have an account?"
    : "New to FITMIT?";

  switchModeButton.textContent = registering
    ? "Sign in"
    : "Create an account";

  document.querySelector(".terms-note").textContent = registering
    ? "By creating an account, you agree to use FITMIT responsibly."
    : "Your journey, your data. Sign in securely to your account.";

  forgotButton.hidden = registering;
}

loginTab.addEventListener("click", () => setMode("login"));
registerTab.addEventListener("click", () => setMode("register"));

switchModeButton.addEventListener("click", () => {
  setMode(mode === "login" ? "register" : "login");
});

passwordToggle.addEventListener("click", () => {
  const isHidden = passwordInput.type === "password";

  passwordInput.type = isHidden ? "text" : "password";
  passwordToggle.textContent = isHidden ? "Hide" : "Show";
  passwordToggle.setAttribute(
    "aria-label",
    isHidden ? "Hide password" : "Show password"
  );
});

forgotButton.addEventListener("click", () => {
  showMessage(
    "Password reset will be available after we configure the secure email reset flow."
  );
});


function getSafeNextPage(user) {
  // New users must complete onboarding first.
  if (!user || !user.profileCompleted) {
    return "/Frontend/pages/onboarding.html";
  }

  return "/Frontend/pages/dashboard.html";
}


async function sendAuthRequest(endpoint, payload) {
  const response = await fetch(`${API_BASE}/auth/${endpoint}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    credentials: "include",
    body: JSON.stringify(payload)
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(result.message || "Something went wrong. Please try again.");
  }

  return result;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearMessage();

  const name = nameInput.value.trim();
  const email = emailInput.value.trim().toLowerCase();
  const password = passwordInput.value;

  if (mode === "register" && !name) {
    showMessage("Please enter your name.");
    nameInput.focus();
    return;
  }

  if (!emailInput.validity.valid || !email) {
    showMessage("Please enter a valid email address.");
    emailInput.focus();
    return;
  }

  if (password.length < 8) {
    showMessage("Your password must contain at least 8 characters.");
    passwordInput.focus();
    return;
  }

  submitButton.disabled = true;
  submitLabel.textContent = mode === "register"
    ? "Creating account..."
    : "Signing in...";

  try {
    const endpoint = mode === "register" ? "register" : "login";
    const payload = mode === "register"
      ? { name, email, password }
      : { email, password };

    const result = await sendAuthRequest(endpoint, payload);

    // The backend should return the user and establish a secure session.
    if (result.user) {
      window.location.href = getSafeNextPage(result.user);
      return;
    }

    showMessage(
      "The server response is missing user information. Check the backend response format."
    );
  } catch (error) {
    if (error instanceof TypeError) {
      showMessage(
        "Cannot connect to FITMIT's server. Start the backend and try again."
      );
    } else {
      showMessage(error.message);
    }
  } finally {
    submitButton.disabled = false;
    submitLabel.textContent = mode === "register"
      ? "Create account"
      : "Sign in";
  }
});

// The real backend will determine whether the user is signed in.
// Do not store passwords or authentication tokens in localStorage.
setMode("login");
