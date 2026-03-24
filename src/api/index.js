import axios from 'axios';

// Backend manzili
const API = axios.create({
    // localhost ni o'chirib, serverning haqiqiy IP manzilini yozing:
    baseURL: 'http://192.168.59.73:8080', 
});

// Har bir so'rovdan oldin tokenni avtomatik qo'shish
API.interceptors.request.use((req) => {
    const token = localStorage.getItem('token');
    if (token) {
        req.headers.Authorization = `Bearer ${token}`;
    }
    return req;
});

export default API;