const express = require("express");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");


const app = express();

//Middleware 
app.use(express.json());
app.use((req, res, next) => {
    console.log("Request received")
    next();
})

//Locating the file path
const customersFile = path.join(__dirname, "customer.txt");

//The POST method
app.post("/bookings", (req, res) => {
    const bookingData = req.body;

    //Validating the data
    if(!bookingData || typeof bookingData !== "object" || Array.isArray(bookingData)) {
        return res.status(400).json({
            message: "Invalid booking data"
        });
    };

    // Validating that the data provided is not empty/null
    if(typeof bookingData.name !== "string" || typeof bookingData.email !== "string" || typeof bookingData.phoneNo !== "string" || typeof bookingData.message !== "string") {
        return res.status(400).json({
             message: "Provide a valid input"
        });
    };

    //Validating that no spaces in the data provided
    if(!bookingData.name.trim() || !bookingData.email.trim() || !bookingData.phoneNo.trim() || !bookingData.message.trim()) {
        return res.status(400).json({
            message: "All inputs must be filled correctly"
        });
    };

    //Validating acceptable text length
    if(bookingData.name.length > 40) {
        return res.status(400).json({
            message: "Characters cannot exceed 40"
        });
    };

    if(bookingData.email.length > 30) {
        return res.status(400).json({
            message: "Characters cannot exceed 30"
        });
    };

    if(bookingData.phoneNo.length > 15) {
        return res.status(400).json({
            message: "Valid phone numbers cannot exceed 15"
        });
    };

    if(bookingData.message.length > 150) {
        return res.status(400).json({
            message: "Messages cannot exceed 150"
        });
    };

    //Validating the Email address provided
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if(!emailPattern.test(bookingData.email)) {
        return res.status(400).json({
            message: "Please enter a valid email address"
        });
    };

    //Validating the right phone number provided
    const phonePattern = /^\+?[0-9]{7,15}$/;
    if(!phonePattern.test(bookingData.phoneNo)) {
        return res.status(400).json({
            message: "Please enter a valid a phone number"
        });
    
    };
//Generating random IDs
        const bookingWithId = {
            id: crypto.randomUUID(),
            ...bookingData
        }

    //Save our booking
    fs.appendFile(customersFile,
        JSON.stringify(bookingWithId) + "\n",
        (error) => {
            if (error) {
                res.status(500).json({
                    message: "Error occured"
                })
            } 
            return res.status(201).json({
                message: "Booking created successfully",
            booking: bookingData
        })
        }
    )  
});

//The GET method
app.get("/bookings", (req, res) => {
    fs.readFile(customersFile, "utf8", (error, data) => {
        if (error) {
            return res.status(500).json({
                message: "Unable to retrieve data"
            })
        };
        
        // Display bookings
        const splitBookings = data.split("\n");
        const filteredBookings = splitBookings.filter((booking) => booking.trim() !== "");
        const mappedBookings = filteredBookings.map((booking) => JSON.parse(booking))
    
        res.status(200).json(mappedBookings)
    })
})

// The GET method via Booking ID
app.get("/bookings/:id", (req, res) => {
    const bookingId = req.params.id;

    fs.readFile(customersFile, "utf8", (error, data) => {
        if (error) {
            return res.status(500).json({
                message: "Request failed"
            })
        } 
        const bookings = data
        .split("\n")
        .filter((booking) => booking.trim() !== "")
        .map((booking) => JSON.parse(booking));

        const booking = bookings.find((booking) => booking.id === bookingId)
        
        if(!booking) {
            return res.status(404).json({
                message: "Booking not found"
            }) 

        }

        res.status(200).json(booking)
    })
})

// Updating the part of the booking via PATCH method
app.patch("/bookings/:id", (req, res) => {
    const bookingId = req.params.id;

    const updatedData = req.body;

    //Validate that the info updated are neither null nor invalid
    if (!updatedData || 
        updatedData !== "object" || 
        Array.isArray(updatedData) ||
        Object.keys(updatedData).length === 0
    ) {
        res.status(400).json({
        message: "Invalid update data"
        })
        }

        //Validate that the allowed fields are updated
            const allowedFields = ["name", "email", "phoneNo", "message"]
            const invalidFields = Object.keys(updatedData)
            .filter((field) => 
            !allowedFields.includes(field)
            )

            if(invalidFields.length > 0) {
                return res.status(400).json({
                    message: "Invalid fields provided"
                });
            }

            //Validate that the right data types are updated
            const validTypes = Object.keys(updatedData)
            .every((field) => typeof updatedData[field] === "string");

            if(!validTypes) {
                return res.status(400).json({
                    message: "All fields must contain texts"
                })
        } 

        //Remove unnecessary spaces
for (const field of Object.keys(updatedData)) {
    updatedData[field] = updatedData[field].trim();
}

    //Identify empty fields
const emptyFields = Object.keys(updatedData).filter(
    (field) => updatedData[field] === ""
);


    if (emptyFields.length > 0) (
        res.status(400).json({
            message: "Fields cannot be empty",
            fields: emptyFields
        })
    )

    const maxLength = {
        name: 50,
        email: 30,
        phoneNo: 15,
        message: 150
    }

   const longInputText = Object.keys(updatedData)
   .filter((field) => updatedData[field]
   .length > maxLength[field])
   

   const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

   
   fs.readFile(customersFile, "utf8", (error, data) => {
        if (error) {
            return res.status(500).json({
                message: "Unable to retrieve booking"
            })
        }
        const bookings = data
        .split("\n")
        .filter((booking) => booking.trim() !== "")
        .map((booking) => JSON.parse(booking))

        const bookingIndex = bookings.findIndex((booking) => 
        booking.id === bookingId);
        if(bookingIndex === -1) {
            return res.status(404).json({
                message: "Booking not found"
            })
        }

        bookings[bookingIndex] = {
            ...bookings[bookingIndex],
            ...updatedData,
            id: bookings[bookingIndex].id
        }

        const updatedBookings = bookings
        .map((booking) => JSON.stringify(booking))
        .join("\n") + "\n";

        fs.writeFile(customersFile, updatedBookings, (error) => {
            if (error) {
                return res.status(500).json({
                    message: "Unable to update bookings"
                })
            }
            res.status(200).json({
                message: "Bookings updated successfully",
                booking: bookings[bookingIndex]
            })
        })
    })
})


// Run the server
app.listen(2000, () => {
    console.log("Now running...")
})




// fetch("/bookings", {
//     method: "POST",
//     headers: {
//         "Content-Type": "application/json"
//     },
//     body: JSON.stringify({
//         name: "Isaac",
//         email: "isaac@gmail.com",
//         phoneNo: "08012345678",
//         message: "First booking"
//     })
// })
// .then(response => response.json())
// .then(data => console.log(data));