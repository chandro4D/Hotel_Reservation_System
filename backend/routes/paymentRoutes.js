const express = require("express");
const protect = require("../middleware/authMiddleware");
const {
  initiatePayment,
  handleReturn,
  handleCancel,
  handleIpn,
} = require("../controllers/paymentController");

const router = express.Router();

router.post("/:bookingId/initiate", protect, initiatePayment);
router.get("/return", handleReturn);
router.post("/return", handleReturn);
router.get("/cancel", handleCancel);
router.post("/cancel", handleCancel);
router.post("/ipn", handleIpn);

module.exports = router;
