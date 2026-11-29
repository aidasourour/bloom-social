
import { API_AUTH } from "./config.js";
import { apiRequest } from "./api.js";
import { saveSession } from "./storage.js";

const registerForm = document.querySelector("#register-form");
const loginForm = document.querySelector("#login-form");
const message = document.querySelector("#form-message");

/**
 * Displays feedback to the user.
 */
function showMessage(text, success = false) {
    message.textContent = text;
    message.style.color = success ? "#287D46" : "#B42318";
}

/* REGISTER */

if (registerForm) {
    registerForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const button = registerForm.querySelector("button");

        const user = {
            name: document.querySelector("#name").value.trim(),
            email: document.querySelector("#email").value.trim(),
            password: document.querySelector("#password").value
        };

        try {
            button.disabled = true;
            button.textContent = "Creating account...";

            await apiRequest(
                `${API_AUTH}/register`,
                "POST",
                user
            );

            showMessage(
                "Account created! Redirecting to login...",
                true
            );

            registerForm.reset();

            setTimeout(() => {
                window.location.href = "./index.html";
            }, 1500);

        } catch (error) {
            showMessage(error.message);
        } finally {
            button.disabled = false;
            button.textContent = "Create account";
        }
    });
}

/* LOGIN */

if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const button = loginForm.querySelector("button");

        const credentials = {
            email: document.querySelector("#email").value.trim(),
            password: document.querySelector("#password").value
        };

        try {
            button.disabled = true;
            button.textContent = "Logging in...";

            const user = await apiRequest(
                `${API_AUTH}/login`,
                "POST",
                credentials
            );

            // Reuse the API key if one already exists.
            let apiKey = localStorage.getItem("bloom_saved_key");

            if (!apiKey) {
                const response = await fetch(
                    `${API_AUTH}/create-api-key`,
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${user.accessToken}`
                        },
                        body: JSON.stringify({
                            name: "Bloom Social"
                        })
                    }
                );

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(
                        result.errors?.[0]?.message ||
                        "Could not create API key."
                    );
                }

                apiKey = result.data.key;

                localStorage.setItem("bloom_saved_key", apiKey);
            }

            saveSession(user, apiKey);

            showMessage("Login successful!", true);

            window.location.href = "./feed.html";

        } catch (error) {
            showMessage(error.message);
        } finally {
            button.disabled = false;
            button.textContent = "Log in";
        }
    });
}
