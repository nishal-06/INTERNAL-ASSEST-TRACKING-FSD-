import axios from 'axios';

const API = axios.create({
  baseURL: 'https://assest-tracker-backend.onrender.com/api'
});

export default API;