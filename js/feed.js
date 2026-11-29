
import { getUser, requireAuth, logout } from "./storage.js";
import {
    getPosts,
    renderPosts,
    createPost,
    searchPosts,
    createPostCard
} from "./posts.js";

const postsContainer = document.querySelector("#posts-container");
const feedMessage = document.querySelector("#feed-message");
const refreshButton = document.querySelector("#refresh-posts");
const loadMoreButton = document.querySelector("#load-more");

const createPostForm = document.querySelector("#create-post-form");
const postMessage = document.querySelector("#post-message");

const searchForm = document.querySelector("#search-form");
const searchInput = document.querySelector("#search-input");
const feedHeading = document.querySelector(".feed-heading h2");
const clearSearchButton = document.querySelector("#clear-search");
const searchButton = searchForm.querySelector("button");

let currentPage = 1;
let isLoading = false;
let activeSearch = "";
let searchPage = 1;

/**
 * Resets the search interface.
 */
function resetSearch() {
    searchForm.reset();
    feedHeading.textContent = "Community posts";
    clearSearchButton.hidden = true;

    activeSearch = "";
    searchPage = 1;
    loadMoreButton.hidden = true;
}

/**
 * Loads community posts with pagination.
 * @param {boolean} append - Whether to append more posts.
 */
async function loadPosts(append = false) {
    if (isLoading) {
        return;
    }

    isLoading = true;

    const nextPage = append ? currentPage + 1 : 1;

    if (!append) {
        resetSearch();
    }

    feedMessage.textContent = "Loading posts...";

    refreshButton.disabled = true;
    loadMoreButton.disabled = true;
    searchButton.disabled = true;
    clearSearchButton.disabled = true;

    try {
        const posts = await getPosts(nextPage);

        if (append) {
            posts.forEach((post) => {
                postsContainer.appendChild(createPostCard(post));
            });
        } else {
            renderPosts(posts, postsContainer);
        }

        currentPage = nextPage;

        loadMoreButton.hidden = posts.length < 20;

        feedMessage.textContent = postsContainer.children.length
            ? ""
            : "No posts found.";

    } catch (error) {
        feedMessage.textContent = error.message;

    } finally {
        isLoading = false;
        refreshButton.disabled = false;
        loadMoreButton.disabled = false;
        searchButton.disabled = false;
        clearSearchButton.disabled = false;
    }
}

/* CREATE POST */

/**
 * Publishes a new post from the form.
 * @param {Event} event - Form submission event.
 */
async function handleCreatePost(event) {
    event.preventDefault();

    if (isLoading) {
        postMessage.textContent = "Please wait until the feed finishes loading.";
        return;
    }

    const button = createPostForm.querySelector("button");

    const title = document.querySelector("#post-title").value.trim();
    const body = document.querySelector("#post-body").value.trim();
    const imageUrl = document.querySelector("#post-image").value.trim();

    if (!title) {
        postMessage.textContent = "Please enter a title.";
        postMessage.style.color = "#B42318";
        return;
    }

    const postData = {
        title: title,
        body: body
    };

    if (imageUrl) {
        postData.media = {
            url: imageUrl,
            alt: title
        };
    }

    try {
        button.disabled = true;
        button.textContent = "Publishing...";
        postMessage.textContent = "";

        await createPost(postData);

        postMessage.textContent = "Your post was published successfully!";
        postMessage.style.color = "#287D46";

        createPostForm.reset();

        await loadPosts();

    } catch (error) {
        postMessage.textContent = error.message;
        postMessage.style.color = "#B42318";

    } finally {
        button.disabled = false;
        button.textContent = "Publish post";
    }
}

/* SEARCH POSTS */

/**
 * Searches for posts matching the entered keyword.
 * @param {Event} event - Search form submission event.
 */
/**
 * Handles search form submissions.
 * @param {Event} event - Search form submission.
 */
async function handleSearch(event) {
    event.preventDefault();

    const query = searchInput.value.trim();

    if (!query || isLoading) {
        return;
    }

    activeSearch = query;
    searchPage = 1;

    await loadSearchResults();
}

/**
 * Loads matching posts with pagination.
 * @param {boolean} append - Whether to append more results.
 */
async function loadSearchResults(append = false) {
    if (isLoading || !activeSearch) {
        return;
    }

    isLoading = true;

    const nextPage = append ? searchPage + 1 : 1;

    try {
        searchButton.disabled = true;
        searchButton.textContent = "Searching...";
        refreshButton.disabled = true;
        clearSearchButton.disabled = true;
        loadMoreButton.disabled = true;
        clearSearchButton.hidden = false;

        feedMessage.textContent = "Searching posts...";

        const posts = await searchPosts(
            activeSearch,
            nextPage
        );

        feedHeading.textContent = `Results for "${activeSearch}"`;

        if (append) {
            posts.forEach((post) => {
                postsContainer.appendChild(createPostCard(post));
            });
        } else {
            renderPosts(posts, postsContainer);
        }

        searchPage = nextPage;

        loadMoreButton.hidden = posts.length < 20;

        const total = postsContainer.children.length;

        feedMessage.textContent = total
            ? `${total} matching posts displayed.`
            : "No matching posts found.";

        if (!append) {
            feedHeading.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        }

    } catch (error) {
        feedMessage.textContent = error.message;
        loadMoreButton.hidden = true;

    } finally {
        isLoading = false;
        searchButton.disabled = false;
        searchButton.textContent = "Search";
        refreshButton.disabled = false;
        clearSearchButton.disabled = false;
        loadMoreButton.disabled = false;
    }
}

    isLoading = true;

    try {
        searchButton.disabled = true;
        searchButton.textContent = "Searching...";

        refreshButton.disabled = true;
        clearSearchButton.disabled = true;
        loadMoreButton.hidden = true;
        clearSearchButton.hidden = false;

        feedMessage.textContent = "Searching posts...";
        postsContainer.replaceChildren();

        const posts = await searchPosts(query);

        feedHeading.textContent = `Results for "${query}"`;

        renderPosts(posts, postsContainer);

        feedMessage.textContent = posts.length
            ? `${posts.length} matching posts found.`
            : "No matching posts found.";

        feedHeading.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    } catch (error) {
        feedMessage.textContent = error.message;

    } finally {
        isLoading = false;
        searchButton.disabled = false;
        searchButton.textContent = "Search";
        refreshButton.disabled = false;
        clearSearchButton.disabled = false;
    }
    
/* INITIALISE FEED */

if (requireAuth()) {
    const user = getUser();

    const userName = document.querySelector("#user-name");
    const userEmail = document.querySelector("#user-email");
    const userAvatar = document.querySelector("#user-avatar");

    userName.textContent = user.name;
    userEmail.textContent = user.email;

    if (user.avatar?.url) {
        userAvatar.src = user.avatar.url;
        userAvatar.alt = user.avatar.alt || "Profile picture";
        userAvatar.hidden = false;
    }

    document.querySelector("#logout-button")
        .addEventListener("click", logout);

    refreshButton.addEventListener("click", () => {
        loadPosts();
    });

   loadMoreButton.addEventListener("click", () => {
    if (activeSearch) {
        loadSearchResults(true);
    } else {
        loadPosts(true);
    }
});

    clearSearchButton.addEventListener("click", () => {
        loadPosts();
    });

    createPostForm.addEventListener("submit", handleCreatePost);

    searchForm.addEventListener("submit", handleSearch);

    loadPosts();
}
