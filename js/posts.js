
import { API_SOCIAL } from "./config.js";
import { apiRequest } from "./api.js";

/**
 * Retrieves a page of community posts.
 * @param {number} page - Current page number.
 * @returns {Promise<Array>} List of posts.
 */
export async function getPosts(page = 1) {
    return apiRequest(
        `${API_SOCIAL}/posts?_author=true&limit=20&page=${page}&sort=created&sortOrder=desc`,
        "GET",
        null,
        true
    );
}

/**
 * Creates an HTML card for a post.
 * @param {object} post - Post data.
 * @returns {HTMLElement} Post card.
 */
export function createPostCard(post) {
    const card = document.createElement("article");
    card.className = "post-card";

    // Author information
    const author = document.createElement("div");
    author.className = "post-author";

    if (post.author?.avatar?.url) {
        const avatar = document.createElement("img");
        avatar.className = "avatar";
        avatar.src = post.author.avatar.url;
        avatar.alt = post.author.avatar.alt || "Profile picture";
        avatar.loading = "lazy";
        author.appendChild(avatar);
    }

    const authorInfo = document.createElement("div");

    const authorName = document.createElement("a");
    authorName.textContent = post.author?.name || "Unknown user";
    authorName.href = `./profile.html?name=${encodeURIComponent(post.author?.name || "")}`;

    const date = document.createElement("p");
    date.textContent = new Date(post.created).toLocaleDateString();

    authorInfo.append(authorName, date);
    author.appendChild(authorInfo);

    // Post title
    const title = document.createElement("h2");
    title.textContent = post.title;

    // Post content
    const body = document.createElement("p");
    body.className = "post-body";
    body.textContent = post.body || "";

    card.append(author, title, body);

    // Optional post image
    if (post.media?.url) {
        const image = document.createElement("img");
        image.className = "post-image";
        image.src = post.media.url;
        image.alt = post.media.alt || "Image shared by the author";
        image.loading = "lazy";

        image.addEventListener("error", () => {
            image.remove();
        });

        card.appendChild(image);
    }

    // Post actions
    const actions = document.createElement("div");
    actions.className = "post-actions";

    const viewLink = document.createElement("a");
    viewLink.href = `./post.html?id=${post.id}`;
    viewLink.textContent = "View post →";

    actions.appendChild(viewLink);
    card.appendChild(actions);

    return card;
}

/**
 * Displays a list of posts inside a container.
 * @param {Array} posts - List of posts.
 * @param {HTMLElement} container - Target container.
 */
export function renderPosts(posts, container) {
    container.replaceChildren();

    posts.forEach((post) => {
        container.appendChild(createPostCard(post));
    });
}

/**
 * Publishes a new post.
 * @param {object} postData - The new post content.
 * @returns {Promise<object>} The created post.
 */
export async function createPost(postData) {
    return apiRequest(
        `${API_SOCIAL}/posts`,
        "POST",
        postData,
        true
    );
}

/**
 * Retrieves an individual post by its ID.
 * @param {string} id - Post ID.
 * @returns {Promise<object>} Individual post.
 */
export async function getPost(id) {
    return apiRequest(
        `${API_SOCIAL}/posts/${id}?_author=true`,
        "GET",
        null,
        true
    );
}

/**
 * Updates an existing post.
 * @param {string} id - Post ID.
 * @param {object} postData - Updated content.
 */
export async function updatePost(id, postData) {
    return apiRequest(
        `${API_SOCIAL}/posts/${id}`,
        "PUT",
        postData,
        true
    );
}

/**
 * Deletes an existing post.
 * @param {string} id - Post ID.
 */
export async function deletePost(id) {
    return apiRequest(
        `${API_SOCIAL}/posts/${id}`,
        "DELETE",
        null,
        true
    );
}

/**
 * Searches posts using a keyword.
 * @param {string} query - Search keyword.
 * @returns {Promise<Array>} Matching posts.
 */
/**
 * Searches posts using a keyword and page number.
 * @param {string} query - Search keyword.
 * @param {number} page - Current page number.
 * @returns {Promise<Array>} Matching posts.
 */
export async function searchPosts(query, page = 1) {
    return apiRequest(
        `${API_SOCIAL}/posts/search?q=${encodeURIComponent(query)}&_author=true&limit=20&page=${page}`,
        "GET",
        null,
        true
    );
}
