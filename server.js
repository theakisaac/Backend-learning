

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

        req.on("data", (chunk) => {
            body += chunk;
        });


        req.on("end", () => {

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


            // Check the data type as an object
            if (
                bookingData === "null" ||
                typeof bookingData !== "object" ||
                Array.isArray(bookingData)
            ) {
                res.writeHead(400, {
                    "Content-Type": "text/plain"
                })
                res.end("Invalid Booking information")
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

                return res.end("Invalid Booking!");
            }


            // Check the length of the form input

            if (
                bookingData.name.length > 30
            ) {
                res.end("Name is too long")
            }

            if (
                bookingData.email.length > 50
            ) {
                res.end("Email Address is way too long")
            }

            if (
                bookingData.phoneNo.length > 14
            ) {
                res.end("Phone Number is long")
            }

            if (
                bookingData.message.length > 150
            ) {
                res.end("Message should not be more than 150 words")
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


            // Validate email
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

if (!emailPattern.test(bookingData.email)) {
    res.writeHead(400, {
        "Content-Type": "text/plain"
    });

    return res.end("Please provide a valid email!");
}

// Validate Phone Number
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
            fs.appendFile(bookingsFile, bookingText + "\n", (error) => {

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

            });

        });

        return;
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


server.listen(2000, () => {
    console.log("Now running...");
});
