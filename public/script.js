const bookingForm = document.getElementById("bookingForm");

bookingForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const bookingData = Object.fromEntries(new FormData(bookingForm));

    const response = await fetch("/bookings", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(bookingData)
    }); 


    const result = await response.text();

    document.getElementById("response").textContent = result;

    // Clear form only after successful booking
if (response.ok) {
    bookingForm.reset();
}

});

