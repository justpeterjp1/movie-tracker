
import MovieCard from '../Components/MovieCard';
import React, { useState, useEffect } from 'react';
import {searchMovies, getPopularMovies } from "../services/api"
import "../css/Home.css";
import Fuse from 'fuse.js';  // For smarter searching

const Home = () => {
  // for the search bar
    const [searchQuery, setSearchQuery] = useState("");
// for the api
  const [movies, setMovies] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  // to run the api once except when the status of the array for the search changes
  useEffect(() => {
    const loadPopularMovies = async () => {
      try {
        const popularMovies = await getPopularMovies()
        setMovies(popularMovies)
      } catch (err) {
        setError("Failed to load movies...")
      }
      finally {
        setLoading(false)
      }
    }
    loadPopularMovies();
  }, [])

   const handleSearch = async (e) => {
  e.preventDefault();
  if (!searchQuery.trim()) return;
  if (loading) return;

  setLoading(true);
  try {
    const searchResults = await searchMovies(searchQuery);

    if (searchResults.length > 0) {
      setMovies(searchResults);
      setError(null);
    } else {
      // Fallback: fuzzy match from popular movies
      const popularMovies = await getPopularMovies();

      const fuse = new Fuse(popularMovies, {
        keys: ['title'],
        threshold: 0.4, // lower = stricter match
      });

      const fuzzyResults = fuse.search(searchQuery).map(result => result.item);

      if (fuzzyResults.length > 0) {
        setMovies(fuzzyResults);
        setError("No exact matches found. Showing similar results.");
      } else {
        setMovies([]);
        setError("No movies found.");
      }
    }
  } catch (err) {
    console.log(err);
    setError("Failed to search movies...");
  } finally {
    setLoading(false);
  }
};

  return (
    <div className='Home'>
       <form onSubmit={handleSearch} className='search-form'>
        <input type="text" placeholder='Search movies...'
        className='search-input'
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)} />
        <button type='submit' className="search-button">Search</button>
       </form>

       <h2>Popular Movies</h2>
       {error && <div className="error-message">{error}</div>}
       {loading ? (<div className='loading'>Loading...</div>) : ( <div className='movies-grid'>
           { movies.map((movie) =>  <MovieCard key={movie.id} movie={movie} /> )}
        </div>)}
       
    </div>
  )
}

export default Home