const axios = require("axios");
const fs = require("fs");
const { Parser } = require("json2csv");

const API_KEY = process.env.GOOGLE_API_KEY;
const ENDPOINT = "https://places.googleapis.com/v1/places:searchNearby";

// Search nearby places by a location (latitude, longitude)
async function fetchNearbyPlaces(types, lat, lon, radius = 5000) {
  // radius in meters
  try {
    const response = await axios.post(
      ENDPOINT,
      {
        includedTypes: types,
        locationRestriction: {
          circle: {
            center: {
              latitude: lat,
              longitude: lon,
            },
            radius: radius,
          },
        },
        maxResultCount: 10,
      },
      {
        headers: {
          "Content-Type": "application/json",
          "X-Goog-Api-Key": API_KEY,
          "X-Goog-FieldMask":
            "places.id,places.displayName,places.formattedAddress,places.location,places.types",
        },
      },
    );

    return response.data.places || [];
  } catch (error) {
    console.error(`Error fetching places:`, error.message);
    return [];
  }
}

async function run() {
  // Default location: Chiang Mai city center
  // const lat = 18.7883;
  // const lon = 98.9853;

  // Ornsirin Ville Sansai:
  const lat = 18.869740398694756;
  const lon = 99.01393702217827;
  const categories = ["hospital", "school", "supermarket"]; // Adjusted 'market' to 'supermarket' for proper type
  let allResults = [];
  let allPlacesJson = {};

  for (const cat of categories) {
    console.log(`Fetching nearby ${cat}s...`);
    const places = await fetchNearbyPlaces([cat], lat, lon);

    allPlacesJson[cat] = places;

    const flattened = places.map((p) => ({
      ID: p.id,
      Category: cat,
      Name: p.displayName?.text || "N/A",
      Address: p.formattedAddress || "N/A",
      Latitude: p.location?.latitude,
      Longitude: p.location?.longitude,
      Types: p.types?.join(", ") || "N/A",
    }));

    allResults = allResults.concat(flattened);
  }

  if (allResults.length === 0) {
    console.log(
      "No nearby places found for the specified categories and location.",
    );
    return;
  }

  // --- Output 1: JSON File ---
  try {
    fs.writeFileSync(
      "nearby_places.json",
      JSON.stringify(allPlacesJson, null, 4),
    );
    console.log("Success! nearby_places.json has been created.");
  } catch (err) {
    console.error("Error generating JSON:", err);
  }

  // --- Output 2: CSV File ---
  try {
    const parser = new Parser();
    const csv = parser.parse(allResults);
    fs.writeFileSync("nearby_places.csv", csv);
    console.log("Success! nearby_places.csv has been created.");
  } catch (err) {
    console.error("Error generating CSV:", err);
  }
}

run();
