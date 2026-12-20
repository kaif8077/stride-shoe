import test from "node:test";
import assert from "node:assert/strict";
import {
  validUPI,
  detectCard,
  luhn,
  validExpiry,
  validCard,
  formatCard,
  formatExpiry,
} from "../src/utils/payment.js";
test("UPI format", () => {
  assert.equal(validUPI("demo@upi"), true);
  assert.equal(validUPI("fail@upi"), true);
  assert.equal(validUPI("plain text"), false);
  assert.equal(validUPI("demo@"), false);
});
test("detects three supported card brands", () => {
  assert.equal(detectCard("4242"), "Visa");
  assert.equal(detectCard("5555"), "Mastercard");
  assert.equal(detectCard("2221"), "Mastercard");
  assert.equal(detectCard("6070"), "RuPay");
});
test("card formatting and checks", () => {
  assert.equal(formatCard("4242424242424242"), "4242 4242 4242 4242");
  assert.equal(formatExpiry("1229"), "12/29");
  assert.equal(luhn("4242 4242 4242 4242"), true);
  assert.equal(luhn("4242 4242 4242 4243"), false);
  assert.equal(validExpiry("13/29"), false);
  assert.equal(validExpiry("12/25", new Date("2026-01-02")), false);
  assert.equal(
    validCard(
      {
        number: "4242 4242 4242 4242",
        expiry: "12/29",
        cvv: "123",
        name: "DEMO USER",
      },
      new Date("2026-01-01"),
    ),
    true,
  );
});
