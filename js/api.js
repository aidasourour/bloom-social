
import { getToken, getApiKey } from "./storage.js";

/**
 * Sends a request to the Noroff API.
 * @param {string} url - API endpoint.
 * @param {string} method - HTTP method.
 * @param {object|null} body - Request data.
 * @param {boolean} authenticated - Requires authentication.
 */
export async function apiRequest(
    url,
    method = "GET",
    body = null,
    authenticated = false
) {
    const headers = {
        "Content-Type": "application/json"
    };

    if (authenticated) {
        headers.Authorization = `Bearer ${getToken()}`;
        headers["X-Noroff-API-Key"] = getApiKey();
    }

    const options = {
        method,
        headers
    };

    if (body !== null) {
        options.body = JSON.stringify(body);
    }

    const response = await fetch(url, options);

    if (response.status === 204) {
        return null;
    }

    const result = await response.json();

    if (!response.ok) {
        throw new Error(
            result.errors?.[0]?.message ||
            "Something went wrong. Please try again."
        );
    }

    return result.data;
}
