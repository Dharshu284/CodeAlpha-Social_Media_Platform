const API_URL = 'http://localhost:5000/api';

document.addEventListener('DOMContentLoaded', () => {
    updateNav();
    const path = window.location.pathname;

    if (path.includes('index.html') || path === '/' || path.endsWith('/')) {
        if (!localStorage.getItem('token')) {
            window.location.href = 'login.html';
            return;
        }
        loadFeed();
        setupPostCreation();
        setupFeedToggle();
        setActiveNav('Home');
    } else if (path.includes('login.html')) {
        setupLogin();
        setActiveNav('Login');
    } else if (path.includes('register.html')) {
        setupRegister();
        setActiveNav('Register');
    } else if (path.includes('profile.html')) {
        if (!localStorage.getItem('token')) {
            window.location.href = 'login.html';
            return;
        }
        loadProfile();
        setupProfileEditing();
        setActiveNav('Profile');
    }

    setupSearch();

    const logoutBtn = document.getElementById('nav-logout');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = 'login.html';
        });
    }
});

function updateNav() {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user'));

    const loginLink = document.getElementById('nav-login');
    const registerLink = document.getElementById('nav-register');
    const profileLink = document.getElementById('nav-profile');
    const logoutLink = document.getElementById('nav-logout');
    const postArea = document.getElementById('post-creation-area');

    if (token) {
        if (loginLink) loginLink.classList.add('hidden');
        if (registerLink) registerLink.classList.add('hidden');
        if (profileLink) profileLink.classList.remove('hidden');
        if (logoutLink) logoutLink.classList.remove('hidden');
        if (postArea) postArea.classList.remove('hidden');
    } else {
        if (loginLink) loginLink.classList.remove('hidden');
        if (registerLink) registerLink.classList.remove('hidden');
        if (profileLink) profileLink.classList.add('hidden');
        if (logoutLink) logoutLink.classList.add('hidden');
        if (postArea) postArea.classList.add('hidden');
    }
}

async function loadFeed(filter = 'global') {
    const feed = document.getElementById('posts-feed');
    if (!feed) return;

    // Show spinner
    feed.innerHTML = '<div class="spinner"></div>';

    try {
        let url;
        if (filter === 'following') url = `${API_URL}/posts/feed`;
        else if (filter === 'saved') url = `${API_URL}/posts/saved`;
        else url = `${API_URL}/posts`;

        const token = localStorage.getItem('token');
        const res = await fetch(url, {
            headers: token ? { 'Authorization': `Bearer ${token}` } : {}
        });
        const posts = await res.json();

        if (posts.length === 0) {
            feed.innerHTML = `<p style="text-align: center; margin-top: 2rem;">${filter === 'following' ? "Follow people to see their posts!" : "No posts yet."}</p>`;
            return;
        }

        feed.innerHTML = posts.map(post => renderPost(post)).join('');
        setupPostActions();
    } catch (err) {
        feed.innerHTML = '<p style="text-align: center; color: var(--danger);">Failed to load feed. Is the server running?</p>';
    }
}

function setupFeedToggle() {
    const container = document.getElementById('feed-toggle-container');
    const globalBtn = document.getElementById('toggle-global');
    const followingBtn = document.getElementById('toggle-following');
    const savedBtn = document.getElementById('toggle-saved');
    const token = localStorage.getItem('token');

    if (token && container) {
        container.classList.remove('hidden');
        globalBtn.addEventListener('click', () => {
            [globalBtn, followingBtn, savedBtn].forEach(b => b?.classList.remove('active'));
            globalBtn.classList.add('active');
            loadFeed('global');
        });
        followingBtn.addEventListener('click', () => {
            [globalBtn, followingBtn, savedBtn].forEach(b => b?.classList.remove('active'));
            followingBtn.classList.add('active');
            loadFeed('following');
        });
        if (savedBtn) {
            savedBtn.addEventListener('click', () => {
                [globalBtn, followingBtn, savedBtn].forEach(b => b?.classList.remove('active'));
                savedBtn.classList.add('active');
                loadFeed('saved');
            });
        }
    }
}

function renderPost(post) {
    const currentUser = JSON.parse(localStorage.getItem('user'));
    const isLiked = currentUser && post.likes.includes(currentUser.id);
    const isOwner = currentUser && (post.user._id === currentUser.id || post.user === currentUser.id);

    return `
        <div class="post-card" data-id="${post._id}">
            <div class="post-header">
                <img src="${post.user.profile_pic || 'https://via.placeholder.com/40'}" class="avatar">
                <span class="username" onclick="location.href='profile.html?id=${post.user._id || post.user}'">${post.user.username || 'User'}</span>
                ${isOwner ? `
                    <div class="post-menu">
                        <button class="menu-btn edit-post-btn">Edit</button>
                        <button class="menu-btn delete-btn">Delete</button>
                    </div>
                ` : ''}
            </div>
            <div class="post-content">${post.content}</div>
            ${post.image ? `
                <div class="post-image-container" style="margin-top: 0.75rem;">
                    <img src="${post.image}" class="post-image" style="width: 100%; border-radius: 8px; max-height: 400px; object-fit: cover;">
                </div>
            ` : ''}
            <div class="post-actions">
                <button class="action-btn like-btn ${isLiked ? 'liked' : ''}">
                    <span>${isLiked ? '❤️' : '🤍'}</span> <span>${post.likes_count}</span>
                </button>
                <button class="action-btn save-btn ${currentUser && currentUser.savedPosts?.includes(post._id) ? 'saved' : ''}">
                    🔖 Save
                </button>
                <div class="comment-section" style="width: 100%; margin-top: 1rem;">
                    <div class="comments-list">
                        ${post.comments.map(c => `<p style="font-size: 0.875rem;"><strong>${c.user?.username || 'User'}:</strong> ${c.text}</p>`).join('')}
                    </div>
                    <div style="display: flex; gap: 0.5rem; margin-top: 0.5rem;">
                        <input type="text" class="comment-input" placeholder="Add a comment..." style="flex: 1; padding: 0.4rem; border: 1px solid var(--border); border-radius: 4px;">
                        <button class="comment-btn" style="padding: 0.4rem 0.8rem; font-size: 0.8rem;">Send</button>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function setupPostActions() {
    document.querySelectorAll('.like-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
            const postCard = btn.closest('.post-card');
            const postId = postCard.dataset.id;
            const token = localStorage.getItem('token');
            if (!token) return showToast('Please login to like');

            try {
                const res = await fetch(`${API_URL}/posts/${postId}/like`, {
                    method: 'POST',
                    headers: { 'Authorization': `Bearer ${token}` }
                });

                if (res.status === 401) {
                    showToast('Session expired. Please login again.');
                    localStorage.clear();
                    setTimeout(() => window.location.href = 'login.html', 1500);
                    return;
                }

                if (res.ok) {
                    const updatedPost = await res.json();
                    const currentUser = JSON.parse(localStorage.getItem('user'));
                    const isLiked = currentUser && updatedPost.likes.includes(currentUser.id);

                    // Inline update to prevent scroll jump
                    btn.classList.toggle('liked', isLiked);
                    btn.innerHTML = `<span>${isLiked ? '❤️' : '🤍'}</span> <span>${updatedPost.likes_count}</span>`;

                    showToast(isLiked ? 'Liked post' : 'Unliked post');
                } else {
                    const data = await res.json();
                    showToast(data.error || 'Failed to like');
                }
            } catch (err) {
                showToast('Network error');
            }
        });
    });

    document.querySelectorAll('.comment-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
            const postCard = btn.closest('.post-card');
            const postId = postCard.dataset.id;
            const input = postCard.querySelector('.comment-input');
            const text = input.value;
            const token = localStorage.getItem('token');
            if (!token || !text) return showToast('Please enter a comment');

            try {
                const res = await fetch(`${API_URL}/posts/${postId}/comment`, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ text })
                });

                if (res.status === 401) {
                    showToast('Session expired. Please login again.');
                    localStorage.clear();
                    setTimeout(() => window.location.href = 'login.html', 1500);
                    return;
                }

                if (res.ok) {
                    const post = await res.json();
                    const commentsList = postCard.querySelector('.comments-list');

                    // Inline update of comments
                    commentsList.innerHTML = post.comments.map(c => `
                        <p style="font-size: 0.875rem;"><strong>${c.user?.username || 'User'}:</strong> ${c.text}</p>
                    `).join('');

                    input.value = '';
                    showToast('Comment added');
                }
            } catch (err) {
                showToast('Network error');
            }
        });
    });

    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
            if (!confirm('Are you sure you want to delete this post?')) return;
            const postId = btn.closest('.post-card').dataset.id;
            const token = localStorage.getItem('token');

            try {
                const res = await fetch(`${API_URL}/posts/${postId}`, {
                    method: 'DELETE',
                    headers: { 'Authorization': `Bearer ${token}` }
                });

                if (res.ok) {
                    showToast('Post deleted');
                    refreshCurrentFeed();
                }
            } catch (err) {
                showToast('Network error');
            }
        });
    });

    document.querySelectorAll('.edit-post-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
            const postCard = btn.closest('.post-card');
            const contentDiv = postCard.querySelector('.post-content');
            const oldContent = contentDiv.innerText;
            const newContent = prompt('Edit your post:', oldContent);

            if (newContent && newContent !== oldContent) {
                const postId = postCard.dataset.id;
                const token = localStorage.getItem('token');

                try {
                    const res = await fetch(`${API_URL}/posts/${postId}`, {
                        method: 'PUT',
                        headers: {
                            'Authorization': `Bearer ${token}`,
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({ content: newContent })
                    });

                    if (res.ok) {
                        showToast('Post updated');
                        refreshCurrentFeed();
                    }
                } catch (err) {
                    showToast('Network error');
                }
            }
        });
    });

    document.querySelectorAll('.save-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
            const postId = btn.closest('.post-card').dataset.id;
            const token = localStorage.getItem('token');
            if (!token) return showToast('Please login to save');

            try {
                const res = await fetch(`${API_URL}/posts/${postId}/save`, {
                    method: 'POST',
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (res.status === 401) {
                    showToast('Session expired. Please login again.');
                    localStorage.clear();
                    setTimeout(() => window.location.href = 'login.html', 1500);
                    return;
                }
                const data = await res.json();
                if (res.ok) {
                    const user = JSON.parse(localStorage.getItem('user')) || {};
                    user.savedPosts = data.savedPosts;
                    localStorage.setItem('user', JSON.stringify(user));

                    const isSaved = user.savedPosts.includes(postId);
                    btn.classList.toggle('saved', isSaved);
                    showToast(data.message);

                    // Only refresh if we are in the saved feed and just unsaved something
                    const savedBtn = document.getElementById('toggle-saved');
                    if (savedBtn && savedBtn.classList.contains('active') && !isSaved) {
                        refreshCurrentFeed();
                    }
                } else {
                    showToast(data.error || 'Failed to save');
                }
            } catch (err) {
                showToast('Network error');
            }
        });
    });
}

function refreshCurrentFeed() {
    const followingBtn = document.getElementById('toggle-following');
    const savedBtn = document.getElementById('toggle-saved');

    if (followingBtn && followingBtn.classList.contains('active')) {
        loadFeed('following');
    } else if (savedBtn && savedBtn.classList.contains('active')) {
        loadFeed('saved');
    } else {
        loadFeed('global');
    }
}

function showToast(message) {
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerText = message;
    document.body.appendChild(toast);

    setTimeout(() => toast.remove(), 3000);
}

function setupPostCreation() {
    const btn = document.getElementById('submit-post');
    if (!btn) return;
    btn.addEventListener('click', async () => {
        const content = document.getElementById('post-content').value;
        const token = localStorage.getItem('token');
        if (!content) return;

        const res = await fetch(`${API_URL}/posts`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ content })
        });
        if (res.ok) {
            document.getElementById('post-content').value = '';
            loadFeed();
        }
    });
}

async function setupLogin() {
    const form = document.getElementById('login-form');
    if (!form) return;
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        try {
            const res = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const data = await res.json();
            if (res.ok) {
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));
                window.location.href = 'index.html';
            } else {
                alert(data.error || 'Login failed');
            }
        } catch (err) {
            alert('Server error connecting to: ' + API_URL);
        }
    });
}

async function setupRegister() {
    const form = document.getElementById('register-form');
    if (!form) return;
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('username').value;
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        try {
            const res = await fetch(`${API_URL}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, email, password })
            });
            const data = await res.json();
            if (res.ok) {
                alert('Registration successful! Please login.');
                window.location.href = 'login.html';
            } else {
                alert(data.error || 'Registration failed');
            }
        } catch (err) {
            alert('Server error');
        }
    });
}

async function loadProfile() {
    const urlParams = new URLSearchParams(window.location.search);
    let userId = urlParams.get('id');
    const currentUser = JSON.parse(localStorage.getItem('user'));

    if (!userId && currentUser) userId = currentUser.id;
    if (!userId) return window.location.href = 'login.html';

    try {
        const res = await fetch(`${API_URL}/users/${userId}`);
        const user = await res.json();

        document.getElementById('profile-username').innerText = user.username;
        document.getElementById('profile-pic').src = user.profile_pic || 'https://via.placeholder.com/150';
        document.getElementById('profile-bio').innerText = user.bio || 'No bio yet.';
        document.getElementById('follower-count').innerText = user.followers.length;
        document.getElementById('following-count').innerText = user.following.length;

        const followBtn = document.getElementById('follow-btn');
        if (currentUser && currentUser.id === userId) {
            followBtn.classList.add('hidden');
        } else {
            const isFollowing = currentUser && user.followers.includes(currentUser.id);
            followBtn.innerText = isFollowing ? 'Unfollow' : 'Follow';
            followBtn.onclick = async () => {
                const token = localStorage.getItem('token');
                if (!token) return alert('Login to follow');
                await fetch(`${API_URL}/users/${userId}/follow`, {
                    method: 'POST',
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                loadProfile();
            };
        }
    } catch (err) {
        console.error('Error loading profile:', err);
    }
}

function setupProfileEditing() {
    const editBtn = document.getElementById('edit-profile-btn');
    const form = document.getElementById('edit-profile-form');
    const saveBtn = document.getElementById('save-profile');
    const cancelBtn = document.getElementById('cancel-edit');
    const currentUser = JSON.parse(localStorage.getItem('user'));

    // Only show edit button if it's the current user's profile
    const urlParams = new URLSearchParams(window.location.search);
    const profileId = urlParams.get('id');

    if (currentUser && (!profileId || profileId === currentUser.id)) {
        if (editBtn) {
            editBtn.classList.remove('hidden');
            editBtn.onclick = () => {
                form.classList.remove('hidden');
                editBtn.classList.add('hidden');
                document.getElementById('edit-bio').value = document.getElementById('profile-bio').innerText;
                document.getElementById('edit-pic').value = document.getElementById('profile-pic').src;
            };
        }
    }

    if (cancelBtn) {
        cancelBtn.onclick = () => {
            form.classList.add('hidden');
            editBtn.classList.remove('hidden');
        };
    }

    if (saveBtn) {
        saveBtn.onclick = async () => {
            const bio = document.getElementById('edit-bio').value;
            const profile_pic = document.getElementById('edit-pic').value;
            const token = localStorage.getItem('token');

            const res = await fetch(`${API_URL}/users/profile`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ bio, profile_pic })
            });

            if (res.ok) {
                const updatedUser = await res.json();
                localStorage.setItem('user', JSON.stringify({
                    ...currentUser,
                    profile_pic: updatedUser.profile_pic
                }));
                location.reload();
            } else {
                alert('Failed to update profile');
            }
        };
    }
}

function setupSearch() {
    const input = document.getElementById('search-input');
    const results = document.getElementById('search-results');
    if (!input || !results) return;

    input.addEventListener('input', async (e) => {
        const query = e.target.value.trim();
        if (query.length < 2) {
            results.classList.add('hidden');
            return;
        }

        const res = await fetch(`${API_URL}/users/search?query=${query}`);
        const users = await res.json();

        if (users.length > 0) {
            results.innerHTML = users.map(user => `
                <div class="search-item" onclick="location.href='profile.html?id=${user._id}'">
                    <img src="${user.profile_pic || 'https://via.placeholder.com/40'}" class="avatar">
                    <div style="display: flex; flex-direction: column;">
                        <span style="font-weight: 600;">${user.username}</span>
                        <span style="font-size: 0.75rem; color: var(--text-muted);">${user.bio || ''}</span>
                    </div>
                </div>
            `).join('');
            results.classList.remove('hidden');
        } else {
            results.innerHTML = '<p style="padding: 1rem; font-size: 0.8rem; color: var(--text-muted);">No users found.</p>';
            results.classList.remove('hidden');
        }
    });

    // Close results when clicking outside
    document.addEventListener('click', (e) => {
        if (!input.contains(e.target) && !results.contains(e.target)) {
            results.classList.add('hidden');
        }
    });
}

function setActiveNav(text) {
    document.querySelectorAll('.nav-links a').forEach(link => {
        if (link.innerText === text) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}
