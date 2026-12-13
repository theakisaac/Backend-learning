const fs = require("fs");
const path = require("path");
const http = require("http");
const bookingsFile = path.join(__dirname, "booking.txt");


const server = http.createServer((req, res) => {

    let filePath = path.join(__dirname, "public",
        req.url === "/" ? "index.html" : req.url
    )

    if (req.url === "/bookings" && req.method === "POST") {
        let body = "";

        req.on("data", (chunk) => {
            body += chunk;
        });

        req.on("end", () => {
            const bookingData = JSON.parse(body);

            const bookingText = JSON.stringify(bookingData, null, 2)
           
            fs.appendFile(bookingsFile, bookingText + "\n", (error) => {

                if (error) {
                    console.log(error)
                    return res.end("Unable to save booking")
                }
                res.end("Booking successfully saved")
           });

            
        });
return;
    }

    fs.readFile(filePath, (error, content) => {
        if (error) {
            res.writeHead(404, {
                "Content-Type": "text/plain"
            })
            return res.end("Page not found");
        }

        const extension = path.extname(filePath);

        const contentTypes = {
            ".html": "text/html",
            ".css": "text/css",
            ".js": "text/javascript"
        }

        res.writeHead(200, {
            "Content-Type": contentTypes[extension]

            
        })

res.end(content);

    })


})

server.listen(2000, () => {
    console.log("Now running...")
})












