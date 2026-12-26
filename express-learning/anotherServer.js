const express = require("express");
const app = express();

app.use(express.json());

app.get("/", (req, res) => {
    res.json({
        name: "Isaac",
        email: "ak@gmail.com"
    })
})

app.post("/booking", (req, res) => {
    const bookingData = req.body;
    res.status(201).json({
        message: "Booking created successfully",
        booking: bookingData
    })
})

app.listen(3000, () => {{
    console.log("Running.....")
}})





