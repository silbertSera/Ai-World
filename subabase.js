
/* =========================================
   AI WORLD - SUPABASE SYSTEM
   Fixed Version
========================================= */

// =========================================
// 1. CONFIGURATION
// =========================================

const SUPABASE_URL =
    "https://tpwarucyewlgzonfpcbh.supabase.co";

const SUPABASE_KEY =
    "sb_publishable_HLuyaFpQ8ZoiOuTAedRe8Q_REW99vfS";

const AVATAR_BUCKET = "avatars";

// =========================================
// 2. CHECK SUPABASE LIBRARY
// =========================================

if (!window.supabase) {
    console.error("Supabase CDN failed to load.");

    throw new Error(
        "Supabase library missing. Check your internet connection and CDN script."
    );
}

if (typeof window.supabase.createClient !== "function") {
    throw new Error("Supabase createClient function is unavailable.");
}

// =========================================
// 3. CREATE CLIENT
// =========================================

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

// =========================================
// 4. AUTHENTICATION
// =========================================

async function signup(email, password) {
    return await supabaseClient.auth.signUp({
        email: email.trim(),
        password: password
    });
}

async function login(email, password) {
    return await supabaseClient.auth.signInWithPassword({
        email: email.trim(),
        password: password
    });
}

async function logout() {
    return await supabaseClient.auth.signOut();
}

async function getCurrentUser() {
    return await supabaseClient.auth.getUser();
}

// =========================================
// 5. AVATAR UPLOAD
// =========================================

async function uploadAvatar(file, userId) {

    if (!file || !userId) {
        throw new Error("Missing avatar file or user ID.");
    }

    const allowedTypes = [
        "image/png",
        "image/jpeg",
        "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {
        throw new Error("Only PNG, JPG and WEBP are supported.");
    }

    if (file.size > 5 * 1024 * 1024) {
        throw new Error("Maximum image size is 5 MB.");
    }

    const extension = {
        "image/png": "png",
        "image/jpeg": "jpg",
        "image/webp": "webp"
    }[file.type];

    const filePath = `${userId}/avatar.${extension}`;

    const { data, error } = await supabaseClient.storage
        .from(AVATAR_BUCKET)
        .upload(filePath, file, {
            upsert: true,
            contentType: file.type
        });

    if (error) {
        throw error;
    }

    return {
        path: data.path,
        url: getAvatarUrl(data.path)
    };
}

// =========================================
// 6. GET AVATAR URL
// =========================================

function getAvatarUrl(filePath) {

    const { data } = supabaseClient.storage
        .from(AVATAR_BUCKET)
        .getPublicUrl(filePath);

    return data.publicUrl;
}

// =========================================
// 7. CONNECTION TEST
// =========================================

async function testConnection() {

    const { data, error } = await supabaseClient.storage
        .listBuckets();

    if (error) {
        throw error;
    }

    return data;
}

// =========================================
// 8. GLOBAL OBJECT
// =========================================

window.AIWorld = {
    supabase: supabaseClient,

    signup,
    login,
    logout,
    getCurrentUser,

    uploadAvatar,
    getAvatarUrl,

    testConnection
};

// =========================================
// 9. SUCCESS
// =========================================

console.log("AI WORLD SUPABASE LOADED!");
console.log("Supabase URL:", SUPABASE_URL);
console.log("AIWorld object:", window.AIWorld);
