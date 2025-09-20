// Mock content database
export const mockContent = [
  {
    contentId: 1,
    title: "Stranger Things",
    description: "A group of kids in a small town uncover supernatural mysteries.",
    genres: ["Sci-Fi", "Horror", "Drama"],
    streamingServices: ["Netflix"],
    moodTags: ["thrilling", "nostalgic", "mysterious"],
    runtime: 45,
    posterUrl: "https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=300&h=450&fit=crop",
    type: "series",
    rating: 8.7,
    year: 2016,
    trending: true
  },
  {
    contentId: 2,
    title: "The Mandalorian",
    description: "A bounty hunter navigates the outer reaches of the galaxy.",
    genres: ["Action", "Adventure", "Sci-Fi"],
    streamingServices: ["Disney+"],
    moodTags: ["adventurous", "epic", "heroic"],
    runtime: 40,
    posterUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=300&h=450&fit=crop",
    type: "series",
    rating: 8.8,
    year: 2019,
    trending: true
  },
  {
    contentId: 3,
    title: "Inception",
    description: "A thief enters dreams to steal secrets from the subconscious.",
    genres: ["Action", "Sci-Fi", "Thriller"],
    streamingServices: ["HBO Max", "Amazon Prime"],
    moodTags: ["mind-bending", "complex", "intense"],
    runtime: 148,
    posterUrl: "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=300&h=450&fit=crop",
    type: "movie",
    rating: 8.8,
    year: 2010,
    trending: false
  },
  {
    contentId: 4,
    title: "The Office",
    description: "A mockumentary about office workers in Scranton, Pennsylvania.",
    genres: ["Comedy", "Romance"],
    streamingServices: ["Peacock", "Amazon Prime"],
    moodTags: ["funny", "lighthearted", "comforting"],
    runtime: 22,
    posterUrl: "https://images.unsplash.com/photo-1497032628192-86f99bcd76bc?w=300&h=450&fit=crop",
    type: "series",
    rating: 9.0,
    year: 2005,
    trending: false
  },
  {
    contentId: 5,
    title: "Black Mirror",
    description: "An anthology exploring the dark side of technology.",
    genres: ["Sci-Fi", "Thriller", "Drama"],
    streamingServices: ["Netflix"],
    moodTags: ["thought-provoking", "dark", "dystopian"],
    runtime: 60,
    posterUrl: "https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=300&h=450&fit=crop",
    type: "series",
    rating: 8.8,
    year: 2011,
    trending: true
  },
  {
    contentId: 6,
    title: "Parasite",
    description: "A poor family infiltrates a wealthy household.",
    genres: ["Thriller", "Drama", "Comedy"],
    streamingServices: ["Hulu", "Amazon Prime"],
    moodTags: ["intense", "satirical", "gripping"],
    runtime: 132,
    posterUrl: "https://images.unsplash.com/photo-1489599849482-c2c3c2e7e882?w=300&h=450&fit=crop",
    type: "movie",
    rating: 8.6,
    year: 2019,
    trending: false
  },
  {
    contentId: 7,
    title: "Friends",
    description: "Six friends navigate life and love in New York City.",
    genres: ["Comedy", "Romance"],
    streamingServices: ["HBO Max", "Peacock"],
    moodTags: ["comforting", "funny", "nostalgic"],
    runtime: 22,
    posterUrl: "https://images.unsplash.com/photo-1522869635100-9f4c5e86aa37?w=300&h=450&fit=crop",
    type: "series",
    rating: 8.9,
    year: 1994,
    trending: false
  },
  {
    contentId: 8,
    title: "Dune",
    description: "A young man leads a rebellion on a desert planet.",
    genres: ["Action", "Adventure", "Sci-Fi"],
    streamingServices: ["HBO Max", "Amazon Prime"],
    moodTags: ["epic", "cinematic", "immersive"],
    runtime: 155,
    posterUrl: "https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?w=300&h=450&fit=crop",
    type: "movie",
    rating: 8.0,
    year: 2021,
    trending: true
  }
];

// Mock mood-based recommendations
export const getMoodRecommendations = (mood) => {
  const moodMap = {
    happy: mockContent.filter(item => item.moodTags.includes('funny') || item.moodTags.includes('lighthearted')),
    sad: mockContent.filter(item => item.moodTags.includes('comforting') || item.moodTags.includes('nostalgic')),
    excited: mockContent.filter(item => item.moodTags.includes('thrilling') || item.moodTags.includes('adventurous')),
    thoughtful: mockContent.filter(item => item.moodTags.includes('thought-provoking') || item.moodTags.includes('complex')),
    relaxed: mockContent.filter(item => item.moodTags.includes('comforting') || item.genres.includes('Comedy')),
    energetic: mockContent.filter(item => item.moodTags.includes('epic') || item.genres.includes('Action'))
  };

  return moodMap[mood] || mockContent.slice(0, 4);
};

export const getTrendingContent = () => {
  return mockContent.filter(item => item.trending);
};

export const getPopularOnNetflix = () => {
  return mockContent.filter(item => item.streamingServices.includes('Netflix'));
};

export const getNewReleases = () => {
  return mockContent.filter(item => item.year >= 2020);
};