
const mongoose = require("mongoose");

const nutritionEntrySchema = new mongoose.Schema(

  {
    foodId: {
      type: String,
      required: true,
      trim: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },

    serving: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60,
    },

    
    meal: {
      type: String,
      enum: ["Breakfast", "Lunch", "Dinner", "Snack"],
      default: "Snack",
      required: true,
    },


    quantity: {
      type: Number,
      required: true,
      min: 0.25,
      max: 100,
    },

    calories: {
      type: Number,
      required: true,
      min: 0,
      max: 100000,
    },

    protein: {
      type: Number,
      required: true,
      min: 0,
      max: 10000,
    },

    carbs: {
      type: Number,
      required: true,
      min: 0,
      max: 10000,
    },

    fat: {
      type: Number,
      required: true,
      min: 0,
      max: 10000,
    },

    fibre: {
      type: Number,
      required: true,
      min: 0,
      max: 10000,
    },
  },
  {
    timestamps: true,
  }
);

const nutritionLogSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    dateKey: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}-\d{2}$/,
    },

    entries: {
      type: [nutritionEntrySchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

// Each user gets one nutrition log per calendar date.
nutritionLogSchema.index(
  { user: 1, dateKey: 1 },
  { unique: true }
);

module.exports = mongoose.model("NutritionLog", nutritionLogSchema);
