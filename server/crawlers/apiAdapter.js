
const axios = require("axios");

/**
 * Fetch opportunity data from an authorized public API.
 *
 * @param {string} url - API endpoint
 * @param {object} options - Request configuration
 * @returns {object|array} API response data
 */
async function fetchAPI(url, options = {}) {
  if (!url) {
    throw new Error("API URL is required");
  }

  try {
    const response = await axios.get(url, {
      timeout: options.timeout || 60000,

      headers: {
        Accept: "application/json",
        "User-Agent": "OpportunityHub/1.0",
        ...(options.headers || {})
      },

      params: options.params || {}
    });

    return response.data;

  } catch (error) {
    console.error(
      `API request failed (${url}):`,
      error.response?.status || error.message
    );

    throw error;
  }
}

module.exports = { fetchAPI };
