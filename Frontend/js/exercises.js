
(() => {
  "use strict";

  const API = "http://localhost:3000/api";
  const HISTORY_KEY = "fitmitWorkoutHistory";
  const PROFILE_KEYS = ["fitmitHealthProfile", "fitmitProfile", "fitmitUserProfile"];

  const exercises = [
    {id:"squat",name:"Bodyweight Squats",category:"legs",muscles:"Quads and glutes",equipment:"No equipment",home:true,minutes:4,tags:["full","lower"],impact:"Moderate",steps:["Stand with feet about shoulder-width apart.","Push hips back and bend knees within a comfortable range.","Stand by pushing through your whole foot."]},
    {id:"lunge",name:"Reverse Lunges",category:"legs",muscles:"Quads and glutes",equipment:"No equipment",home:true,minutes:4,tags:["full","lower"],impact:"Moderate",steps:["Stand tall and step one foot backwards.","Lower only as far as comfortable.","Return to standing and alternate sides."]},
    {id:"bridge",name:"Glute Bridges",category:"legs",muscles:"Glutes and hamstrings",equipment:"Mat",home:true,minutes:3,tags:["full","lower"],impact:"Low",steps:["Lie on your back with knees bent.","Lift hips by squeezing your glutes.","Lower slowly without over-arching your back."]},
    {id:"calf",name:"Calf Raises",category:"legs",muscles:"Calves",equipment:"No equipment",home:true,minutes:3,tags:["lower"],impact:"Low",steps:["Stand near a stable support.","Rise onto the balls of your feet.","Lower slowly with control."]},
    {id:"pushup",name:"Push-ups",category:"chest",muscles:"Chest, triceps and shoulders",equipment:"No equipment",home:true,minutes:4,tags:["full","upper","push"],impact:"Moderate",steps:["Place hands slightly wider than shoulder-width.","Keep your body aligned and lower under control.","Push back up without letting your hips sag."]},
    {id:"incline",name:"Incline Push-ups",category:"chest",muscles:"Chest and triceps",equipment:"Stable counter or bench",home:true,minutes:3,tags:["full","upper","push"],impact:"Low",steps:["Place hands on a stable raised surface.","Keep your body straight.","Lower your chest toward the surface and press up."]},
    {id:"chestpress",name:"Dumbbell Chest Press",category:"chest",muscles:"Chest and triceps",equipment:"Dumbbells and bench",home:false,minutes:5,tags:["upper","push"],impact:"Moderate",steps:["Lie on a stable bench with weights over your chest.","Lower weights under control.","Press up smoothly without bouncing."]},
    {id:"wallpush",name:"Wall Push-ups",category:"chest",muscles:"Chest and shoulders",equipment:"Wall",home:true,minutes:3,tags:["full","upper","push"],impact:"Low",steps:["Stand facing a wall and place hands at chest height.","Bend elbows and lean toward the wall.","Push away smoothly."]},
    {id:"row",name:"Dumbbell Rows",category:"back",muscles:"Lats, upper back and biceps",equipment:"Dumbbells and support",home:false,minutes:5,tags:["upper","pull"],impact:"Moderate",steps:["Support yourself on a stable bench.","Pull a dumbbell toward your hip.","Lower slowly without twisting your torso."]},
    {id:"pulldown",name:"Lat Pulldown",category:"back",muscles:"Lats and biceps",equipment:"Cable machine",home:false,minutes:5,tags:["upper","pull"],impact:"Moderate",steps:["Sit tall and secure your thighs.","Pull the bar toward your upper chest.","Return slowly without jerking the weight."]},
    {id:"bandrow",name:"Resistance Band Rows",category:"back",muscles:"Upper back and biceps",equipment:"Resistance band",home:true,minutes:4,tags:["upper","pull"],impact:"Low",steps:["Secure a suitable band to a stable anchor.","Pull elbows back near your body.","Return slowly while maintaining control."]},
    {id:"bird",name:"Bird Dog",category:"core",muscles:"Core and back stability",equipment:"Mat",home:true,minutes:4,tags:["full","core"],impact:"Low",steps:["Start on hands and knees with a neutral spine.","Extend opposite arm and leg without rotating your hips.","Return and switch sides."]},
    {id:"deadbug",name:"Dead Bug",category:"core",muscles:"Deep core and abdominals",equipment:"Mat",home:true,minutes:4,tags:["full","core"],impact:"Low",steps:["Lie on your back with arms raised and knees bent.","Lower opposite arm and leg while keeping your back comfortable.","Return and alternate sides."]},
    {id:"plank",name:"Forearm Plank",category:"core",muscles:"Core and shoulders",equipment:"Mat",home:true,minutes:3,tags:["full","core"],impact:"Low",steps:["Place forearms beneath your shoulders.","Brace gently and keep your body aligned.","Breathe steadily and stop when form breaks."]},
    {id:"bicycle",name:"Bicycle Crunches",category:"core",muscles:"Abdominals and obliques",equipment:"Mat",home:true,minutes:3,tags:["core"],impact:"Moderate",steps:["Lie on your back and support your head lightly.","Rotate your torso toward the opposite knee.","Alternate slowly without pulling your neck."]},
    {id:"shouldertap",name:"Shoulder Taps",category:"shoulders",muscles:"Shoulders and core",equipment:"No equipment",home:true,minutes:3,tags:["upper","core"],impact:"Moderate",steps:["Start in a high plank or incline plank.","Tap one shoulder with the opposite hand.","Alternate while keeping hips as steady as possible."]},
    {id:"armcircles",name:"Arm Circles",category:"shoulders",muscles:"Shoulders",equipment:"No equipment",home:true,minutes:2,tags:["upper","push","warmup"],impact:"Low",steps:["Stand with arms comfortably extended.","Make small controlled circles forward.","Reverse direction without forcing your shoulders."]},
    {id:"lateral",name:"Dumbbell Lateral Raises",category:"shoulders",muscles:"Side deltoids",equipment:"Light dumbbells",home:false,minutes:4,tags:["upper","push"],impact:"Low",steps:["Stand with light weights by your sides.","Raise arms outward to a comfortable height.","Lower slowly without swinging."]},
    {id:"curl",name:"Biceps Curls",category:"arms",muscles:"Biceps and forearms",equipment:"Dumbbells",home:false,minutes:4,tags:["upper","pull"],impact:"Low",steps:["Stand tall with dumbbells at your sides.","Curl without swinging your torso.","Lower slowly."]},
    {id:"hammer",name:"Hammer Curls",category:"arms",muscles:"Biceps and forearms",equipment:"Dumbbells",home:false,minutes:4,tags:["upper","pull"],impact:"Low",steps:["Hold weights with palms facing each other.","Curl while keeping elbows near your sides.","Lower with control."]},
    {id:"triceps",name:"Triceps Extensions",category:"arms",muscles:"Triceps",equipment:"Dumbbell",home:false,minutes:4,tags:["upper","push"],impact:"Low",steps:["Choose a comfortable, light starting weight.","Bend and extend elbows smoothly.","Avoid forcing your shoulder or elbow range."]},
    {id:"march",name:"Marching in Place",category:"cardio",muscles:"Legs and cardiovascular system",equipment:"No equipment",home:true,minutes:3,tags:["full","cardio","warmup"],impact:"Low",steps:["Stand tall and march in place.","Swing arms naturally.","Adjust speed so you can still speak comfortably."]},
    {id:"walk",name:"Brisk Walking",category:"cardio",muscles:"Legs and cardiovascular system",equipment:"Walking space or treadmill",home:true,minutes:8,tags:["full","cardio"],impact:"Low",steps:["Begin at an easy pace.","Walk briskly while still being able to talk.","Slow down gradually to cool down."]},
    {id:"stepjack",name:"Step Jacks",category:"cardio",muscles:"Legs and shoulders",equipment:"No equipment",home:true,minutes:3,tags:["full","cardio"],impact:"Low",steps:["Step one foot outward while raising your arms.","Return to the centre and switch sides.","Keep a steady rhythm without jumping."]},
    {id:"jacks",name:"Jumping Jacks",category:"cardio",muscles:"Full body and cardiovascular system",equipment:"No equipment",home:true,minutes:3,tags:["full","cardio"],impact:"High",steps:["Jump feet apart while raising arms.","Return to the starting position.","Use step jacks if jumping is uncomfortable."]},
    {id:"climber",name:"Mountain Climbers",category:"cardio",muscles:"Core, shoulders and legs",equipment:"No equipment",home:true,minutes:3,tags:["full","cardio","core"],impact:"High",steps:["Start in a strong plank position.","Bring one knee forward and switch legs.","Use an elevated stable surface to reduce intensity."]},
    {id:"wall",name:"Wall Sit",category:"legs",muscles:"Quads and glutes",equipment:"Wall",home:true,minutes:3,tags:["lower"],impact:"Low",steps:["Lean your back against a wall.","Slide down to a comfortable knee angle.","Hold while breathing steadily."]},
    {id:"stepup",name:"Step-ups",category:"legs",muscles:"Quads and glutes",equipment:"Stable low step",home:true,minutes:4,tags:["full","lower"],impact:"Moderate",steps:["Place your whole foot on a stable step.","Step up with control.","Step down carefully and switch sides."]},
    {id:"superman",name:"Superman Hold",category:"back",muscles:"Back extensors and glutes",equipment:"Mat",home:true,minutes:3,tags:["pull","core"],impact:"Low",steps:["Lie face down with your neck neutral.","Lift arms and legs slightly only if comfortable.","Lower slowly. Skip if it aggravates back pain."]},
    {id:"hinge",name:"Bodyweight Hip Hinge",category:"legs",muscles:"Glutes and hamstrings",equipment:"No equipment",home:true,minutes:3,tags:["full","lower"],impact:"Low",steps:["Stand with knees softly bent.","Move hips backward while keeping your spine comfortable.","Return to standing. Stop if it causes pain."]}
  ];

  const $ = id => document.getElementById(id);
  let profile = null;
  let plan = [];
  let category = "all";
  let toastTimer;

  function readLocalProfile() {
    for (const key of PROFILE_KEYS) {
      try {
        const data = JSON.parse(localStorage.getItem(key) || "null");
        if (data && typeof data === "object") {
          profile = data.profile && typeof data.profile === "object"
            ? { ...data, ...data.profile }
            : data;
          return;
        }
      } catch (_) {}
    }
  }

  function normalGoal(value) {
    const v = String(value || "").toLowerCase();
    if (v.includes("lose") || v.includes("fat")) return "lose";
    if (v.includes("gain") || v.includes("weight")) return "gain";
    if (v.includes("muscle") || v.includes("strength")) return "muscle";
    if (v.includes("maintain")) return "maintain";
    return "general";
  }

  function normalLevel(value) {
    const v = String(value || "").toLowerCase();
    if (v.includes("advanced")) return "advanced";
    if (v.includes("intermediate") || v.includes("regular")) return "intermediate";
    if (v.includes("beginner") || v.includes("new")) return "beginner";
    return "beginner";
  }

  async function loadProfile() {
    readLocalProfile();
    try {
      const response = await fetch(`${API}/profile`, { credentials: "include" });
      if (response.ok) {
        const data = await response.json();
        const saved = data.profile || data.user?.profile || data.user || data;
        profile = { ...(profile || {}), ...(saved || {}) };
        if (data.user?.name) profile.name = data.user.name;
        $("profileTitle").textContent = profile.name
          ? `Welcome back, ${profile.name}`
          : "Your profile is connected";
        $("profileStatus").textContent =
          "Saved profile details loaded. Confirm your goal and training choices below.";
      } else {
        $("profileTitle").textContent = "Build a workout that fits you";
        $("profileStatus").textContent =
          "No signed-in profile was found. You can still generate a plan below.";
      }
    } catch (_) {
      $("profileTitle").textContent = "Build a workout that fits you";
      $("profileStatus").textContent =
        profile ? "Using locally saved profile details where available."
          : "Profile API unavailable. You can still generate a workout.";
    }

    const savedGoal = profile?.goal || profile?.fitnessGoal || profile?.weightGoal;
    if (savedGoal) $("goal").value = normalGoal(savedGoal);

    const savedLevel = profile?.experience || profile?.fitnessLevel || profile?.fitnessExperience;
    if (savedLevel) $("experience").value = normalLevel(savedLevel);

    const savedEnvironment = profile?.environment || profile?.trainingEnvironment || profile?.workoutPlace;
    if (savedEnvironment) {
      const v = String(savedEnvironment).toLowerCase();
      if (v.includes("gym")) $("environment").value = "gym";
      else if (v.includes("home")) $("environment").value = "home";
    }
  }

  function getLevel() {
    if ($("experience").value !== "auto") return $("experience").value;
    return normalLevel(profile?.experience || profile?.fitnessLevel || profile?.fitnessExperience);
  }

  function availableEquipment(ex) {
    const environment = $("environment").value;
    const equipment = $("equipment").value;
    if (environment === "home" && !ex.home) return false;
    if (equipment === "none") {
      return /no equipment|mat|wall|stable low step/i.test(ex.equipment);
    }
    if (equipment === "basic") {
      return ex.home || /dumbbell|band|mat/i.test(ex.equipment);
    }
    if (equipment === "full") return environment === "gym" || ex.home;
    if (environment === "gym") return true;
    return ex.home;
  }

  function levelPrescription(level, ex) {
    const values = {
      beginner: ["2 sets × 8–10 reps", "2 sets × 6–8 reps", "2 × 15–25 seconds"],
      intermediate: ["3 sets × 10–12 reps", "3 sets × 8–10 reps", "3 × 30–40 seconds"],
      advanced: ["3–4 sets × 10–15 reps", "3–4 sets × 8–12 reps", "3 × 40–50 seconds"]
    };
    if (ex.id === "plank" || ex.id === "wall") return values[level][2];
    if (ex.impact === "High") return level === "beginner" ? "3 × 15 seconds; low-impact option" : level === "intermediate" ? "3 × 25 seconds" : "4 × 30 seconds";
    return values[level][ex.impact === "Moderate" ? 1 : 0];
  }

  function focusTags(focus) {
    return ({
      full: ["full", "upper", "lower", "core", "cardio"],
      upper: ["upper", "push", "pull"],
      lower: ["lower"],
      core: ["core"],
      cardio: ["cardio"],
      push: ["push"],
      pull: ["pull"]
    })[focus] || ["full"];
  }

  function generateWorkout() {
    const goal = $("goal").value;
    const environment = $("environment").value;
    const duration = Number($("duration").value);
    const level = getLevel();
    const focus = $("focus").value;
    const tags = focusTags(focus);

    let candidates = exercises.filter(ex =>
      availableEquipment(ex) &&
      ex.tags.some(tag => tags.includes(tag)) &&
      !ex.tags.includes("warmup")
    );

    if (goal === "lose") {
      candidates.sort((a, b) => Number(b.category === "cardio") - Number(a.category === "cardio"));
    } else if (goal === "gain" || goal === "muscle") {
      candidates = candidates.filter(ex => ex.category !== "cardio");
    }

    const max = duration <= 15 ? 4 : duration <= 20 ? 5 :
      duration <= 30 ? 6 : duration <= 45 ? 8 : 10;

    const categoryOrder = focus === "full"
      ? ["legs", "chest", "back", "core", "cardio"]
      : focus === "upper" ? ["chest", "back", "shoulders", "arms"]
      : focus === "lower" ? ["legs"]
      : focus === "core" ? ["core"]
      : focus === "cardio" ? ["cardio", "legs"]
      : focus === "push" ? ["chest", "shoulders", "arms"]
      : ["back", "arms", "shoulders"];

    const chosen = [];
    for (const cat of categoryOrder) {
      const match = candidates.find(ex => ex.category === cat && !chosen.includes(ex));
      if (match && chosen.length < max) chosen.push(match);
    }
    for (const ex of candidates) {
      if (chosen.length >= max) break;
      if (!chosen.includes(ex)) chosen.push(ex);
    }

    if (!chosen.length) {
      $("formMessage").textContent =
        "No matching exercises for these settings. Try another equipment or focus option.";
      return;
    }

    plan = chosen.map(ex => ({ ...ex, completed: false, prescription: levelPrescription(level, ex) }));

    $("results").hidden = false;
    $("planDuration").textContent = `${duration} min`;
    $("planCount").textContent = plan.length;
    $("planLevel").textContent = level[0].toUpperCase() + level.slice(1);
    renderPlan();
    $("formMessage").textContent =
      "Plan generated. It is a general template—adjust it to your ability.";
    $("results").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, c => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[c]);
  }

  function renderPlan() {
    $("planList").innerHTML = plan.map((ex, i) => `
      <article class="plan-card ${ex.completed ? "completed" : ""}">
        <div class="plan-number">${ex.completed ? "✓" : String(i + 1).padStart(2, "0")}</div>
        <div>
          <h3>${escapeHTML(ex.name)}</h3>
          <p>${escapeHTML(ex.muscles)}</p>
          <div class="plan-tags">
            <span>${escapeHTML(ex.prescription)}</span>
            <span>${escapeHTML(ex.equipment)}</span>
          </div>
        </div>
        <div class="plan-actions">
          <button class="details-button" data-details="${ex.id}" type="button">Details</button>
          <button class="complete-button" data-complete="${ex.id}" type="button">${ex.completed ? "Done ✓" : "Mark done"}</button>
        </div>
      </article>
    `).join("");

    const done = plan.filter(ex => ex.completed).length;
    $("progressText").textContent = `${done} of ${plan.length} completed`;
    $("progressBar").style.width = `${plan.length ? done / plan.length * 100 : 0}%`;
    $("finishTitle").textContent = done === plan.length ? "All movements completed!" : "Keep your pace steady.";
    $("finishText").textContent = done === plan.length
      ? "Nice work. Finish and save your session."
      : "Take your time and prioritize safe technique.";
  }

  function renderLibrary() {
    const query = $("search").value.trim().toLowerCase();
    const found = exercises.filter(ex =>
      (category === "all" || ex.category === category) &&
      `${ex.name} ${ex.category} ${ex.muscles} ${ex.equipment}`.toLowerCase().includes(query)
    );

    $("libraryGrid").innerHTML = found.map(ex => `
      <article class="library-card">
        <span class="category">${escapeHTML(ex.category)}</span>
        <h3>${escapeHTML(ex.name)}</h3>
        <p>${escapeHTML(ex.muscles)} · ${escapeHTML(ex.equipment)}</p>
        <button data-details="${ex.id}" type="button">View instructions ↗</button>
      </article>
    `).join("");
    $("emptyLibrary").hidden = found.length > 0;
  }

  function showDetails(id) {
    const ex = exercises.find(item => item.id === id);
    if (!ex) return;

    $("dialogContent").innerHTML = `
      <p class="eyebrow">${escapeHTML(ex.category)} · ${escapeHTML(ex.equipment)}</p>
      <h3>${escapeHTML(ex.name)}</h3>
      <p>Target muscles: ${escapeHTML(ex.muscles)}.</p>
      <h4>HOW TO PERFORM</h4>
      <ol>${ex.steps.map(step => `<li>${escapeHTML(step)}</li>`).join("")}</ol>
      <h4>SUGGESTED STARTING POINT</h4>
      <p>${escapeHTML(levelPrescription("beginner", ex))}. Start comfortably and prioritize form.</p>
    `;
    $("exerciseDialog").showModal();
  }

  function toast(message) {
    $("toast").textContent = message;
    $("toast").classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $("toast").classList.remove("show"), 2600);
  }

  function finishWorkout() {
    const done = plan.filter(ex => ex.completed);
    if (!plan.length || !done.length) {
      toast("Generate a workout and mark at least one exercise complete first.");
      return;
    }

    const history = (() => {
      try {
        const value = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
        return Array.isArray(value) ? value : [];
      } catch (_) { return []; }
    })();

    history.unshift({
      id: `workout-${Date.now()}`,
      date: new Date().toISOString(),
      goal: $("goal").value,
      environment: $("environment").value,
      duration: Number($("duration").value),
      focus: $("focus").value,
      completedCount: done.length,
      totalCount: plan.length,
      exerciseIds: done.map(ex => ex.id)
    });

    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, 60)));
      toast(`Saved ${done.length} completed exercise(s) on this device.`);
    } catch (_) {
      toast("Could not save workout history in browser storage.");
    }
  }

  $("workoutForm").addEventListener("submit", event => {
    event.preventDefault();
    generateWorkout();
  });

  $("regenerate").addEventListener("click", generateWorkout);
  $("refreshProfile").addEventListener("click", loadProfile);
  $("search").addEventListener("input", renderLibrary);
  $("finishWorkout").addEventListener("click", finishWorkout);
  $("closeDialog").addEventListener("click", () => $("exerciseDialog").close());

  $("filters").addEventListener("click", event => {
    const button = event.target.closest("[data-category]");
    if (!button) return;
    category = button.dataset.category;
    document.querySelectorAll(".filter").forEach(btn =>
      btn.classList.toggle("active", btn === button)
    );
    renderLibrary();
  });

  document.addEventListener("click", event => {
    const details = event.target.closest("[data-details]");
    if (details) showDetails(details.dataset.details);

    const complete = event.target.closest("[data-complete]");
    if (complete) {
      const ex = plan.find(item => item.id === complete.dataset.complete);
      if (ex) {
        ex.completed = !ex.completed;
        renderPlan();
      }
    }
  });

  renderLibrary();
  loadProfile();
})();
