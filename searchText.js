const axios = require("axios");
const fs = require("fs");
const slugger = require("github-slugger");
const { Parser } = require("json2csv");

const API_KEY = process.env.GOOGLE_API_KEY;
const ENDPOINT = "https://places.googleapis.com/v1/places:searchText";

// Search nearby places by an area - Chiang Mai
async function fetchPlaces(category, city) {
  try {
    const response = await axios.post(
      ENDPOINT,
      {
        textQuery: `${category} in ${city}`,
        maxResultCount: 3,
      },
      {
        headers: {
          "Content-Type": "application/json",
          "X-Goog-Api-Key": API_KEY,
          "X-Goog-FieldMask":
            "places.displayName,places.formattedAddress,places.location",
        },
      },
    );

    return response.data.places || [];
  } catch (error) {
    console.error(`Error fetching ${category}:`, error.message);
    return [];
  }
}

async function run() {
  const city = process.argv[2] || "Chiang Mai";
  const categories = ["hospital", "school", "market"];
  let allResults = [];
  let allPlacesJson = {};

  for (const cat of categories) {
    console.log(`Fetching ${cat}s around ${city}...`);
    const places = await fetchPlaces(cat, city);

    allPlacesJson = { allPlacesJson, ...places };

    const flattened = places.map((p) => ({
      // Category: cat.charAt(0).toUpperCase() + cat.slice(1),
      Category: cat,
      Name: p.displayName?.text || "N/A",
      Address: p.formattedAddress || "N/A",
      Latitude: p.location?.latitude,
      Longitude: p.location?.longitude,
    }));

    allResults = allResults.concat(flattened);
  }

  const basename = `${slugger.slug(city)}_places`;
  // --- Output 1: JSON File ---
  try {
    let file = `${basename}.json`;
    fs.writeFileSync(file, JSON.stringify(allPlacesJson, null, 4));
    console.log(`Success! ${file} has been created.`);
  } catch (err) {
    console.error("Error generating JSON:", err);
  }

  // --- Output 2: CSV File ---
  try {
    const parser = new Parser();
    const csv = parser.parse(allResults);
    let file = `${basename}.csv`;
    fs.writeFileSync(file, csv);
    console.log(`Success! ${file} has been created.`);
  } catch (err) {
    console.error("Error generating CSV:", err);
  }
}

run();
