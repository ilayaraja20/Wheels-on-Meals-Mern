import axios from '../api/axios';
const API_URL = "http://127.0.0.1:5000/api/auth";

export const registerUser = async (UserData) =>
{
        try {
            const response = await axios.post(`${API_URL}/register`,UserData);
            return response.data;
        }catch(error) {
            throw error.response?.data || error.message;
        }
    };

export const loginUser = async  (userData)=>
    {
        try {
            const response = await axios.post(`${API_URL}/login`,userData);
            return response.data;
        }catch(error) {
            throw error.response?.data || error.message;
        }
    };


    