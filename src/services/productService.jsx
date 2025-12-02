// services/itemService.js
import axios from 'axios';
import { BACKEND_URL } from "../config";

export async function fetchItems(page, size = 10) {
    try {
        const response = await axios.get(BACKEND_URL + `/product?page=${page}&size=${size}`);
        console.log('Fetched items:', response.data);
        return response.data; // Assuming your API returns an object with 'items' and 'total'
    } catch (error) {
        console.error('Error fetching items:', error);
        throw error;
    }
}