const express = require("express");
const User = require("../models/User");
const requireAuth = require("../middleware/auth");

const router = express.Router();

const allowedValues = {
  sex: ["male", "female", "other", "prefer_not_to_say"],
  goal: ["lose_weight", "maintain", "gain_muscle", "gain_weight"],
  experience: ["beginner", "intermediate", "advanced"],
  environment: ["home", "gym", "both"],
  dietPreference: ["vegetarian", "eggetarian", "non_vegetarian", "vegan"]
};

function validateProfile(body) {
  const age = Number(body.age);
  const heightCm = Number(body.heightCm);
  const weightKg = Number(body.weightKg);
  const workoutMinutes = Number(body.workoutMinutes);

  if (!Number.isInteger(age) || age < 13 || age > 120) {
    return "Age must be between 13 and 120.";
  }

  if (!Number.isFinite(heightCm) || heightCm < 50 || heightCm > 300) {
    return "Enter a valid height in centimetres.";
  }

  if (!Number.isFinite(weightKg) || weightKg < 10 || weightKg > 700) {
    return "Enter a valid weight in kilograms.";
  }

  if (
    !Number.isInteger(workoutMinutes) ||
    workoutMinutes < 5 ||
    workoutMinutes > 300
  ) {
    return "Workout duration must be between 5 and 300 minutes.";
  }

  for (const [field, values] of Object.entries(allowedValues)) {
    if (!values.includes(body[field])) {
      return `Please select a valid ${field}.`;
    }
  }

  if (
    body.equipment !== undefined &&
    (!Array.isArray(body.equipment) ||
      body.equipment.length > 30 ||
      !body.equipment.every(
        (item) => typeof item === "string" && item.trim().length > 0 && item.length <= 60
      ))
  ) {
    return "Please select valid workout equipment.";
  }

  return null;
}

function serializeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    profile: user.profile,
    profileCompleted: user.profileCompleted
  };
}

// Get the signed-in user's profile.
router.get("/", requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ message: "Account not found." });
    }

    return res.json({ user: serializeUser(user) });
  } catch (error) {
    console.error("Profile retrieval error:", error.message);
    return res.status(500).json({
      message: "Unable to load your profile."
    });
  }
});

// Update the signed-in user's personal and fitness details.
router.put("/", requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ message: "Account not found." });
    }

    const body = req.body || {};

    // Update name only when supplied.
    if (body.name !== undefined) {
      if (
        typeof body.name !== "string" ||
        body.name.trim().length < 2 ||
        body.name.trim().length > 80
      ) {
        return res.status(400).json({
          message: "Name must be between 2 and 80 characters."
        });
      }

      user.name = body.name.trim();
    }

    // Email changes are supported, but changing an email should
    // eventually be paired with an email-verification flow.
    if (body.email !== undefined) {
      if (
        typeof body.email !== "string" ||
        body.email.trim().length > 254 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())
      ) {
        return res.status(400).json({
          message: "Enter a valid email address."
        });
      }

      user.email = body.email.trim().toLowerCase();
    }

    // Fitness details are optional unless the user is saving them.
    const profileFields = [
      "age",
      "sex",
      "heightCm",
      "weightKg",
      "goal",
      "experience",
      "environment",
      "workoutMinutes",
      "dietPreference"
    ];

    const hasProfileUpdate = profileFields.some(
      (field) => body[field] !== undefined
    ) || body.equipment !== undefined;

    if (hasProfileUpdate) {
      const mergedProfile = {
        age: body.age ?? user.profile?.age,
        sex: body.sex ?? user.profile?.sex,
        heightCm: body.heightCm ?? user.profile?.heightCm,
        weightKg: body.weightKg ?? user.profile?.weightKg,
        goal: body.goal ?? user.profile?.goal,
        experience: body.experience ?? user.profile?.experience,
        environment: body.environment ?? user.profile?.environment,
        workoutMinutes: body.workoutMinutes ?? user.profile?.workoutMinutes,
        dietPreference: body.dietPreference ?? user.profile?.dietPreference,
        equipment: body.equipment ?? user.profile?.equipment ?? []
      };

      // Validate the complete profile before saving.
      const validationError = validateProfile(mergedProfile);

      if (validationError) {
        return res.status(400).json({ message: validationError });
      }

      user.profile = {
        age: Number(mergedProfile.age),
        sex: mergedProfile.sex,
        heightCm: Number(mergedProfile.heightCm),
        weightKg: Number(mergedProfile.weightKg),
        goal: mergedProfile.goal,
        experience: mergedProfile.experience,
        environment: mergedProfile.environment,
        workoutMinutes: Number(mergedProfile.workoutMinutes),
        dietPreference: mergedProfile.dietPreference,
        equipment: mergedProfile.equipment.map((item) => item.trim())
      };

      user.profileCompleted = true;
    }

    await user.save();

    return res.json({
      message: "Your profile has been saved.",
      user: serializeUser(user)
    });
  } catch (error) {
    if (error.code === 11000 && error.keyPattern?.email) {
      return res.status(409).json({
        message: "That email address is already in use."
      });
    }

    console.error("Profile save error:", error.message);
    return res.status(500).json({
      message: "Unable to save your profile."
    });
  }
});

module.exports = router;