const bookingForm = document.getElementById("bookingForm");

bookingForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const formData = new FormData(bookingForm);

    const bookingData = Object.fromEntries(formData.entries());

    console.log(bookingData);


});