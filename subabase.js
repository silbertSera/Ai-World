
/* =====================================
   AI WORLD - SUPABASE SYSTEM
===================================== */

// SUPABASE CONFIGURATION
const SUPABASE_URL = "https://tpwarucyewlgzonfpcbh.supabase.co";
const SUPABASE_KEY = "sb_publishable_HLuyaFpQ8ZoiOuTAedRe8Q_REW99vfS";

// CREATE CONNECTION
if (!window.supabase) {
    throw new Error("Supabase library failed to load!");
}

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

const AVATAR_BUCKET = "avatars";

// =====================================
// AUTHENTICATION
// =====================================

async function signup(email, password) {
    return await supabaseClient.auth.signUp({
        email,
        password
    });
}

async function login(email, password) {
    return await supabaseClient.auth.signInWithPassword({
        email,
        password
    });
}

async function logout() {
    return await supabaseClient.auth.signOut();
}

async function getCurrentUser() {
    return await supabaseClient.auth.getUser();
}

// =====================================
// AVATAR UPLOAD
// =====================================

async function uploadAvatar(file, userId) {

    if (!file || !userId) {
        throw new Error("Missing avatar or user.");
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
        throw new Error("Maximum avatar size is 5 MB.");
    }

    // Use a fixed PNG path so the avatar URL is predictable.
    const extension = file.type === "image/png"
        ? "png"
        : file.type === "image/webp"
        ? "webp"
        : "jpg";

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

// =====================================
// GET AVATAR
// =====================================

function getAvatarUrl(filePath) {

    const { data } = supabaseClient.storage
        .from(AVATAR_BUCKET)
        .getPublicUrl(filePath);

    return data.publicUrl;
}

// =====================================
// CONNECTION TEST
// =====================================

async function testConnection() {

    const { data, error } = await supabaseClient.storage
        .listBuckets();

    if (error) {
        throw error;
    }

    return data;
}

// =====================================
// GLOBAL AI WORLD OBJECT
// =====================================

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

console.log("AI WORLD SUPABASE LOADED!");
