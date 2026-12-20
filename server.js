
const fs = require("fs");
const path = require("path");
const http = require("http");

const bookingsFile = path.join(__dirname, "booking.txt");

const server = http.createServer((req, res) => {

    // Locate website files
    let filePath = path.join(
        __dirname,
        "public",
        req.url === "/" ? "index.html" : req.url
    );


    // Receive booking information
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


    // Handle unsupported methods for bookings
    if (req.url === "/bookings") {

        res.writeHead(405, {
            "Content-Type": "text/plain",
            "Allow": "POST"
        });

        return res.end("Method not allowed");
    }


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
            "Content-Type": contentTypes[extension]
        });

        res.end(content);

    });

});


//Retrieve saved bookings

if (req.url === "/booking" && req.method === "POST") {
    fs.readFile(bookingsFile, "utf8", (error, data) => {

        if(error) {
            if(error.code === "ENOENT") {
                res.writeHead(200, {
                    "Content-Type": "application/json"
                })
                return res.end([])
            }
            res.writeHead(500, {
                "Content-Types": "text/plain"
            })
            return res.end("Unable to save booking.")
        }

        //Convert file into booking objects
            let bookings;
            try {

                bookings = data.trim() ? data.trim().data.split("\n").map((line) => JSON.parse(line)) : [];

        } catch (error) {
            res.writeHead(500, {
                "Content-Type": "text/plain"
            })
            return res.end("Unable to process bookings!")
        }

        //Send Bookings to the browser

        res.writeHead(200, {
            "Content-Type": "application.json"
        });

         res.end(JSON.stringify(bookings));
    });

    return;
}
















// //Retrieve saved bookings

// if (req.url === "/booking" && req.method === "GET") {

// }

// fs.appendFile(bookingsFile, "utf8", (error, data) => {
//     if (error.code === "ENOENT") {
//         writeHead(200, {
//             "Content-Type": "application/json" 
//         })
//         return res.end([])
//     }

    
//         writeHead(500, {
//         "Content-Type": "text/plain"
//     })
//     return res.end("Unable to retrieve bookings")
    
// })

// const bookings = data.trim() ? data.trim().split("\n").map((line) => JSON.parse(line)) : [];


server.listen(2000, () => {
    console.log("Now running...");
});
