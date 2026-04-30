// src/services/quoteService.js

const API_BASE_URL = 'https://zenquotes.io/api';

// A single, robust helper function to handle all our ZenQuotes API calls
const fetchFromZenQuotes = async (endpoint, timeout = 8000) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(`${API_BASE_URL}/${endpoint}`, {
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`Server responded with status: ${response.status}`);
    }

    const data = await response.json();
    
    // This is the check for the "Unauthorized" error message
    if (Array.isArray(data) && data.length > 0 && data[0].a === 'zenquotes.io') {
      console.error("API Error: Rate limit likely reached for ZenQuotes.");
      // Return an empty array to gracefully handle the rate limit
      return [];
    }

    if (!Array.isArray(data)) {
        throw new Error('Received an invalid response from the server.');
    }

    return data;
  } catch (error) {
    clearTimeout(timeoutId);
    if (error.name === 'AbortError') {
      throw new Error('The request took too long and was cancelled.');
    }
    console.error(`API Error fetching ${endpoint}:`, error);
    throw error;
  }
};

// --- Public Functions ---

// 1. This function is for the Inspiration Tab (All Quotes)
export const getAllQuotes = async () => {
  // The 'quotes' endpoint from ZenQuotes returns a batch of 50 quotes.
  return await fetchFromZenQuotes('quotes');
};

export const getTodaysQuote = async () => {
  try {
    const data = await fetchFromZenQuotes('today');
    
    // The API returns an array with one quote, so we take the first item.
    if (data && data.length > 0) {
      return data[0];
    }
    // If the data is empty or invalid, throw an error to use the fallback.
    throw new Error("Invalid data received for today's quote.");

  } catch (error) {
    console.error("Failed to fetch today's quote, using fallback:", error);
    // Return a reliable fallback quote if the API fails for any reason.
    return {
      q: "The best way to predict the future is to create it.",
      a: "Peter Drucker",
    };
  }
};