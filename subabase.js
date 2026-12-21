
// ==========================================
// AI WORLD - SUPABASE CONNECTION
// ==========================================

// 1. SUPABASE CONFIGURATION
const SUPABASE_URL = "https://tpwarucyewlgzonfpcbh.supabase.co";
const SUPABASE_KEY = "sb_publishable_HLuyaFpQ8ZoiOuTAedRe8Q_REW99vfS";

// 2. CONNECT TO SUPABASE
const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

// ==========================================
// 3. AVATAR SYSTEM
// ==========================================

const AVATAR_BUCKET = "avatars";

// Upload avatar
async function uploadAvatar(file, userId) {
    if (!file || !userId) {
        throw new Error("Missing avatar file or user ID.");
    }

    if (!file.type.startsWith("image/")) {
        throw new Error("Please select an image.");
    }

    if (file.size > 5 * 1024 * 1024) {
        throw new Error("Image must be smaller than 5 MB.");
    }

    const extension = file.name.split(".").pop().toLowerCase();
    const filePath = `${userId}/avatar.${extension}`;

    const { data, error } = await supabaseClient.storage
        .from(AVATAR_BUCKET)
        .upload(filePath, file, {
            upsert: true,
            contentType: file.type
        });

    if (error) throw error;

    return getAvatarUrl(data.path);
}

// Get public avatar URL
function getAvatarUrl(filePath) {
    const { data } = supabaseClient.storage
        .from(AVATAR_BUCKET)
        .getPublicUrl(filePath);

    return data.publicUrl;
}

// Delete avatar
async function deleteAvatar(filePath) {
    const { error } = await supabaseClient.storage
        .from(AVATAR_BUCKET)
        .remove([filePath]);

    if (error) throw error;

    return true;
}

// ==========================================
// 4. CONNECTION TEST
// ==========================================

async function testSupabaseConnection() {
    try {
        const { data, error } = await supabaseClient.storage
            .listBuckets();

        if (error) throw error;

        console.log("AI WORLD: Supabase connected!");
        console.log("Available buckets:", data);

        return true;

    } catch (error) {
        console.error("Supabase connection failed:", error.message);
        return false;
    }
}

// ==========================================
// 5. START
// ==========================================

window.AIWorld = {
    supabase: supabaseClient,
    uploadAvatar,
    getAvatarUrl,
    deleteAvatar,
    testSupabaseConnection
};

console.log("AI World Supabase script loaded!");
