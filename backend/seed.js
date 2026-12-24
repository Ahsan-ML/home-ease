// Fills the database with cities and services.
// Run with:  npm run seed
// WARNING: it deletes existing cities and services first (bookings and users are kept).
require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const City = require("./models/City");
const Service = require("./models/Service");
const User = require("./models/User");
const bcrypt = require("bcryptjs");

const cities = [
  { name: "Karachi", priceFactor: 1.05 },
  { name: "Lahore", priceFactor: 1.0 },
  { name: "Islamabad", priceFactor: 1.15 },
  { name: "Rawalpindi", priceFactor: 1.0 },
  { name: "Faisalabad", priceFactor: 0.9 },
  { name: "Multan", priceFactor: 0.85 },
  { name: "Peshawar", priceFactor: 0.9 },
  { name: "Quetta", priceFactor: 0.95 },
  { name: "Gujranwala", priceFactor: 0.9 },
  { name: "Sialkot", priceFactor: 0.9 },
  { name: "Hyderabad", priceFactor: 0.85 },
  { name: "Bahawalpur", priceFactor: 0.8 }
];

// basePrice = Lahore rate in Rs.
const services = [
  { name: "Fan & Switch Repair", category: "Electrical", basePrice: 1200, image: "images/fan-switch-repair.jpg" },
  { name: "Electrician Inspection", category: "Electrical", basePrice: 1500, image: "images/electrician-inspection.jpg" },
  { name: "Tap & Leak Repair", category: "Plumbing", basePrice: 1000, image: "images/tap-leak-repair.jpg" },
  { name: "Bathroom Pipe Fitting", category: "Plumbing", basePrice: 4500, image: "images/bathroom-pipe-fitting.jpg" },
  { name: "AC Service (Split)", category: "AC Repair", basePrice: 3500, image: "images/ac-service.jpg" },
  { name: "AC Gas Refill", category: "AC Repair", basePrice: 7000, image: "images/ac-gas-refill.jpg" },
  { name: "Full Home Deep Cleaning", category: "Cleaning", basePrice: 12000, image: "images/deep-cleaning.jpg" },
  { name: "Sofa Shampooing (5-Seater)", category: "Cleaning", basePrice: 4500, image: "images/sofa-shampooing.jpg" },
  { name: "Room Painting (with paint)", category: "Painting", basePrice: 18000, image: "images/room-painting.jpg" },
  { name: "Door Lock & Shelf Fixing", category: "Handyman", basePrice: 1500, image: "images/door-lock-fixing.jpg" },

  // Electrical
  { name: "Wiring & Rewiring (per room)", category: "Electrical", basePrice: 6000, image: "images/wiring-rewiring.jpg" },
  { name: "Geyser Installation", category: "Electrical", basePrice: 2500, image: "images/geyser-installation.jpg" },
  { name: "Ceiling Fan Installation", category: "Electrical", basePrice: 1000, image: "images/ceiling-fan-installation.jpg" },

  // Plumbing
  { name: "Water Motor Repair", category: "Plumbing", basePrice: 2500, image: "images/water-motor-repair.jpg" },
  { name: "Drain Blockage Cleaning", category: "Plumbing", basePrice: 2000, image: "images/drain-blockage-cleaning.jpg" },
  { name: "Kitchen Sink Fitting", category: "Plumbing", basePrice: 2500, image: "images/kitchen-sink-fitting.jpg" },

  // AC Repair
  { name: "AC Installation (Split)", category: "AC Repair", basePrice: 6000, image: "images/ac-installation.jpg" },
  { name: "AC Uninstallation", category: "AC Repair", basePrice: 2500, image: "images/ac-uninstallation.jpg" },
  { name: "AC Compressor Repair", category: "AC Repair", basePrice: 8000, image: "images/ac-compressor-repair.jpg" },

  // Cleaning
  { name: "Kitchen Deep Cleaning", category: "Cleaning", basePrice: 4500, image: "images/kitchen-deep-cleaning.jpg" },
  { name: "Bathroom Deep Cleaning", category: "Cleaning", basePrice: 3000, image: "images/bathroom-deep-cleaning.jpg" },
  { name: "Carpet Cleaning", category: "Cleaning", basePrice: 3500, image: "images/carpet-cleaning.jpg" },
  { name: "Mattress Cleaning", category: "Cleaning", basePrice: 3000, image: "images/mattress-cleaning.jpg" },

  // Painting
  { name: "Wall Polish / Texture (per room)", category: "Painting", basePrice: 12000, image: "images/wall-polish.jpg" },
  { name: "Roof Waterproofing (up to 1000 sq ft)", category: "Painting", basePrice: 45000, image: "images/roof-waterproofing.jpg" },

  // Handyman
  { name: "Furniture Assembly", category: "Handyman", basePrice: 2000, image: "images/furniture-assembly.jpg" },
  { name: "TV Wall Mounting", category: "Handyman", basePrice: 2000, image: "images/tv-wall-mounting.jpg" },
  { name: "Curtain & Rod Fitting", category: "Handyman", basePrice: 1500, image: "images/curtain-rod-fitting.jpg" },

  // Carpentry
  { name: "Door Repair & Polish", category: "Carpentry", basePrice: 3000, image: "images/door-repair-polish.jpg" },
  { name: "Wardrobe / Cabinet Repair", category: "Carpentry", basePrice: 3500, image: "images/wardrobe-repair.jpg" },
  { name: "Bed & Furniture Repair", category: "Carpentry", basePrice: 3000, image: "images/bed-furniture-repair.jpg" },

  // Pest Control
  { name: "General Home Pest Control", category: "Pest Control", basePrice: 6000, image: "images/general-pest-control.jpg" },
  { name: "Termite Treatment", category: "Pest Control", basePrice: 15000, image: "images/termite-treatment.jpg" },
  { name: "Bed Bug Treatment", category: "Pest Control", basePrice: 8000, image: "images/bed-bug-treatment.jpg" },

  // Water Tank Cleaning
  { name: "Tank Cleaning (up to 1000 L)", category: "Water Tank Cleaning", basePrice: 3500, image: "images/tank-cleaning-small.jpg" },
  { name: "Large Tank Cleaning (up to 3000 L)", category: "Water Tank Cleaning", basePrice: 6000, image: "images/tank-cleaning-large.jpg" },

  // Appliance Repair
  { name: "Washing Machine Repair", category: "Appliance Repair", basePrice: 2500, image: "images/washing-machine-repair.jpg" },
  { name: "Fridge Repair", category: "Appliance Repair", basePrice: 3000, image: "images/fridge-repair.jpg" },
  { name: "Microwave / Oven Repair", category: "Appliance Repair", basePrice: 2000, image: "images/microwave-repair.jpg" },
  { name: "Geyser Repair", category: "Appliance Repair", basePrice: 2500, image: "images/geyser-repair.jpg" },

  // Solar & UPS
  { name: "UPS / Inverter Repair", category: "Solar & UPS", basePrice: 3000, image: "images/ups-inverter-repair.jpg" },
  { name: "Battery Check & Replacement Visit", category: "Solar & UPS", basePrice: 1500, image: "images/battery-check.jpg" },
  { name: "Solar Panel Cleaning", category: "Solar & UPS", basePrice: 4000, image: "images/solar-panel-cleaning.jpg" },

  // Car Care
  { name: "Home Car Wash", category: "Car Care", basePrice: 1500, image: "images/home-car-wash.jpg" },
  { name: "Car Battery Jump-Start / Replacement Visit", category: "Car Care", basePrice: 1500, image: "images/car-battery-visit.jpg" },
  { name: "Car Interior Detailing", category: "Car Care", basePrice: 6000, image: "images/car-interior-detailing.jpg" },

  // CCTV & Security
  { name: "CCTV Camera Installation (per camera)", category: "CCTV & Security", basePrice: 6000, image: "images/cctv-installation.jpg" },
  { name: "CCTV Maintenance & Fix", category: "CCTV & Security", basePrice: 2500, image: "images/cctv-maintenance.jpg" },
  { name: "Smart Lock Installation", category: "CCTV & Security", basePrice: 3500, image: "images/smart-lock-installation.jpg" },

  // Shifting
  { name: "Home Shifting (1-2 rooms, same city)", category: "Shifting", basePrice: 12000, image: "images/home-shifting-small.jpg" },
  { name: "Home Shifting (3+ rooms)", category: "Shifting", basePrice: 25000, image: "images/home-shifting-large.jpg" },
  { name: "Packing Service", category: "Shifting", basePrice: 8000, image: "images/packing-service.jpg" }
];

// Local demo accounts. Running the seed resets these demo credentials to the values below.
const users = [
  { name: "Admin", email: "admin@homeease.com", password: "admin123", role: "admin" },
  { name: "Demo Provider", email: "provider@homeease.com", password: "provider123", role: "provider" },
  { name: "Demo Customer", email: "customer@homeease.com", password: "customer123", role: "customer" }
];

async function seed() {
  await connectDB();
  await City.deleteMany({});
  await Service.deleteMany({});
  await City.insertMany(cities);
  await Service.insertMany(services);
  for (const u of users) {
    await User.findOneAndUpdate(
      { email: u.email },
      { $set: {
        name: u.name,
        email: u.email,
        password: await bcrypt.hash(u.password, 10),
        role: u.role,
        authProvider: "local",
        googleId: "",
        avatar: ""
      } },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
    );
  }
  console.log("Seeded " + cities.length + " cities, " + services.length + " services, and reset " + users.length + " demo accounts");
  await mongoose.disconnect();
}

seed();
