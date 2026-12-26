const bookingForm = document.getElementById("bookingForm");
const formMessage = document.addEventListener("formMessage")


bookingForm.addEventListener("submit", async (event) => {
    event.preventDefault();
     formMessage.textContent = "";
        formMessage.className = "";

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
        const phoneNo = document.getElementById("phoneNo").value.trim();
            const message = document.getElementById("message").value.trim();

            if (name === "" || email === "" || phoneNo === "" || message === "") {
                formMessage.textContent = "Input must be filled"
                            formMessage.className = "error";
                            return;
}

        if (name.length > 50) {
            formMessage.textContent = "Characters must not be more than 50"
            formMessage.className = "error"
            return
        };

        if (email.length > 30) {
            formMessage.textContent = "Characters must not exceed 30"
            formMessage.className = "error"
return
        };

        if (phoneNo.length > 15) {
            formMessage.textContent = "Characters must not be more than 15"
            formMessage.className = "error"
return
        };

        if (message.length > 150) {
            formMessage.textContent = "Characters must not exceed 150"
            formMessage.className = "error";
            return;
        };

                    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                    if (!emailPattern.test(email)){
                        formMessage.textContent = "Please, provide a valid Email"
            formMessage.className = "error";
            return;
                    }

                const phoneNoPattern = /^\+?[0-9]{7,15}$/;
                if (!phoneNoPattern.test(phoneNo)) {
                    formMessage.textContent = "Please, provide a valid Phone Number."
            formMessage.className = "error";
            return;
                }

    
            const bookingData = {
                name,
                email,
                phoneNo,
                message
            }

            try{
                const response = await fetch("/bookings", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(bookingData)
                })

                if (!response.ok) {
                    throw new Error(data.message)
                }
                const data = await response.json();
                formMessage.textContent = data.message;
                formMessage.className = "success"

                bookingForm.reset();
            }
            catch(error) {
                formMessage.textContent = error.message;
                formMessage.className = "error";

            }

});

