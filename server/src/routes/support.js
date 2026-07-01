import express from "express";
import SupportTicket from "../models/SupportTicket.js";
import { createMemoryTicket, findMemoryTicket } from "../store/memoryStore.js";
import { httpError } from "../utils/httpError.js";
import { serializeTicket } from "../utils/serializers.js";
import { makeTicketNumber } from "../utils/tokens.js";

const router = express.Router();

const asyncRoute = (handler) => (req, res, next) => {
  Promise.resolve(handler(req, res, next)).catch(next);
};

router.post(
  "/",
  asyncRoute(async (req, res) => {
    const ticketPayload = {
      ticketNumber: makeTicketNumber(),
      name: String(req.body.name || "").trim(),
      email: String(req.body.email || "").trim(),
      topic: String(req.body.topic || "").trim(),
      message: String(req.body.message || "").trim(),
      status: "Open",
      createdAt: new Date(),
      updatedAt: new Date()
    };

    if (!ticketPayload.name || !ticketPayload.email || !ticketPayload.topic || !ticketPayload.message) {
      throw httpError(400, "Please provide name, email, topic, and message.");
    }

    if (!req.app.locals.useMongo) {
      const ticket = createMemoryTicket(ticketPayload);
      return res.status(201).json({ ticket });
    }

    const ticket = await SupportTicket.create(ticketPayload);
    return res.status(201).json({ ticket: serializeTicket(ticket) });
  })
);

router.get(
  "/:ticketNumber",
  asyncRoute(async (req, res) => {
    if (!req.app.locals.useMongo) {
      const ticket = findMemoryTicket(req.params.ticketNumber);
      if (!ticket) {
        throw httpError(404, "Support ticket not found.");
      }
      return res.json({ ticket });
    }

    const ticket = await SupportTicket.findOne({
      ticketNumber: req.params.ticketNumber.toUpperCase()
    });

    if (!ticket) {
      throw httpError(404, "Support ticket not found.");
    }

    return res.json({ ticket: serializeTicket(ticket) });
  })
);

export default router;
