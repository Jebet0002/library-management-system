import { useState, useEffect } from "react";
import axios from "axios";
import BookCard from "./BookCard";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

export default function BookGrid({ genreId, search }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    const params = {};
    if (genreId) params.genreId = genreId;
    if (search) params.search = search;

    axios
      .get(`${API_URL}/books`, { params })
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res.data) ? res.data : res.data?.data ?? [];
        setBooks(list);
      })
      .catch((err) => {
        if (!active) return;
        console.error(err);
        setError("Could not load books. Please check that the API is running.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [genreId, search]);

  if (loading) return <p>Loading books...</p>;
  if (error) return <p role="alert">{error}</p>;
  if (books.length === 0) return <p>No books match your current filter or search.</p>;

  return (
    <div className="book-grid">
      {books.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </div>
  );
}