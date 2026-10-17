
const API_BASE = "https://fitmit-backend.onrender.com/api";

const form = document.getElementById("profile-form");
const message = document.getElementById("message");
const button = document.getElementById("save-button");
const label = document.getElementById("save-label");
const progress = document.getElementById("progress-fill");

const fields = [
  "age", "sex", "heightCm", "weightKg", "goal",
  "experience", "environment", "workoutMinutes", "dietPreference"
];

function showMessage(text, success = false) {
  message.textContent = text;
  message.classList.toggle("success", success);
  message.hidden = false;
}

async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    }
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(result.message || "Request failed. Please try again.");
  }

  return result;
}

function updateProgress() {
  const completed = fields.filter((id) => {
    const element = document.getElementById(id);
    return element.value.trim() !== "" && element.checkValidity();
  }).length;

  progress.style.width = `${(completed / fields.length) * 100}%`;
}

fields.forEach((id) => {
  document.getElementById(id).addEventListener("input", updateProgress);
  document.getElementById(id).addEventListener("change", updateProgress);
});

async function loadExistingProfile() {
  try {
    const result = await apiRequest("/auth/me");
    const user = result.user;

    if (user.profileCompleted) {
      window.location.replace("dashboard.html");
      return;
    }

    const profile = user.profile || {};

    fields.forEach((id) => {
      if (profile[id] !== undefined && profile[id] !== null) {
        document.getElementById(id).value = profile[id];
      }
    });

    updateProgress();
  } catch (error) {
    if (error.message.toLowerCase().includes("sign in")) {
      window.location.replace("../index.html");
      return;
    }

    showMessage(error.message);
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  message.hidden = true;

  if (!form.reportValidity()) return;

  const profile = {};

  fields.forEach((id) => {
    const element = document.getElementById(id);
    profile[id] = element.type === "number"
      ? Number(element.value)
      : element.value;
  });

  button.disabled = true;
  label.textContent = "Saving your profile...";

  try {
    const result = await apiRequest("/profile", {
      method: "PUT",
      body: JSON.stringify(profile)
    });

    if (result.user && result.user.profileCompleted) {
      window.location.replace("dashboard.html");
    } else {
      showMessage("Profile saved, but the server did not confirm completion. Please check the backend.", false);
    }
  } catch (error) {
    showMessage(error.message);
  } finally {
    button.disabled = false;
    label.textContent = "Save profile & continue";
  }
});

loadExistingProfile();
