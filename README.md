# Google API Nearby Places

A Node.js application that fetches place data using the Google Places API (New) and exports results to JSON and CSV files.

## Features

- **Nearby Search** (`searchNearby.js`) – Search for places near a specific latitude/longitude by category (e.g., hospital, school, supermarket)
- **Text Search** (`searchText.js`) – Search for places by text query in a specified city (e.g., "hospital in Chiang Mai")

## Prerequisites

- Node.js 18+ (for `--env-file` support)
- A Google API key with the Places API (New) enabled

## Setup

1. Clone the repo and install dependencies:

   ```bash
   npm install
   ```

2. Copy the environment file and add your Google API key:

   ```bash
   cp env.example .env
   ```

   Then edit `.env` and set your key:

   ```
   GOOGLE_API_KEY=your_api_key_here
   ```

## Usage

```bash
# Search nearby places (caters to location in searchNearby.js)
npm run search:nearby <latitude> <longitude>

# Search places by text query in a place/city
npm run search:text <place>
```

Output files are generated in the project root:
- `nearby_places.json` / `nearby_places.csv` (from nearby search)
- `<place>_places.json` / `<place>_places.csv` (from text search)

## Project Structure

- `searchNearby.js` – Nearby search implementation using `places:searchNearby` endpoint
- `searchText.js` – Text search implementation using `places:searchText` endpoint
- `env.example` – Environment variable template
- `package.json` – Dependencies and scripts

## License

ISC
