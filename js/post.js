
import { getUser, requireAuth, logout } from "./storage.js";
import {
    getPost,
    updatePost,
    deletePost,
    createPostCard
} from "./posts.js";

const params = new URLSearchParams(window.location.search);
const postId = params.get("id");

const postContainer = document.querySelector("#single-post");
const postStatus = document.querySelector("#post-status");
const ownerActions = document.querySelector("#owner-actions");
const editSection = document.querySelector("#edit-section");
const editForm = document.querySelector("#edit-post-form");

let currentPost;

/**
 * Loads an individual post and checks ownership.
 */
async function loadPost() {
    postStatus.textContent = "Loading post...";

    try {
        currentPost = await getPost(postId);

        const card = createPostCard(currentPost);

        // Remove the View post link on the details page.
        card.querySelector(".post-actions")?.remove();

        postContainer.replaceChildren(card);

        document.title = `${currentPost.title} | Bloom`;

        const user = getUser();

        const isOwner = currentPost.author?.name === user.name;

        ownerActions.hidden = !isOwner;
        editSection.hidden = true;

        postStatus.textContent = "";

    } catch (error) {
        postStatus.textContent = error.message;
    }
}

/* OPEN EDIT FORM */

document.querySelector("#edit-button").addEventListener("click", () => {
    document.querySelector("#edit-title").value = currentPost.title;
    document.querySelector("#edit-body").value = currentPost.body || "";
    document.querySelector("#edit-image").value = currentPost.media?.url || "";

    editSection.hidden = false;

    editSection.scrollIntoView({
        behavior: "smooth"
    });
});

/* CANCEL EDITING */

document.querySelector("#cancel-edit").addEventListener("click", () => {
    editSection.hidden = true;
});

/* SAVE CHANGES */

editForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const button = editForm.querySelector('button[type="submit"]');

    const title = document.querySelector("#edit-title").value.trim();
    const body = document.querySelector("#edit-body").value.trim();
    const imageUrl = document.querySelector("#edit-image").value.trim();

    if (!title) {
        postStatus.textContent = "Please enter a title.";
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
        button.textContent = "Saving...";

        await updatePost(postId, postData);

        await loadPost();

        postStatus.textContent = "Post updated successfully!";

    } catch (error) {
        postStatus.textContent = error.message;

    } finally {
        button.disabled = false;
        button.textContent = "Save changes";
    }
});

/* DELETE POST */

document.querySelector("#delete-button").addEventListener("click", async () => {
    const confirmed = window.confirm(
        "Are you sure you want to delete this post?"
    );

    if (!confirmed) {
        return;
    }

    const button = document.querySelector("#delete-button");

    try {
        button.disabled = true;

        await deletePost(postId);

        window.location.href = "./feed.html";

    } catch (error) {
        postStatus.textContent = error.message;
        button.disabled = false;
    }
});

/* INITIALISE PAGE */

if (requireAuth()) {
    document.querySelector("#logout-button")
        .addEventListener("click", logout);

    if (postId) {
        loadPost();
    } else {
        postStatus.textContent = "No post was selected.";
    }
}
