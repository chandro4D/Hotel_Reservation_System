const express = require("express");

const {
  getRooms,
  getRoomById,
  createRoom,
  updateRoom,
  deleteRoom,
} = require("../controllers/roomController");

const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");

const router = express.Router();

router.get("/", getRooms);

router.get("/:id", getRoomById);

router.post("/", protect, adminOnly, createRoom);

router.put("/:id", protect, adminOnly, updateRoom);

router.delete("/:id", protect, adminOnly, deleteRoom);

module.exports = router;
