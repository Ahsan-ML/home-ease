// Final price = base price (Lahore rate) x city factor, rounded to nearest Rs. 50.
// The price is ALWAYS calculated here on the server, never trusted from the browser.
function calculatePrice(basePrice, cityFactor) {
  return Math.round((basePrice * cityFactor) / 50) * 50;
}

module.exports = { calculatePrice };
