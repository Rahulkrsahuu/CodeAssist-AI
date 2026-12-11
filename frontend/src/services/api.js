import axios from "axios";


// Generate or retrieve browser session token
const getSessionToken = () => {

    let token = localStorage.getItem(
        "codeassist_session_token"
    );

    // Generate a new token for a new user
    if (!token || !/^[a-f0-9]{64}$/.test(token)) {

        const bytes = new Uint8Array(32);

        window.crypto.getRandomValues(bytes);

        token = Array.from(bytes)
            .map((byte) =>
                byte.toString(16).padStart(2, "0")
            )
            .join("");

        localStorage.setItem(
            "codeassist_session_token",
            token
        );
    }

    return token;
};


// Axios configuration
const API = axios.create({

    baseURL:
        import.meta.env.VITE_API_URL ||
        "http://127.0.0.1:3000/api",

    timeout: 60000

});


// Automatically attach session token
API.interceptors.request.use((config) => {

    config.headers["X-Session-Token"] =
        getSessionToken();

    return config;

});


// Generate AI review
export const reviewCode = (code, language) => {

    return API.post("/review", {
        code,
        language
    });

};


// Get personal review history
export const getHistory = () => {

    return API.get("/history");

};


// Get specific review
export const getReview = (id) => {

    return API.get(`/history/${id}`);

};


// Delete personal review
export const deleteReview = (id) => {

    return API.delete(`/history/${id}`);

};