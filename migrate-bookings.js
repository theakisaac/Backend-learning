
const fs = require("fs");
const path = require("path");

// Locate the original booking file
const bookingsFile = path.join(__dirname, "booking.txt");

// Create a backup file path
const backupFile = path.join(__dirname, "booking-backup.txt");

// Read the original booking file
const data = fs.readFileSync(bookingsFile, "utf8");

// Store extracted booking records
const bookings = [];

let start = -1;
let depth = 0;
let insideString = false;
let escaped = false;

// Identify individual JSON objects
for (let i = 0; i < data.length; i++) {

    const char = data[i];

    if (insideString) {

        if (escaped) {
            escaped = false;
        } else if (char === "\\") {
            escaped = true;
        } else if (char === '"') {
            insideString = false;
        }

        continue;
    }

    if (char === '"') {
        insideString = true;
        continue;
    }

    if (char === "{") {

        if (depth === 0) {
            start = i;
        }

        depth++;

    } else if (char === "}") {

        depth--;

        if (depth < 0) {
            throw new Error("Unexpected closing brace!");
        }

        if (depth === 0) {

            const jsonText = data.slice(start, i + 1);
            const booking = JSON.parse(jsonText);

            if (
                booking === null ||
                typeof booking !== "object" ||
                Array.isArray(booking)
            ) {
                throw new Error("Invalid booking record!");
            }

            bookings.push(booking);
        }

    } else if (depth === 0 && !/\s/.test(char)) {
        throw new Error("Unexpected content outside a booking!");
    }
}

// Check for incomplete JSON objects
if (depth !== 0 || insideString) {
    throw new Error("An incomplete booking record was found!");
}

// Collect existing IDs
const usedIds = new Set(
    bookings
        .filter((booking) => Number.isSafeInteger(booking.id))
        .map((booking) => booking.id)
);

// Add IDs to older bookings that don't have them
let nextId = Date.now();

for (const booking of bookings) {

    if (!Number.isSafeInteger(booking.id)) {

        while (usedIds.has(nextId)) {
            nextId++;
        }

        booking.id = nextId;
        usedIds.add(nextId);
        nextId++;
    }
}

// Create a backup before changing the original file
fs.copyFileSync(bookingsFile, backupFile);

// Convert all bookings into JSON Lines format
const convertedData = bookings
    .map((booking) => JSON.stringify(booking))
    .join("\n") + "\n";

// Save converted records
fs.writeFileSync(bookingsFile, convertedData, "utf8");

console.log("Migration completed successfully!");
console.log("Total bookings:", bookings.length);
console.log("Backup created:", backupFile);
