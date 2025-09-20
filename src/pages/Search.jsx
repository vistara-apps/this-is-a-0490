import React, { useState, useEffect } from 'react';
import { Search as SearchIcon, Filter } from 'lucide-react';
import { mockContent } from '../data/mockContent';
import ContentCard from '../components/ContentCard';

const Search = ({ onPlayContent }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredContent, setFilteredContent] = useState(mockContent);
  const [selectedGenre, setSelectedGenre] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const genres = [...new Set(mockContent.flatMap(item => item.genres))];
  const types = [...new Set(mockContent.map(item => item.type))];

  useEffect(() => {
    let filtered = mockContent;

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(item =>
        item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.genres.some(genre => genre.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Filter by genre
    if (selectedGenre) {
      filtered = filtered.filter(item => item.genres.includes(selectedGenre));
    }

    // Filter by type
    if (selectedType) {
      filtered = filtered.filter(item => item.type === selectedType);
    }

    setFilteredContent(filtered);
  }, [searchTerm, selectedGenre, selectedType]);

  const clearFilters = () => {
    setSelectedGenre('');
    setSelectedType('');
    setSearchTerm('');
  };

  return (
    <div className="container mx-auto py-xl px-lg lg:px-0">
      <div className="mb-xl">
        <h1 className="text-3xl font-bold text-text-primary mb-lg">Search & Discover</h1>
        
        {/* Search Bar */}
        <div className="relative mb-lg">
          <SearchIcon className="absolute left-md top-1/2 transform -translate-y-1/2 text-text-secondary" size={20} />
          <input
            type="text"
            placeholder="Search movies, shows, genres..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-field w-full pl-12"
          />
        </div>

        {/* Filter Toggle */}
        <div className="flex items-center justify-between mb-lg">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="btn-secondary flex items-center space-x-sm"
          >
            <Filter size={20} />
            <span>Filters</span>
          </button>
          
          {(selectedGenre || selectedType) && (
            <button
              onClick={clearFilters}
              className="text-accent hover:underline text-sm"
            >
              Clear all filters
            </button>
          )}
        </div>

        {/* Filters */}
        {showFilters && (
          <div className="card p-lg mb-lg animate-slide-up">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-lg">
              <div>
                <label className="block text-text-secondary text-sm font-medium mb-sm">
                  Genre
                </label>
                <select
                  value={selectedGenre}
                  onChange={(e) => setSelectedGenre(e.target.value)}
                  className="input-field w-full"
                >
                  <option value="">All Genres</option>
                  {genres.map(genre => (
                    <option key={genre} value={genre}>{genre}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-text-secondary text-sm font-medium mb-sm">
                  Type
                </label>
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="input-field w-full"
                >
                  <option value="">All Types</option>
                  {types.map(type => (
                    <option key={type} value={type} className="capitalize">{type}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Results */}
      <div className="mb-lg">
        <h2 className="text-xl font-semibold text-text-primary mb-lg">
          {searchTerm ? `Results for "${searchTerm}"` : 'All Content'} 
          <span className="text-text-secondary ml-sm">({filteredContent.length})</span>
        </h2>
      </div>

      {filteredContent.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-lg">
          {filteredContent.map((content) => (
            <ContentCard
              key={content.contentId}
              content={content}
              onPlay={onPlayContent}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-xl">
          <div className="text-6xl mb-lg">🔍</div>
          <h3 className="text-xl font-semibold text-text-primary mb-sm">No results found</h3>
          <p className="text-text-secondary mb-lg">
            Try adjusting your search terms or filters
          </p>
          <button onClick={clearFilters} className="btn-primary">
            Clear Filters
          </button>
        </div>
      )}
    </div>
  );
};

export default Search;