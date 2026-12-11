import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import SearchBar from "../components/SearchBar";
import BookGrid from "../components/BookGrid";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

export default function HomePage() {
  const [genreId, setGenreId] = useState("");
  const [search, setSearch] = useState("");
  const [genres, setGenres] = useState([]);

  useEffect(() => {
    axios
      .get(`${API_URL}/genres`)
      .then((res) => {
        const list = Array.isArray(res.data) ? res.data : res.data?.data ?? [];
        setGenres(list);
      })
      .catch((err) => {
        console.error("Failed to load genres:", err);
      });
  }, []);

  const handleSearch = useCallback((value) => {
    setSearch(value);
  }, []);

  return (
    <main className="catalog-page">
      <header>
        <h1>Library Catalog</h1>
        <p>Browse books by genre or search by title and author.</p>
      </header>

      <section className="controls">
        <SearchBar onSearch={handleSearch} />

        <label htmlFor="genre-filter">Genre:</label>
        <select
          id="genre-filter"
          value={genreId}
          onChange={(e) => setGenreId(e.target.value)}
        >
          <option value="">All Genres</option>
          {genres.map((genre) => (
            <option key={genre.id} value={genre.id}>
              {genre.name}
            </option>
          ))}
        </select>
      </section>

      <BookGrid genreId={genreId} search={search} />
    </main>
  );
}