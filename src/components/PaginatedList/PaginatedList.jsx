// components/PaginatedList.js
import React, { useState, useEffect } from 'react';
import { fetchItems } from '../services/productService';

export default function PaginatedList() {
  const [items, setItems] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const itemsPerPage = 10; // Number of items to display per page

  useEffect(() => {
    async function loadItems() {
      setLoading(true);
      try {
        const data = await fetchItems(currentPage, itemsPerPage);
        setItems(data.items);
        setTotalItems(data.total); // Assuming your API returns the total count
      } catch (error) {
        // Handle error, e.g., display an error message
      } finally {
        setLoading(false);
      }
    }
    loadItems();
  }, [currentPage]); // Re-fetch data when currentPage changes

  const totalPages = Math.ceil(totalItems / itemsPerPage);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  return (
    <div>
      <h2>Paginated Items</h2>
      {loading ? (
        <p>Loading...</p>
      ) : (
        <ul>
          {items.map((item) => (
            <li key={item.id}>{item.name}</li>
          ))}
        </ul>
      )}

      <div>
        <button
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage === 1}
        >
          Previous
        </button>
        <span>
          Page {currentPage} of {totalPages}
        </span>
        <button
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
        >
          Next
        </button>
      </div>
    </div>
  );
}