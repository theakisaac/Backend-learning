const express = require("express");
const app = express();

app.use(express.json());

app.use((req, res, next) => {
    console.log("Request received")
    next();
})

app.get("/", (req, res) => {
    res.send("Booking received")
});

app.post("/bookings", (req, res) => {
    const bookingData = req.body;

    if(typeof bookingData.name !== "string" || typeof bookingData.email !== "string" || typeof bookingData.phoneNo !== "string" || typeof bookingData.message !== "string") {
        return res.status(400).json({
             message: "Provide a valid input"
        })
    }

    if(!bookingData.name.trim() || !bookingData.email.trim() || !bookingData.phoneNo.trim() || !bookingData.message.trim()) {
        return res.status(400).json({
            message: "All inputs must be filled correctly"
        })
    }

    if(bookingData.name.length > 40) {
        return res.status(400).json({
            message: "Characters cannot exceed 40"
        });
    }

    if(bookingData.email.length > 30) {
        return res.status(400).json({
            message: "Characters cannot exceed 30"
        });
    }

    if(bookingData.phoneNo.length > 15) {
        return res.status(400).json({
            message: "Valid phone numbers cannot exceed 15"
        });
    }

    if(bookingData.message.length > 150) {
        return res.status(400).json({
            message: "Messages cannot exceed 150"
        });
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if(!emailPattern.test(bookingData.email)) {
        return res.status(400).json({
            message: "Please enter a valid email address"
        })
    }

    const phonePattern = /^\+?[0-9]{7,15}$/;
    if(!phonePattern.test(bookingData.phoneNo)) {
        return res.status(400).json({
            message: "Please enter a valid a phone number"
        })
    }

    console.log(bookingData)
    res.status(201).json({
        message: "Booking created successfully",
        booking: bookingData
    });
    
})

app.listen(2000, () => {
    console.log("Now running...")
})







// fetch("http://localhost:2000/bookings", {
//     method: "POST",
//     headers: {
//         "Content-Type": "application/json"
//     },
//     body: JSON.stringify({
//         name: "Isaac",
//         email: "isaac@example.com",
//         phoneNo: "08012345678",
//         message: "I want to make a booking."
//     })
// })
// .then(response => response.json())
// .then(data => console.log(data))
// .catch(error => console.log(error));