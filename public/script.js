const bookingForm = document.getElementById("bookingForm");

bookingForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
        const phoneNo = document.getElementById("phoneNo").value.trim();
            const message = document.getElementById("message").value.trim();

            if (name === "" || email === "" || phoneNo === "" || message === "") {
                formMessage.textContent = "Input must be filled"
            }

            const bookingData = {
                name,
                email,
                phoneNo,
                message
            }

            try{
                const response =
            }
            catch() {

            }
});