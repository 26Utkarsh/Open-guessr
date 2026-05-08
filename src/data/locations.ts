export const LOCATIONS = [
  {
    name: "Machu Picchu, Peru",
    lat: -13.1631, lng: -72.5450,
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/e/eb/Machu_Picchu%2C_Peru.jpg"
  },
  {
    name: "Taj Mahal, India",
    lat: 27.1751, lng: 78.0421,
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/1/1d/Taj_Mahal_%28Edited%29.jpg"
  },
  {
    name: "Colosseum, Rome",
    lat: 41.8902, lng: 12.4922,
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/d/d8/Colosseum_in_Rome-April_2007-1-_copie_2B.jpg"
  },
  {
    name: "Eiffel Tower, Paris",
    lat: 48.8584, lng: 2.2945,
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/a/a8/Tour_Eiffel_Wikimedia_Commons.jpg"
  },
  {
    name: "Sydney Opera House",
    lat: -33.8568, lng: 151.2153,
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/a/a0/Sydney_Australia._%2821339175489%29.jpg"
  },
  {
    name: "Mount Fuji, Japan",
    lat: 35.3606, lng: 138.7274,
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/1/1b/080103_huji_yama.jpg"
  },
  {
    name: "Petra, Jordan",
    lat: 30.3285, lng: 35.4444,
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/2/2f/Treasury_petra_crop.jpeg"
  },
  {
    name: "Great Wall of China",
    lat: 40.4319, lng: 116.5704,
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/2/23/The_Great_Wall_of_China_at_Jinshanling-edit.jpg"
  },
  {
    name: "Christ the Redeemer, Brazil",
    lat: -22.9519, lng: -43.2105,
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/9/98/Cristo_Redentor_-_Rio_de_Janeiro%2C_Brasil.jpg"
  },
  {
    name: "Golden Gate Bridge, SF",
    lat: 37.8199, lng: -122.4783,
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/0/0c/GoldenGateBridge-001.jpg"
  },
  {
    name: "Chichen Itza, Mexico",
    lat: 20.6843, lng: -88.5678,
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/5/51/Chichen_Itza_3.jpg"
  },
  {
    name: "Pyramids of Giza, Egypt",
    lat: 29.9792, lng: 31.1342,
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/e/e3/Kheops-Pyramid.jpg"
  },
  {
    name: "Grand Canyon, USA",
    lat: 36.1069, lng: -112.1129,
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/a/aa/Dawn_on_the_S_rim_of_the_Grand_Canyon_%288645178272%29.jpg"
  },
  {
    name: "Stonehenge, UK",
    lat: 51.1789, lng: -1.8262,
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/3/3c/Stonehenge2007_07_30.jpg"
  },
  {
    name: "Acropolis of Athens, Greece",
    lat: 37.9715, lng: 23.7257,
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/a/a7/Parthenon_from_west.jpg"
  }
];

// Helper: Haversine distance formula
export function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Radius of the earth in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; 
}

// Points calculation similar to GeoGuessr rules
export function calculateScore(distanceKm: number): number {
  const maxScore = 5000;
  const score = Math.floor(maxScore * Math.exp(-distanceKm / 2000));
  return Math.max(0, score);
}
