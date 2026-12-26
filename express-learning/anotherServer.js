const express = require("express");

const app = express();

app.get("/", (req, res) => {
    res.send("Here are all the booking")
})



app.listen(3000, () => {
    console.log("Server is running..")
});