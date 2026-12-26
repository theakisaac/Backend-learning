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
    console.log(bookingData)

    res.json({
        message: "Booking received successfully"
    })
})

app.listen(3000, () => {{
    console.log("Running.....")
}})



























req.post("/bookings", (req, res) => {
    const bookingData = req.body;
    console.log(bookingData)

    res.json({
        message: "Booking is successfully received"
})
})