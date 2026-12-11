import axios from "axios";

const API = axios.create({
    baseURL: import.meta.env.VITE_API_URL ||
        "http://127.0.0.1:3000/api",

    timeout: 60000
});

export const reviewCode = (code, language) => {
    return API.post("/review", {
        code,
        language
    });
};

export const getHistory = () => {
    return API.get("/history");
};

export const getReview = (id) => {
    return API.get(`/history/${id}`);
};

export const deleteReview = (id) => {
    return API.delete(`/history/${id}`);
};