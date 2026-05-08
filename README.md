# OpenGuessr 🌍

OpenGuessr is a free, open-source world exploration game inspired by GeoGuessr. It drops you somewhere in the world using real street-level imagery, and your mission is to figure out where you are and guess your location on the map.

Powered by **Mapillary API**, **React**, and **Leaflet**.

## ✨ Features

- 🗺️ **Real Street View:** Uses Mapillary's massive crowdsourced imagery network to drop you anywhere in the world.
- 📍 **Interactive Minimap:** Click on the interactive map to lock in your guess.
- 🎯 **Scoring System:** Calculates how close your guess is to the actual drop location and rewards you with points.
- 🏙️ **Location Geocoding:** Automatically reveals the city/region name after you guess using OpenStreetMap Nominatim.
- 📱 **Fully Responsive:** Sleek, modern UI that works perfectly on desktop and mobile browsers.

## 🛠 Tech Stack

- **Frontend Framework:** React 18 with TypeScript
- **Build Tool:** Vite
- **Styling:** Tailwind CSS
- **Maps:** React-Leaflet (OpenStreetMap tiles)
- **Street View:** Mapillary JS Viewer

## 🔑 Prerequisites

To run this application locally, you will need:
1. **Node.js** (v18 or higher recommended)
2. **Mapillary API Key**: You need a free Mapillary Client Access Token to load the street panoramas.
   - Go to [Mapillary Developer Dashboard](https://www.mapillary.com/dashboard/developers)
   - Create a new application
   - Copy the "Client Token" (Client Access Token)

## 🚀 Local Development Setup

1. **Clone the repository** (if you haven't already):
   ```bash
   git clone https://github.com/your-username/openguessr.git
   cd openguessr
