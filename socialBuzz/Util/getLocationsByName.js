
// const axios = require("axios");

// const getLatLngForCountry = async (countryName) => {
//     try {

//         // const response = await axios.get(`https://maps.googleapis.com/maps/api/geocode/json`, {
//         //     params: {
//         //         address: countryName,
//         //         key: apiKey
//         //     }
//         // });

//         const response = await axios.get(`https://api.opencagedata.com/geocode/v1/json?q=${countryName}&key=f17fe465cdee45d6a62718fe0f1f44b3`);
//         const result = response.data.results[0];

//         if (result) {
//             return { lat: result.geometry.lat, lng: result.geometry.lng };
//         } else {
//             return { lat: 0, lng: 0 };
//         }
//     } catch (error) {
//         if (error.response) {
//             if (error.response.status === 402) {
//                 // console.error("Payment required. Please check your API key and usage limits.");
//             }
//         } else {
//             console.error("Error:", error.message);
//         }
//         return { lat: 0, lng: 0 };
//     }
// };

const axios = require("axios");

// const getLatLngForCountry = async (countryName) => {
//     try {
//         const response = await axios.get(`https://nominatim.openstreetmap.org/search`, {
//             params: {
//                 q: countryName,
//                 format: "json",
//                 limit: 1
//             }
//         });

//         const result = response.data[0];
//         if (result) {
//             return { lat: parseFloat(result.lat), lng: parseFloat(result.lon) };
//         } else {
//             return { lat: 0, lng: 0 };
//         }
//     } catch (error) {
//         console.error("nominatim Error:", error.message);
//         return { lat: 0, lng: 0 };
//     }
// };

const geoCache = {};

async function getLatLngForCountryByCode(countryData) {
    try {
        const countryCode = countryData?.country;
        if (!countryCode) return { lat: 0, lng: 0 };
        
        // Check in-memory cache first
        if (geoCache[countryCode]) {
            return geoCache[countryCode];
        }
        
        const res = await axios.get(`https://restcountries.com/v3.1/alpha/${countryCode}`);
        const { latlng } = res.data[0];
        const coordinates = { lat: latlng[0] ?? 0, lng: latlng[1] ?? 0 };
        
        // Store in cache
        geoCache[countryCode] = coordinates;
        return coordinates;
    } catch (error) {
        return { lat: 0, lng: 0 };
    }
}

// Same modification for the name-based function
async function getLatLngForCountryByName(name) {
    try {
        if (!name) return { lat: 0, lng: 0 };
        
        // Check in-memory cache first
        if (geoCache[name]) {
            return geoCache[name];
        }
        
        const res = await axios.get(`https://restcountries.com/v3.1/name/${name}`);
        const { latlng } = res.data[0];
        const coordinates = { lat: latlng[0] ?? 0, lng: latlng[1] ?? 0 };
        
        // Store in cache
        geoCache[name] = coordinates;
        return coordinates;
    } catch (error) {
        return { lat: 0, lng: 0 };
    }
}

module.exports = {
    getLatLngForCountryByCode,
    getLatLngForCountryByName
}