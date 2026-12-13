const fs = require("fs");

fs.appendFile("booking.txt", "officialakisaac2018@gmail.com\n", (error) => {
    if (error) {
        console.log(error);
        return;
    }

    console.log("Booking saved successfully")
});