
const express = require("express");
const mongoose = require("mongoose");
const NutritionLog = require("../models/NutritionLog");
const requireAuth = require("../middleware/auth");

const router = express.Router();

router.use(requireAuth);

const NUTRIENTS = [
  "calories",
  "protein",
  "carbs",
  "fat",
  "fibre",
];

function isValidDateKey(value) {
  if (typeof value !== "string") return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const date = new Date(`${value}T00:00:00.000Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

function getDateKey(value) {
  const dateKey = value || new Date().toISOString().slice(0, 10);
  return isValidDateKey(dateKey) ? dateKey : null;
}

function roundNutrition(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function calculateTotals(entries = []) {
  const totals = {
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    fibre: 0,
  };

  for (const entry of entries) {
    for (const nutrient of NUTRIENTS) {
      totals[nutrient] += Number(entry[nutrient]) || 0;
    }
  }

  for (const nutrient of NUTRIENTS) {
    totals[nutrient] = roundNutrition(totals[nutrient]);
  }

  return totals;
}


function serializeLog(log) {
  const entries = log.entries.map((entry) => ({
    id: entry._id.toString(),
    foodId: entry.foodId,
    name: entry.name,
    serving: entry.serving,
    meal: entry.meal || "Snack",
    quantity: entry.quantity,
    calories: entry.calories,
    protein: entry.protein,
    carbs: entry.carbs,
    fat: entry.fat,
    fibre: entry.fibre,
    createdAt: entry.createdAt,
  }));

  return {
    dateKey: log.dateKey,
    entries,
    totals: calculateTotals(entries),
  };
}


// GET /api/nutrition?date=YYYY-MM-DD
router.get("/", async (req, res) => {
  try {
    const dateKey = getDateKey(req.query.date);

    if (!dateKey) {
      return res.status(400).json({
        message: "Please provide a valid date in YYYY-MM-DD format.",
      });
    }

    const log = await NutritionLog.findOne({
      user: req.user.id,
      dateKey,
    });

    return res.json({
      log: log
        ? serializeLog(log)
        : {
            dateKey,
            entries: [],
            totals: calculateTotals(),
          },
    });
  } catch (error) {
    console.error("Nutrition fetch error:", error.message);
    return res.status(500).json({
      message: "Unable to load your nutrition log.",
    });
  }
});

// POST /api/nutrition
router.post("/", async (req, res) => {
  try {
    const dateKey = getDateKey(req.body.dateKey);

    if (!dateKey) {
      return res.status(400).json({
        message: "A valid dateKey is required.",
      });
    }

    const {
      foodId,
      name,
      serving,
      meal,
      quantity,
      calories,
      protein,
      carbs,
      fat,
      fibre,
    } = req.body;

    const meals = ["Breakfast", "Lunch", "Dinner", "Snack"];
const selectedMeal = meal || "Snack";

if (!meals.includes(selectedMeal)) {
  return res.status(400).json({
    message: "Please select a valid meal.",
  });
}

    if (
      typeof foodId !== "string" ||
      !foodId.trim() ||
      typeof name !== "string" ||
      !name.trim() ||
      typeof serving !== "string" ||
      !serving.trim()
    ) {
      return res.status(400).json({
        message: "Food ID, name, and serving are required.",
      });
    }

    const numericValues = {
      quantity,
      calories,
      protein,
      carbs,
      fat,
      fibre,
    };

    for (const [field, value] of Object.entries(numericValues)) {
      if (
        typeof value !== "number" ||
        !Number.isFinite(value) ||
        value < 0
      ) {
        return res.status(400).json({
          message: `${field} must be a valid non-negative number.`,
        });
      }
    }

    if (quantity < 0.25 || quantity > 100) {
      return res.status(400).json({
        message: "Quantity must be between 0.25 and 100 servings.",
      });
    }

    if (calories > 100000 || protein > 10000 ||
        carbs > 10000 || fat > 10000 || fibre > 10000) {
      return res.status(400).json({
        message: "One or more nutrition values are too large.",
      });
    }

    const log = await NutritionLog.findOneAndUpdate(
      {
        user: req.user.id,
        dateKey,
      },
      {
        $setOnInsert: {
          user: req.user.id,
          dateKey,
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
      }
    );

    log.entries.push({
      foodId: foodId.trim(),
      name: name.trim(),
      serving: serving.trim(),
      meal: selectedMeal,
      quantity,
      calories: roundNutrition(calories * quantity),
      protein: roundNutrition(protein * quantity),
      carbs: roundNutrition(carbs * quantity),
      fat: roundNutrition(fat * quantity),
      fibre: roundNutrition(fibre * quantity),
    });

    await log.save();

    return res.status(201).json({
      message: "Food added to your nutrition log.",
      log: serializeLog(log),
    });
  } catch (error) {
    console.error("Nutrition add error:", error.message);
    return res.status(500).json({
      message: "Unable to add this food. Please try again.",
    });
  }
});

// DELETE /api/nutrition/:entryId?date=YYYY-MM-DD
router.delete("/:entryId", async (req, res) => {
  try {
    const dateKey = getDateKey(req.query.date);
    const { entryId } = req.params;

    if (!dateKey) {
      return res.status(400).json({
        message: "Please provide a valid date.",
      });
    }

    if (!mongoose.isValidObjectId(entryId)) {
      return res.status(400).json({
        message: "Invalid food entry ID.",
      });
    }

    const log = await NutritionLog.findOne({
      user: req.user.id,
      dateKey,
    });

    if (!log) {
      return res.status(404).json({
        message: "Nutrition log not found.",
      });
    }

    const entry = log.entries.id(entryId);

    if (!entry) {
      return res.status(404).json({
        message: "Food entry not found.",
      });
    }

    entry.deleteOne();
    await log.save();

    return res.json({
      message: "Food removed from your nutrition log.",
      log: serializeLog(log),
    });
  } catch (error) {
    console.error("Nutrition delete error:", error.message);
    return res.status(500).json({
      message: "Unable to remove this food.",
    });
  }
});

module.exports = router;
