
const fs = require("fs");
const path = require("path");
const http = require("http");
const { json } = require("stream/consumers");

const bookingsFile = path.join(__dirname, "booking.txt");

const server = http.createServer((req, res) => {

    // Locate website files
    let filePath = path.join(
        __dirname,
        "public",
        req.url === "/" ? "index.html" : req.url
    );


    // ==================================
    // 1. CREATE A BOOKING (POST)
    // ==================================

    if (req.url === "/bookings" && req.method === "POST") {

        let body = "";
        let bodySize = 0;
        let tooLarge = false;


        // Listen for request errors
        req.on("error", (error) => {
            console.log("Request error:", error.message);
        });


        // Detect incomplete requests
        req.on("close", () => {

            if (!req.complete) {
                console.log("Request was interrupted!");
            }

        });


        // Collect incoming data and check its size
        req.on("data", (chunk) => {

            if (tooLarge) return;

            bodySize += chunk.length;

            // Limit request body to 10KB
            if (bodySize > 10 * 1024) {

                tooLarge = true;

                res.writeHead(413, {
                    "Content-Type": "text/plain"
                });

                return res.end("Request body is too large!");
            }

            body += chunk;

        });


        // Process incoming data
        req.on("end", () => {

            if (tooLarge) return;

            let bookingData;


            // Parse incoming JSON
            try {

                bookingData = JSON.parse(body);

            } catch (error) {

                console.log(error.message);

                res.writeHead(400, {
                    "Content-Type": "text/plain"
                });

                return res.end("Booking is invalid");
            }


            // Check that bookingData is a valid object
            if (
                bookingData === null ||
                typeof bookingData !== "object" ||
                Array.isArray(bookingData)
            ) {

                res.writeHead(400, {
                    "Content-Type": "text/plain"
                });

                return res.end("Invalid booking information");
            }


            // Check allowed fields
            const allowedFields = [
                "name",
                "email",
                "phoneNo",
                "message"
            ];

            const hasInvalidField = Object.keys(bookingData).some(
                (field) => !allowedFields.includes(field)
            );

            if (hasInvalidField) {

                res.writeHead(400, {
                    "Content-Type": "text/plain"
                });

                return res.end("Unexpected field submitted!");
            }


            // Check data types
            if (
                typeof bookingData.name !== "string" ||
                typeof bookingData.email !== "string" ||
                typeof bookingData.phoneNo !== "string" ||
                typeof bookingData.message !== "string"
            ) {

                res.writeHead(400, {
                    "Content-Type": "text/plain"
                });

                return res.end("Invalid booking!");
            }


            // Remove unnecessary spaces
            bookingData.name = bookingData.name.trim();
            bookingData.email = bookingData.email.trim();
            bookingData.phoneNo = bookingData.phoneNo.trim();
            bookingData.message = bookingData.message.trim();


            // Check required fields
            if (
                !bookingData.name ||
                !bookingData.email ||
                !bookingData.phoneNo ||
                !bookingData.message
            ) {

                res.writeHead(400, {
                    "Content-Type": "text/plain"
                });

                return res.end("All inputs must be filled!");
            }


            // Check input lengths
            if (bookingData.name.length > 30) {

                res.writeHead(400, {
                    "Content-Type": "text/plain"
                });

                return res.end("Name is too long!");
            }

            if (bookingData.email.length > 50) {

                res.writeHead(400, {
                    "Content-Type": "text/plain"
                });

                return res.end("Email address is too long!");
            }

            if (bookingData.phoneNo.length > 15) {

                res.writeHead(400, {
                    "Content-Type": "text/plain"
                });

                return res.end("Phone number is too long!");
            }

            if (bookingData.message.length > 150) {

                res.writeHead(400, {
                    "Content-Type": "text/plain"
                });

                return res.end("Message must not exceed 150 characters!");
            }


            // Validate email
            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (!emailPattern.test(bookingData.email)) {

                res.writeHead(400, {
                    "Content-Type": "text/plain"
                });

                return res.end("Please provide a valid email!");
            }


            // Validate phone number
            const phonePattern = /^\+?[0-9]{7,15}$/;

            if (!phonePattern.test(bookingData.phoneNo)) {

                res.writeHead(400, {
                    "Content-Type": "text/plain"
                });

                return res.end("Please provide a valid phone number!");
            }


            // Generate booking ID
            bookingData.id = Date.now();


            // Convert booking information to JSON text
            const bookingText = JSON.stringify(bookingData);


            // Save booking information
            fs.appendFile(
                bookingsFile,
                bookingText + "\n",
                (error) => {

                    if (error) {

                        console.log(error);

                        res.writeHead(500, {
                            "Content-Type": "text/plain"
                        });

                        return res.end("Unable to save booking");
                    }


                    // Successful booking
                    res.writeHead(201, {
                        "Content-Type": "text/plain"
                    });

                    res.end("Booking successfully saved");

                }
            );

        });

        return;
    }


    // ==================================
    // 2. RETRIEVE ALL BOOKINGS (GET)
    // ==================================

    if (req.url === "/bookings" && req.method === "GET") {

        // Read bookings
        fs.readFile(bookingsFile, "utf8", (error, data) => {

            // Handle errors
            if (error) {

                if (error.code === "ENOENT") {

                    res.writeHead(200, {
                        "Content-Type": "application/json"
                    });

                    return res.end(JSON.stringify([]));
                }

                res.writeHead(500, {
                    "Content-Type": "text/plain"
                });

                return res.end("Unable to read bookings");
            }


            // Convert file into booking objects
            let bookings;

            try {

                bookings = data.trim()
                    ? data.trim().split("\n").map((line) => JSON.parse(line))
                    : [];

            } catch (error) {

                console.log("Actual error:", error.message);

                res.writeHead(500, {
                    "Content-Type": "text/plain"
                });

                return res.end("Unable to process bookings!");
            }


            // Send all bookings to the browser
            res.writeHead(200, {
                "Content-Type": "application/json"
            });

            res.end(JSON.stringify(bookings));

        });

        return;
    }


    // ==================================
    // 3. RETRIEVE ONE BOOKING (GET)
    // ==================================

    if (req.url.startsWith("/bookings/") && req.method === "GET") {

        // Extract booking ID from URL
        const parts = req.url.split("/");
        const bookingId = Number(parts[2]);

        // Validate the URL and ID
        if (
            parts.length !== 3 ||
            !parts[2] ||
            !Number.isSafeInteger(bookingId) ||
            bookingId <= 0
        ) {

            res.writeHead(400, {
                "Content-Type": "text/plain"
            });

            return res.end("Invalid booking ID");
        }


        // Read saved bookings
        fs.readFile(bookingsFile, "utf8", (error, data) => {

            // Handle errors
            if (error) {

                if (error.code === "ENOENT") {

                    res.writeHead(404, {
                        "Content-Type": "text/plain"
                    });

                    return res.end("No bookings found");
                }

                res.writeHead(500, {
                    "Content-Type": "text/plain"
                });

                return res.end("Unable to read bookings");
            }


            // Convert file into booking objects
            let bookings;

            try {

                bookings = data.trim()
                    ? data.trim().split("\n").map((line) => JSON.parse(line))
                    : [];

            } catch (error) {

                console.log("Actual error:", error.message);

                res.writeHead(500, {
                    "Content-Type": "text/plain"
                });

                return res.end("Unable to process bookings!");
            }


            // Find booking with matching ID
            const booking = bookings.find(
                (item) => item.id === bookingId
            );


            // Check if booking exists
            if (!booking) {

                res.writeHead(404, {
                    "Content-Type": "text/plain"
                });

                return res.end("Booking not found!");
            }


            // Send matching booking to browser
            res.writeHead(200, {
                "Content-Type": "application/json"
            });

            res.end(JSON.stringify(booking));

        });

        return;
    }


    // ==================================
    // 4. HANDLE UNSUPPORTED METHODS
    // ==================================

    if (req.url === "/bookings" && req.method !== "GET" && req.method !== "POST") {

        res.writeHead(405, {
            "Content-Type": "text/plain",
            "Allow": "GET, POST"
        });

        return res.end("Method not allowed");
    }


    // ==================================
    // 5. SERVE WEBSITE FILES
    // ==================================

    // Read and display website files
    fs.readFile(filePath, (error, content) => {

        if (error) {

            res.writeHead(404, {
                "Content-Type": "text/plain"
            });

            return res.end("Page not found");
        }


        // Identify file type
        const extension = path.extname(filePath);

        const contentTypes = {
            ".html": "text/html",
            ".css": "text/css",
            ".js": "text/javascript"
        };


        // Send website file
        res.writeHead(200, {
            "Content-Type": contentTypes[extension] || "application/octet-stream"
        });

        res.end(content);

    });

});


server.listen(2000, () => {
    console.log("Now running...");
});



























//    const bookingForm = document.getElementById("bookingForm");

//    bookingForm.addEventListener("submit", async (event) => {

//     event.preventDefault();

//     const name = document.getElementById("name").value.trim();
//     const email = document.getElementById("email").value.trim();
//     const phoneNo = document.getElementById("phoneNo").value.trim();
//     const message = document.getElementById("message").value.trim();
// // 1. Check required fields
// if (!name || !email || !phoneNo || !message) {
//     console.log("All fields are required");
//     return;
// }

// // 2. Check maximum character lengths
// if (name.length > 30) {
//     console.log("Name must not exceed 30 characters");
//     return;
// }

// if (email.length > 50) {
//     console.log("Email must not exceed 50 characters");
//     return;
// }

// if (phoneNo.length > 15) {
//     console.log("Phone number must not exceed 15 characters");
//     return;
// }

// if (message.length > 150) {
//     console.log("Message must not exceed 150 characters");
//     return;
// }

// // 3. Check email format
// const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// if (!emailPattern.test(email)) {
//     console.log("Please enter a valid email address");
//     return;
// }

// // 4. Check phone format
// const phonePattern = /^\+?[0-9]{7,15}$/;

// if (!phonePattern.test(phoneNo)) {
//     console.log("Please enter a valid phone number");
//     return;
// }




//     const bookingData = {
//         name,
//         email,
//         phoneNo,
//         message
//     }

//     try {
//         const response = await fetch("/bookings", {
//              method: "POST",
//              headers: {
//                 "Content-Type": "application/json"
//              },
//              body: JSON.stringify(bookingData)
//         }
           
//         )


//         if (!response.ok) {
//             throw new Error("Request failed")
//         }
        
//         const data = await response.json()
//         console.log(data.message);
        
//         bookingForm.reset();

//     } catch (error) {
//         console.log(error.message)
//     }

//    })