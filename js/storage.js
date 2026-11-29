
/**
 * Saves the logged-in user and API key.
 */
export function saveSession(user, apiKey) {
    localStorage.setItem("bloom_user", JSON.stringify(user));
    localStorage.setItem("bloom_api_key", apiKey);
}

/**
 * Retrieves the logged-in user.
 */
export function getUser() {
    return JSON.parse(localStorage.getItem("bloom_user"));
}

/**
 * Retrieves the access token.
 */
export function getToken() {
    return getUser()?.accessToken;
}

/**
 * Retrieves the API key.
 */
export function getApiKey() {
    return localStorage.getItem("bloom_api_key");
}

/**
 * Removes the user's saved session.
 */
export function logout() {
    localStorage.removeItem("bloom_user");
    localStorage.removeItem("bloom_api_key");

    window.location.href = "./index.html";
}

/**
 * Redirects visitors who are not logged in.
 */
export function requireAuth() {
    if (!getToken()) {
        window.location.href = "./index.html";
        return false;
    }

    return true;
}
