const fs = require("fs");
const path = require("path");
const http = require("http");

const server = http.createServer((req, res) => {

    let filePath = path.join(__dirname, "public",
        req.url === "/" ? "index.html" : req.url
    )

    fs.readFile(filePath, (error, content) => {
        if (error) {
            res.writeHead(404, {
                "Content-Types": "text/plain"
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
            "Content-Types": contentTypes[extension]

            
        })

res.end(content);

    })


})

server.listen(2000, () => {
    console.log("Now running...")
})












