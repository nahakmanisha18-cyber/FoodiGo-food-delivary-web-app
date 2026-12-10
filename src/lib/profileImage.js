export const isGoogleProfileImage = (imageUrl = "") => {
    try {
        const hostname = new URL(imageUrl).hostname.toLowerCase();
        return (
            hostname === "googleusercontent.com" ||
            hostname.endsWith(".googleusercontent.com")
        );
    } catch {
        return false;
    }
};

export const getProfileImageSource = (user) => {
    if (user.profileImageSource === "google" || user.profileImageSource === "custom") {
        return user.profileImageSource;
    }

    if (!user.profileImage) return "";
    if (
        (user.googleId || user.authProvider === "google") &&
        isGoogleProfileImage(user.profileImage)
    ) {
        return "google";
    }

    return "custom";
};
