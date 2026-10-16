
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254
    },
    passwordHash: {
      type: String,
      required: true,
      select: false
    },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user"
    },
    profileCompleted: {
      type: Boolean,
      default: false
    },
    profile: {
      age: { type: Number, min: 13, max: 120 },
      sex: { type: String, enum: ["male", "female", "other", "prefer_not_to_say"] },
      heightCm: { type: Number, min: 50, max: 300 },
      weightKg: { type: Number, min: 10, max: 700 },
      goal: { type: String, enum: ["lose_weight", "maintain", "gain_muscle", "gain_weight"] },
      experience: { type: String, enum: ["beginner", "intermediate", "advanced"] },
      environment: { type: String, enum: ["home", "gym", "both"] },
      equipment: { type: [String], default: [] },
      workoutMinutes: { type: Number, min: 5, max: 300 },
      dietPreference: { type: String, enum: ["vegetarian", "eggetarian", "non_vegetarian", "vegan"] }
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
