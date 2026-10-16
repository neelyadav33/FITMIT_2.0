const express = require("express");
const mongoose = require("mongoose");
const Feedback = require("../models/Feedback");
const User = require("../models/User");
const requireAuth = require("../middleware/auth");

const router = express.Router();

/*
  GET /api/feedback/summary
  Public: aggregate rating and counts only.
  Individual ratings are never returned here.
*/
router.get("/summary", async (req, res) => {
  try {
    const [result, commentCount] = await Promise.all([
      Feedback.aggregate([
        {
          $group: {
            _id: null,
            averageRating: { $avg: "$rating" },
            ratingCount: { $sum: 1 }
          }
        }
      ]),
      Feedback.countDocuments({
        comment: { $ne: "" }
      })
    ]);

    const summary = result[0] || {
      averageRating: 0,
      ratingCount: 0
    };

    return res.json({
      averageRating: Number(summary.averageRating.toFixed(1)),
      ratingCount: summary.ratingCount,
      commentCount
    });
  } catch (error) {
    console.error("Feedback summary error:", error.message);
    return res.status(500).json({
      message: "Could not load feedback summary."
    });
  }
});

/*
  GET /api/feedback
  Public: return published comments, newest first.
  Do not include each person's individual rating.
*/
router.get("/", async (req, res) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      100,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 50)
    );
    const skip = (page - 1) * limit;

    const [feedback, totalComments] = await Promise.all([
      Feedback.find({ comment: { $ne: "" } })
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit)
        .select("user comment createdAt")
        .populate("user", "name")
        .lean(),

      Feedback.countDocuments({ comment: { $ne: "" } })
    ]);

    const comments = feedback
      .filter((item) => item.user)
      .map((item) => ({
        id: item._id,
        displayName: item.user.name,
        comment: item.comment,
        createdAt: item.createdAt
      }));

    return res.json({
      feedback: comments,
      pagination: {
        page,
        limit,
        totalComments,
        totalPages: Math.ceil(totalComments / limit)
      }
    });
  } catch (error) {
    console.error("Public feedback error:", error.message);
    return res.status(500).json({
      message: "Could not load comments."
    });
  }
});

/*
  POST /api/feedback
  Signed-in users: every submission creates a NEW feedback entry.
  Multiple comments from the same user are allowed.
*/

router.post("/", requireAuth, async (req, res) => {
  try {
    const userId = req.user.id || req.user._id || req.user.userId;

    if (!userId || !mongoose.isValidObjectId(userId)) {
      return res.status(401).json({
        message: "Please sign in again."
      });
    }

    const rating = req.body?.rating;
    const comment =
      typeof req.body?.comment === "string"
        ? req.body.comment.trim()
        : "";

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({
        message: "Choose a rating from 1 to 5 stars."
      });
    }

    if (comment.length < 2 || comment.length > 1000) {
      return res.status(400).json({
        message: "Comment must be between 2 and 1000 characters."
      });
    }

    const userExists = await User.exists({ _id: userId });

    if (!userExists) {
      return res.status(401).json({
        message: "User account not found."
      });
    }

    const feedback = await Feedback.findOneAndUpdate(
      { user: userId },
      {
        $set: {
          rating,
          comment,
          createdAt: new Date()
        },
        $setOnInsert: {
          user: userId
        }
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    );

    return res.status(200).json({
      message: "Your feedback has been saved.",
      feedback: {
        rating: feedback.rating,
        comment: feedback.comment,
        createdAt: feedback.createdAt
      }
    });
  } catch (error) {
    console.error("Submit feedback error:", error.message);

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        message: "Please check your feedback and try again."
      });
    }

    return res.status(500).json({
      message: "Could not save feedback."
    });
  }
});


/*
  GET /api/feedback/admin
  Admin only: individual ratings are available here.
  Authorization is checked against the user's database role.
*/
router.get("/admin", requireAuth, async (req, res) => {
  try {
    const userId = req.user.id || req.user._id || req.user.userId;

    if (!userId || !mongoose.isValidObjectId(userId)) {
      return res.status(401).json({
        message: "Please sign in again."
      });
    }

    const admin = await User.findById(userId)
      .select("role")
      .lean();

    if (!admin || admin.role !== "admin") {
      return res.status(403).json({
        message: "Admin access required."
      });
    }

    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      100,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 50)
    );
    const skip = (page - 1) * limit;

    const [feedback, total] = await Promise.all([
      Feedback.find()
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit)
        .populate("user", "name email")
        .lean(),

      Feedback.countDocuments()
    ]);

    return res.json({
      feedback: feedback
        .filter((item) => item.user)
        .map((item) => ({
          id: item._id,
          displayName: item.user.name,
          email: item.user.email,
          rating: item.rating,
          comment: item.comment,
          createdAt: item.createdAt
        })),
      pagination: {
        page,
        limit,
        total
      }
    });
  } catch (error) {
    console.error("Admin feedback error:", error.message);
    return res.status(500).json({
      message: "Could not load admin feedback."
    });
  }
});

module.exports = router;