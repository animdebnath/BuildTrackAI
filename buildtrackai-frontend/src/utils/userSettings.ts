
const SETTINGS_PREFIX = "buildtrackai_settings";

export function getUserSettingsStorageKey(userId: string | undefined | null) {
    if (!userId) return null;

    return `${SETTINGS_PREFIX}_${userId}`;
}

export function getCurrentUserId(): string | null {
    try {
        const storedUser = localStorage.getItem("buildtrack_user");

        if (!storedUser) return null;

        const user = JSON.parse(storedUser);

        return user.userId || user.id || null;
    } catch {
        return null;
    }
}
