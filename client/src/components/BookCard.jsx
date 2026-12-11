import { Link } from "react-router-dom";

export default function BookCard({ book }) {
  return (
    <article className="book-card">
      {book.coverImage && (
        <img src={book.coverImage} alt={book.title} className="book-cover" />
      )}
      <h3>{book.title}</h3>
      <p>by {book.author}</p>
      {book.genre?.name && <span className="genre-badge">{book.genre.name}</span>}
      <p>
        Available: {book.availableCopies ?? book.totalCopies ?? 0}
      </p>
      <Link to={`/books/${book.id}`}>View Details</Link>
    </article>
  );
}