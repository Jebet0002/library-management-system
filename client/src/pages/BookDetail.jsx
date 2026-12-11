import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

export default function BookDetail() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    axios
      .get(`${API_URL}/books/${id}`)
      .then((res) => {
        if (!active) return;
        setBook(res.data);
      })
      .catch((err) => {
        if (!active) return;
        console.error(err);
        setError("Book not found or could not be loaded.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) return <p>Loading book details...</p>;
  if (error) {
    return (
      <div>
        <p role="alert">{error}</p>
        <Link to="/">Back to Catalog</Link>
      </div>
    );
  }
  if (!book) return <p>Book not found.</p>;

  return (
    <main className="book-detail">
      <Link to="/">← Back to Catalog</Link>
      <h1>{book.title}</h1>
      <p><strong>Author:</strong> {book.author}</p>
      {book.isbn && <p><strong>ISBN:</strong> {book.isbn}</p>}
      {book.genre?.name && <p><strong>Genre:</strong> {book.genre.name}</p>}
      {book.totalCopies !== undefined && (
        <p><strong>Total Copies:</strong> {book.totalCopies}</p>
      )}
      {book.availableCopies !== undefined && (
        <p><strong>Available Copies:</strong> {book.availableCopies}</p>
      )}
      {book.description && <p>{book.description}</p>}
    </main>
  );
}