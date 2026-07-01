import { randomUUID } from "crypto";

function compactToken() {
  return randomUUID().replaceAll("-", "").slice(0, 8).toUpperCase();
}

export function makeTrackingNumber() {
  return `NLS-${new Date().getFullYear()}-${compactToken()}`;
}

export function makeTicketNumber() {
  return `SUP-${compactToken()}`;
}

export function makeOrderTimeline() {
  return [
    {
      status: "Order placed",
      note: "We received your order and reserved the items.",
      timestamp: new Date()
    },
    {
      status: "Packing",
      note: "Store staff will pack your order shortly.",
      timestamp: new Date()
    }
  ];
}
