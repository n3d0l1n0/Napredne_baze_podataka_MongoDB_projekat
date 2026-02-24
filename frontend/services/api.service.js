const BASE_URL = "http://localhost:5298/api";

export const ApiService = {
    getToken() {
        return localStorage.getItem('writer_token');
    },

    async login(credentials) {
        const res = await fetch(`${BASE_URL}/user/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(credentials)
        });
        if (!res.ok) throw new Error('Prijava neuspešna');
        const data = await res.json();
        localStorage.setItem('writer_token', data.token);
        return data;
    },

    //objave
    async getPosts() {
        const res = await fetch(`${BASE_URL}/posts`);
        if (!res.ok) {
            const text = await res.text(); 
            console.error("Server Error:", text);
            return [];
        }
        return res.json();
    },

    async createPost(postData) {
        const res = await fetch(`${BASE_URL}/posts`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.getToken()}`
            },
            body: JSON.stringify(postData)
        });
        return res.json();
    },

    async getLatestFeed() {
        const token = this.getToken();
        const res = await fetch(`${BASE_URL}/Posts/feed`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        if (!res.ok) throw new Error("Neuspešno učitavanje arhive.");
        return res.json();
    },

    async getPostsByTag(tag) {
        const res = await fetch(`${BASE_URL}/Posts/tag/${tag}`);
        if (!res.ok) {
            console.error("Greška pri pretrazi po tagu");
            return [];
        }
        return res.json();
    },

    async deletePost(postId) {
        const res = await fetch(`${BASE_URL}/posts/${postId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${this.getToken()}` }
        });
        if (!res.ok) throw new Error("Neuspešno brisanje priče.");
        return res.ok;
    },

    async updatePost(postId, postData) {
        const res = await fetch(`${BASE_URL}/posts/${postId}`, {
            method: 'PUT', 
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.getToken()}`
            },
            body: JSON.stringify(postData)
        });
        if (!res.ok) throw new Error("Neuspešna izmena priče.");
        return res.ok;
    },

    //profil
    async getProfile() {
        const res = await fetch(`${BASE_URL}/user/profile`, {
            headers: { 'Authorization': `Bearer ${this.getToken()}` }
        });
        if (!res.ok) throw new Error("Neuspešno učitavanje profila pisca.");
        return res.json();
    },

    async updateBio(newBio) {
        const res = await fetch(`${BASE_URL}/user/profile/bio`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.getToken()}`
            },
            body: JSON.stringify({ bio: newBio })
        });
        if (!res.ok) throw new Error("Neuspešno.");
        return res.ok;
    },

    async updateSettings(settingsData) {
        const res = await fetch(`${BASE_URL}/user/profile/settings`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.getToken()}`
            },
            body: JSON.stringify(settingsData)
        });
        if (!res.ok) throw new Error("Neuspešna izmena podataka.");
        return res.ok;
    },

    async getUserProfile(userId) {
        const res = await fetch(`${BASE_URL}/user/${userId}`, {
            headers: { 'Authorization': `Bearer ${this.getToken()}` } 
        });
        
        if (!res.ok) throw new Error("Neuspešno učitavanje profila pisca.");
        return res.json();
    },

    //komentari
    async addComment(postId, commentText) {
        const res = await fetch(`${BASE_URL}/posts/${postId}/comments`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.getToken()}`
            },
            body: JSON.stringify({ text: commentText })
        });
        if (!res.ok) throw new Error("Neuspešno slanje komentara.");
        return res.ok;
    },

    async updateComment(postId, commentId, newText) {
        const res = await fetch(`${BASE_URL}/posts/${postId}/comments/${commentId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.getToken()}`
            },
            body: JSON.stringify({ text: newText })
        });
        if (!res.ok) throw new Error("Neuspešna izmena komentara.");
        return res.ok;
    },

    async deleteComment(postId, commentId) {
        const res = await fetch(`${BASE_URL}/posts/${postId}/comments/${commentId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${this.getToken()}` }
        });
        if (!res.ok) throw new Error("Neuspešno brisanje komentara.");
        return res.ok;
    },
};