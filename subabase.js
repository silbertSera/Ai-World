/* AI WORLD - SUPABASE SYSTEM */
(function () {
    const SUPABASE_URL = "https://tpwarucyewlgzonfpcbh.supabase.co";
    const SUPABASE_KEY = "sb_publishable_HLuyaFpQ8ZoiOuTAedRe8Q_REW99vfS";
    const AVATAR_BUCKET = "avatars";

    if (!window.supabase || typeof window.supabase.createClient !== "function") {
        console.error("Supabase CDN failed to load.");
        return;
    }

    const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

    // Where Google and confirmation emails send the user back
    function pageUrl() {
        return window.location.origin + window.location.pathname;
    }

    // ---------- Authentication ----------
    function signUp(email, password) {
        return client.auth.signUp({
            email: email.trim(),
            password,
            options: { emailRedirectTo: pageUrl() }
        });
    }

    function login(email, password) {
        return client.auth.signInWithPassword({ email: email.trim(), password });
    }

    function loginWithGoogle() {
        return client.auth.signInWithOAuth({
            provider: "google",
            options: { redirectTo: pageUrl() }
        });
    }

    function logout() {
        return client.auth.signOut();
    }

    function getCurrentUser() {
        return client.auth.getUser();
    }

    // ---------- Avatar ----------
    function getAvatarUrl(path) {
        return client.storage.from(AVATAR_BUCKET).getPublicUrl(path).data.publicUrl;
    }

    // Always returns { path, url, error }
    async function uploadAvatar(file) {
        try {
            if (!file) throw new Error("Choose an image first.");

            const extensions = {
                "image/png": "png",
                "image/jpeg": "jpg",
                "image/webp": "webp"
            };
            const extension = extensions[file.type];

            if (!extension) throw new Error("Only PNG, JPG and WEBP are supported.");
            if (file.size > 5 * 1024 * 1024) throw new Error("Maximum image size is 5 MB.");

            const { data: userData } = await client.auth.getUser();
            if (!userData.user) throw new Error("Please log in first.");

            const filePath = `${userData.user.id}/avatar.${extension}`;

            const { data, error } = await client.storage
                .from(AVATAR_BUCKET)
                .upload(filePath, file, { upsert: true, contentType: file.type });

            if (error) throw error;

            // ?t= stops the browser from showing the old cached picture
            const url = `${getAvatarUrl(data.path)}?t=${Date.now()}`;

            // Remember the picture so it still shows after the next login
            const saved = await client.auth.updateUser({ data: { custom_avatar: url } });
            if (saved.error) throw saved.error;

            return { path: data.path, url, error: null };
        } catch (error) {
            return { path: null, url: null, error };
        }
    }

    // ---------- Connection test ----------
    async function testConnection() {
        try {
            const response = await fetch(`${SUPABASE_URL}/auth/v1/settings`, {
                headers: { apikey: SUPABASE_KEY }
            });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            return { error: null };
        } catch (error) {
            return { error };
        }
    }

    window.AIWorld = {
        supabase: client,
        signUp,
        login,
        loginWithGoogle,
        logout,
        getCurrentUser,
        uploadAvatar,
        getAvatarUrl,
        testConnection
    };

    console.log("AI WORLD SUPABASE LOADED!");
})();
