
import { API_SOCIAL } from "./config.js";
import { apiRequest } from "./api.js";
import { getUser, requireAuth, logout } from "./storage.js";
import { renderPosts, createPostCard } from "./posts.js";

const params = new URLSearchParams(window.location.search);

const user = getUser();
const profileName = params.get("name") || user?.name;

const profileMessage = document.querySelector("#profile-message");
const profileCard = document.querySelector("#profile-card");
const postsContainer = document.querySelector("#profile-posts-container");
const postsMessage = document.querySelector("#profile-posts-message");
const followButton = document.querySelector("#follow-button");
const loadMoreButton = document.querySelector("#profile-load-more");

let isFollowing = false;
let currentPage = 1;
let isLoading = false;

/**
 * Retrieves a user's profile from the API.
 * @param {string} name - Profile username.
 */
async function getProfile(name) {
    return apiRequest(
        `${API_SOCIAL}/profiles/${encodeURIComponent(name)}?_followers=true&_following=true`,
        "GET",
        null,
        true
    );
}

/**
 * Retrieves a page of posts published by a specific user.
 * @param {string} name - Profile username.
 * @param {number} page - Current page number.
 * @returns {Promise<Array>} List of posts.
 */
async function getProfilePosts(name, page = 1) {
    return apiRequest(
        `${API_SOCIAL}/profiles/${encodeURIComponent(name)}/posts?_author=true&limit=20&page=${page}&sort=created&sortOrder=desc`,
        "GET",
        null,
        true
    );
}

/**
 * Loads and displays the selected profile.
 */
async function loadProfile() {
    profileMessage.textContent = "Loading profile...";

    try {
        const profile = await getProfile(profileName);

        document.title = `${profile.name} | Bloom`;

        document.querySelector("#profile-name").textContent =
            profile.name;

        document.querySelector("#profile-username").textContent =
            `@${profile.name}`;

        document.querySelector("#profile-bio").textContent =
            profile.bio || "No biography added yet.";

        document.querySelector("#posts-count").textContent =
            profile._count?.posts ?? 0;

        document.querySelector("#followers-count").textContent =
            profile._count?.followers ?? 0;

        document.querySelector("#following-count").textContent =
            profile._count?.following ?? 0;

        // Profile picture
        const avatar = document.querySelector("#profile-avatar");

        if (profile.avatar?.url) {
            avatar.src = profile.avatar.url;
            avatar.alt = profile.avatar.alt || "Profile picture";
            avatar.hidden = false;
        }

        // Profile banner
        const banner = document.querySelector("#profile-banner");

        if (profile.banner?.url) {
            banner.src = profile.banner.url;
            banner.alt = profile.banner.alt || "";
            banner.hidden = false;
        }

        // Check profile ownership
        const isOwnProfile = profile.name === user.name;

        followButton.hidden = isOwnProfile;

        isFollowing = profile.followers?.some(
            (follower) => follower.name === user.name
        ) || false;

        followButton.textContent =
            isFollowing ? "Unfollow" : "Follow";

        profileCard.hidden = false;
        profileMessage.textContent = "";

    } catch (error) {
        profileMessage.textContent = error.message;
    }
}

/**
 * Loads posts belonging to the selected profile.
 * @param {boolean} append - Whether to load additional posts.
 */
async function loadProfilePosts(append = false) {
    if (isLoading) {
        return;
    }

    isLoading = true;

    const nextPage = append ? currentPage + 1 : 1;

    postsMessage.textContent = "Loading posts...";
    loadMoreButton.disabled = true;

    try {
        const posts = await getProfilePosts(
            profileName,
            nextPage
        );

        if (append) {
            posts.forEach((post) => {
                postsContainer.appendChild(createPostCard(post));
            });
        } else {
            renderPosts(posts, postsContainer);
        }

        currentPage = nextPage;

        loadMoreButton.hidden = posts.length < 20;

        postsMessage.textContent = postsContainer.children.length
            ? ""
            : "This user has not published any posts yet.";

    } catch (error) {
        postsMessage.textContent = error.message;

    } finally {
        isLoading = false;
        loadMoreButton.disabled = false;
    }
}

/* FOLLOW AND UNFOLLOW */

followButton.addEventListener("click", async () => {
    const action = isFollowing ? "unfollow" : "follow";

    try {
        followButton.disabled = true;

        await apiRequest(
            `${API_SOCIAL}/profiles/${encodeURIComponent(profileName)}/${action}`,
            "PUT",
            null,
            true
        );

        await loadProfile();

    } catch (error) {
        profileMessage.textContent = error.message;

    } finally {
        followButton.disabled = false;
    }
});

/* INITIALISE PROFILE PAGE */

if (requireAuth()) {
    document.querySelector("#logout-button")
        .addEventListener("click", logout);

    loadMoreButton.addEventListener("click", () => {
        loadProfilePosts(true);
    });

    loadProfile();
    loadProfilePosts();
}
