
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import {
    User, Building2, Bell, Palette, ShieldCheck,
    Save, Mail, Phone, MapPin, Lock,
    CheckCircle2, Sun, Moon, Monitor, Eye, EyeOff,
    Settings as SettingsIcon, Camera, Trash2
} from "lucide-react";
import authService from "../services/authService";
import profileService from "../services/profileService";

import {
    getCurrentUserId,
    getUserSettingsStorageKey,
} from "../utils/userSettings";

type SettingsTab =
    | "profile"
    | "company"
    | "notifications"
    | "appearance"
    | "security";

type SettingsData = {
    profile: {
        name: string;
        email: string;
        phone: string;
        position: string;
        location: string;
        profileImage: string;
    };
    company: {
        name: string;
        email: string;
        phone: string;
        address: string;
        website: string;
    };
    notifications: {
        projectUpdates: boolean;
        taskUpdates: boolean;
        materialRequests: boolean;
        expenseAlerts: boolean;
        siteIssues: boolean;
        dailyReports: boolean;
    };
    appearance: {
        theme: "light" | "dark" | "system";
        compactMode: boolean;
    };
};

const defaultSettings: SettingsData = {
    profile: {
        name: "Admin User",
        email: "admin@buildtrack.ai",
        phone: "",
        position: "Administrator",
        location: "",
        profileImage: "",
    },
    company: {
        name: "BuildTrack Construction",
        email: "",
        phone: "",
        address: "",
        website: "",
    },
    notifications: {
        projectUpdates: true,
        taskUpdates: true,
        materialRequests: true,
        expenseAlerts: true,
        siteIssues: true,
        dailyReports: false,
    },
    appearance: {
        theme: "light",
        compactMode: false,
    },
};

function loadSettings(storageKey: string | null): SettingsData {
    try {
        if (!storageKey) return defaultSettings;

        const saved = localStorage.getItem(storageKey);

        if (!saved) return defaultSettings;

        const parsed = JSON.parse(saved);

        return {
            profile: {
                ...defaultSettings.profile,
                ...parsed.profile,
            },
            company: {
                ...defaultSettings.company,
                ...parsed.company,
            },
            notifications: {
                ...defaultSettings.notifications,
                ...parsed.notifications,
            },
            appearance: {
                ...defaultSettings.appearance,
                ...parsed.appearance,
            },
        };
    } catch {
        return defaultSettings;
    }
}

const tabs: {
    id: SettingsTab;
    label: string;
    description: string;
    icon: typeof User;
}[] = [
        {
            id: "profile",
            label: "Profile",
            description: "Manage your personal information",
            icon: User,
        },
        {
            id: "company",
            label: "Company",
            description: "Your organization details",
            icon: Building2,
        },
        {
            id: "notifications",
            label: "Notifications",
            description: "Control your notification preferences",
            icon: Bell,
        },
        {
            id: "appearance",
            label: "Appearance",
            description: "Customize your workspace",
            icon: Palette,
        },
        {
            id: "security",
            label: "Security",
            description: "Manage account security",
            icon: ShieldCheck,
        },
    ];

export default function Settings() {
    const userId = getCurrentUserId();
    const storageKey = getUserSettingsStorageKey(userId);

    const [activeTab, setActiveTab] = useState<SettingsTab>("profile");

    const [settings, setSettings] = useState<SettingsData>(
        () => loadSettings(storageKey)
    );

    const [saved, setSaved] = useState(false);
    const [saving, setSaving] = useState(false);
    const [loadingProfile, setLoadingProfile] = useState(true);
    const [showPasswords, setShowPasswords] = useState({
        current: false,
        newPassword: false,
        confirm: false,
    });

    const [passwordData, setPasswordData] = useState({
        current: "",
        newPassword: "",
        confirm: "",
    });

    const [passwordChanging, setPasswordChanging] = useState(false);
    const [passwordSuccess, setPasswordSuccess] = useState("");
    const [passwordError, setPasswordError] = useState("");

    // Load profile from backend
    useEffect(() => {
        let cancelled = false;

        const loadProfile = async () => {
            try {
                setLoadingProfile(true);

                const profile = await profileService.getProfile();

                if (cancelled) return;

                setSettings(prev => ({
                    ...prev,
                    profile: {
                        ...prev.profile,
                        name: profile.fullName,
                        email: profile.email,
                        phone: profile.phoneNumber ?? "",
                        position: profile.position ?? "",
                        location: profile.location ?? "",
                        profileImage: profile.profileImageUrl ?? "",
                    },
                }));
            } catch (error) {
                console.error("Failed to load profile:", error);
            } finally {
                if (!cancelled) {
                    setLoadingProfile(false);
                }
            }
        };

        loadProfile();

        return () => {
            cancelled = true;
        };
    }, []);

    // Apply theme
    useEffect(() => {
        const theme = settings.appearance.theme;

        const mediaQuery = window.matchMedia(
            "(prefers-color-scheme: dark)"
        );

        const applyTheme = () => {
            const isDark =
                theme === "dark" ||
                (theme === "system" && mediaQuery.matches);

            document.documentElement.classList.toggle("dark", isDark);
        };

        applyTheme();

        if (theme === "system") {
            mediaQuery.addEventListener("change", applyTheme);

            return () => {
                mediaQuery.removeEventListener("change", applyTheme);
            };
        }
    }, [settings.appearance.theme]);

    // Save local preferences automatically
    useEffect(() => {
        if (!storageKey) return;

        try {
            localStorage.setItem(
                storageKey,
                JSON.stringify(settings)
            );

            window.dispatchEvent(
                new Event("buildtrack-profile-updated")
            );
        } catch (error) {
            console.error("Failed to save settings:", error);
        }
    }, [settings, storageKey]);

    const updateProfile = (
        field: keyof SettingsData["profile"],
        value: string
    ) => {
        setSettings(prev => ({
            ...prev,
            profile: {
                ...prev.profile,
                [field]: value,
            },
        }));

        setSaved(false);
    };

    const updateCompany = (
        field: keyof SettingsData["company"],
        value: string
    ) => {
        setSettings(prev => ({
            ...prev,
            company: {
                ...prev.company,
                [field]: value,
            },
        }));

        setSaved(false);
    };

    const updateNotification = (
        field: keyof SettingsData["notifications"],
        value: boolean
    ) => {
        setSettings(prev => ({
            ...prev,
            notifications: {
                ...prev.notifications,
                [field]: value,
            },
        }));

        setSaved(false);
    };

    // Profile image upload
    const handleProfileImage = (
        event: React.ChangeEvent<HTMLInputElement>
    ) => {
        const file = event.target.files?.[0];

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        if (!allowedTypes.includes(file.type)) {
            alert("Please select a JPG, PNG or WebP image.");
            event.target.value = "";
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            alert("Image size must be less than 2 MB.");
            event.target.value = "";
            return;
        }

        const reader = new FileReader();

        reader.onload = () => {
            if (typeof reader.result !== "string") return;

            setSettings(prev => ({
                ...prev,
                profile: {
                    ...prev.profile,
                    profileImage: reader.result as string,
                },
            }));

            setSaved(false);
        };

        reader.onerror = () => {
            alert("Failed to load the selected image.");
        };

        reader.readAsDataURL(file);
        event.target.value = "";
    };

    const removeProfileImage = () => {
        setSettings(prev => ({
            ...prev,
            profile: {
                ...prev.profile,
                profileImage: "",
            },
        }));

        setSaved(false);
    };

    // Save settings
    const saveSettings = async (event: FormEvent) => {
        event.preventDefault();

        if (saving) return;

        if (!storageKey) {
            alert("Unable to identify the current user. Please login again.");
            return;
        }

        if (!settings.profile.name.trim()) {
            alert("Full name is required.");
            return;
        }

        setSaving(true);
        setSaved(false);

        try {
            // Save profile information to SQL Server
            const updatedProfile = await profileService.updateProfile({
                fullName: settings.profile.name.trim(),
                phoneNumber: settings.profile.phone.trim() || null,
                position: settings.profile.position.trim() || null,
                location: settings.profile.location.trim() || null,
                profileImageUrl: settings.profile.profileImage || null,
            });

            // Update frontend with backend response
            const updatedSettings: SettingsData = {
                ...settings,
                profile: {
                    ...settings.profile,
                    name: updatedProfile.fullName,
                    email: updatedProfile.email,
                    phone: updatedProfile.phoneNumber ?? "",
                    position: updatedProfile.position ?? "",
                    location: updatedProfile.location ?? "",
                    profileImage: updatedProfile.profileImageUrl ?? "",
                },
            };

            setSettings(updatedSettings);

            // Save company, notification and appearance preferences locally
            localStorage.setItem(
                storageKey,
                JSON.stringify(updatedSettings)
            );

            window.dispatchEvent(
                new Event("buildtrack-profile-updated")
            );

            setSaved(true);
        } catch (error) {
            console.error("Profile update failed:", error);

            alert(
                "Failed to save profile. Please check your connection and try again."
            );
        } finally {
            setSaving(false);
        }
    };

    const handlePasswordUpdate = async (event: FormEvent) => {
        event.preventDefault();

        if (passwordChanging) return;

        setPasswordSuccess("");
        setPasswordError("");

        if (
            !passwordData.current ||
            !passwordData.newPassword ||
            !passwordData.confirm
        ) {
            setPasswordError("Please complete all password fields.");
            return;
        }

        if (passwordData.newPassword.length < 8) {
            setPasswordError("New password must be at least 8 characters.");
            return;
        }

        if (passwordData.newPassword !== passwordData.confirm) {
            setPasswordError("New password and confirmation do not match.");
            return;
        }

        if (passwordData.current === passwordData.newPassword) {
            setPasswordError(
                "New password must be different from your current password."
            );
            return;
        }

        setPasswordChanging(true);

        try {
            const response = await authService.changePassword({
                currentPassword: passwordData.current,
                newPassword: passwordData.newPassword,
                confirmNewPassword: passwordData.confirm,
            });

            setPasswordSuccess(
                response.message || "Password changed successfully."
            );

            setPasswordData({
                current: "",
                newPassword: "",
                confirm: "",
            });

            setShowPasswords({
                current: false,
                newPassword: false,
                confirm: false,
            });
        } catch (error: unknown) {
            console.error("Password change failed:", error);

            const apiError = error as {
                response?: {
                    data?: {
                        message?: string;
                    };
                };
            };

            setPasswordError(
                apiError.response?.data?.message ||
                "Password change failed. Please check your current password and try again."
            );
        } finally {
            setPasswordChanging(false);
        }
    };

    const initials = settings.profile.name
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map(word => word[0])
        .join("")
        .slice(0, 2)
        .toUpperCase() || "U";

    return (
        <div className="w-full min-w-0 space-y-6 pb-8">

            {/* Header */}
            <div>
                <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600">
                        <SettingsIcon size={23} />
                    </div>

                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                        Settings
                    </h1>
                </div>

                <p className="mt-2 text-sm text-slate-500">
                    Manage your account, company and application preferences.
                </p>
            </div>

            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">

                {/* Sidebar */}
                <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
                    <div className="mb-3 px-3 py-2">
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                            Preferences
                        </p>
                    </div>

                    <div className="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible">
                        {tabs.map(tab => {
                            const Icon = tab.icon;
                            const active = activeTab === tab.id;

                            return (
                                <button
                                    key={tab.id}
                                    type="button"
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`flex min-w-fit items-center gap-3 rounded-xl px-3 py-3 text-left transition lg:w-full ${active
                                            ? "bg-indigo-50 text-indigo-700"
                                            : "text-slate-600 hover:bg-slate-50"
                                        }`}
                                >
                                    <Icon size={19} />

                                    <div>
                                        <p className="text-sm font-semibold">
                                            {tab.label}
                                        </p>

                                        <p className="hidden text-xs text-slate-400 xl:block">
                                            {tab.description}
                                        </p>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Main Content */}
                <div className="min-w-0">

                    {/* Security */}
                    {activeTab === "security" && (
                        <Panel
                            title="Security"
                            description="Manage your account password and security preferences."
                        >
                            <div className="mb-6 flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4">
                                <ShieldCheck size={22} className="shrink-0 text-blue-600" />

                                <div>
                                    <p className="text-sm font-semibold text-blue-900">
                                        Account Security
                                    </p>

                                    <p className="mt-1 text-xs leading-relaxed text-blue-700">
                                        Your password is securely managed through
                                        ASP.NET Core Identity authentication.
                                    </p>
                                </div>
                            </div>

                            <form onSubmit={handlePasswordUpdate} className="space-y-5">

                                {/* Current Password */}
                                <Field label="Current Password" icon={Lock}>
                                    <div className="relative">
                                        <input
                                            type={showPasswords.current ? "text" : "password"}
                                            value={passwordData.current}
                                            onChange={e => {
                                                setPasswordData(prev => ({
                                                    ...prev,
                                                    current: e.target.value,
                                                }));
                                                setPasswordError("");
                                                setPasswordSuccess("");
                                            }}
                                            placeholder="Enter current password"
                                            autoComplete="current-password"
                                            className="field-input pr-11"
                                        />

                                        <button
                                            type="button"
                                            onClick={() => setShowPasswords(prev => ({
                                                ...prev,
                                                current: !prev.current,
                                            }))}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                            aria-label={
                                                showPasswords.current
                                                    ? "Hide current password"
                                                    : "Show current password"
                                            }
                                        >
                                            {showPasswords.current
                                                ? <EyeOff size={18} />
                                                : <Eye size={18} />
                                            }
                                        </button>
                                    </div>
                                </Field>

                                {/* New Password */}
                                <Field label="New Password" icon={Lock}>
                                    <div className="relative">
                                        <input
                                            type={showPasswords.newPassword ? "text" : "password"}
                                            value={passwordData.newPassword}
                                            onChange={e => {
                                                setPasswordData(prev => ({
                                                    ...prev,
                                                    newPassword: e.target.value,
                                                }));
                                                setPasswordError("");
                                                setPasswordSuccess("");
                                            }}
                                            placeholder="Minimum 8 characters"
                                            autoComplete="new-password"
                                            className="field-input pr-11"
                                        />

                                        <button
                                            type="button"
                                            onClick={() => setShowPasswords(prev => ({
                                                ...prev,
                                                newPassword: !prev.newPassword,
                                            }))}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                            aria-label={
                                                showPasswords.newPassword
                                                    ? "Hide new password"
                                                    : "Show new password"
                                            }
                                        >
                                            {showPasswords.newPassword
                                                ? <EyeOff size={18} />
                                                : <Eye size={18} />
                                            }
                                        </button>
                                    </div>

                                    <p className="text-xs text-slate-400">
                                        Password must contain at least 8 characters.
                                    </p>
                                </Field>

                                {/* Confirm Password */}
                                <Field label="Confirm New Password" icon={Lock}>
                                    <div className="relative">
                                        <input
                                            type={showPasswords.confirm ? "text" : "password"}
                                            value={passwordData.confirm}
                                            onChange={e => {
                                                setPasswordData(prev => ({
                                                    ...prev,
                                                    confirm: e.target.value,
                                                }));
                                                setPasswordError("");
                                                setPasswordSuccess("");
                                            }}
                                            placeholder="Confirm new password"
                                            autoComplete="new-password"
                                            className="field-input pr-11"
                                        />

                                        <button
                                            type="button"
                                            onClick={() => setShowPasswords(prev => ({
                                                ...prev,
                                                confirm: !prev.confirm,
                                            }))}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                            aria-label={
                                                showPasswords.confirm
                                                    ? "Hide confirmation password"
                                                    : "Show confirmation password"
                                            }
                                        >
                                            {showPasswords.confirm
                                                ? <EyeOff size={18} />
                                                : <Eye size={18} />
                                            }
                                        </button>
                                    </div>
                                </Field>

                                {/* Error Message */}
                                {passwordError && (
                                    <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                                        <ShieldCheck size={18} className="mt-0.5 shrink-0" />
                                        <p>{passwordError}</p>
                                    </div>
                                )}

                                {/* Success Message */}
                                {passwordSuccess && (
                                    <div className="flex items-start gap-2 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">
                                        <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
                                        <p>{passwordSuccess}</p>
                                    </div>
                                )}

                                {/* Submit */}
                                <button
                                    type="submit"
                                    disabled={passwordChanging}
                                    className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {passwordChanging ? (
                                        <>
                                            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                            Updating Password...
                                        </>
                                    ) : (
                                        <>
                                            <ShieldCheck size={17} />
                                            Update Password
                                        </>
                                    )}
                                </button>
                            </form>
                        </Panel>
                    )}
                    {/* Other Settings */}
                    {activeTab !== "security" && (
                        <form onSubmit={saveSettings} className="min-w-0 space-y-5">

                            {/* Profile */}
                            {activeTab === "profile" && (
                                <Panel
                                    title="Profile Information"
                                    description="Update your personal account information."
                                >
                                    <div className="mb-7 flex flex-col items-start gap-4 sm:flex-row sm:items-center">

                                        <div className="relative">
                                            <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl border-2 border-indigo-100 bg-indigo-100 text-2xl font-bold text-indigo-700">
                                                {settings.profile.profileImage ? (
                                                    <img
                                                        src={settings.profile.profileImage}
                                                        alt="Profile"
                                                        className="h-full w-full object-cover"
                                                    />
                                                ) : (
                                                    initials
                                                )}
                                            </div>

                                            <label
                                                htmlFor="profile-image"
                                                className="absolute -bottom-2 -right-2 flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border-2 border-white bg-indigo-600 text-white shadow-lg transition hover:bg-indigo-700"
                                                title="Upload profile photo"
                                            >
                                                <Camera size={17} />
                                            </label>

                                            <input
                                                id="profile-image"
                                                type="file"
                                                accept="image/jpeg,image/png,image/webp"
                                                className="hidden"
                                                onChange={handleProfileImage}
                                            />
                                        </div>

                                        <div>
                                            <h3 className="font-bold text-slate-900">
                                                {settings.profile.name || "Your Name"}
                                            </h3>

                                            <p className="mt-1 text-sm text-slate-500">
                                                {settings.profile.position}
                                            </p>

                                            <div className="mt-3 flex flex-wrap items-center gap-3">
                                                <label
                                                    htmlFor="profile-image"
                                                    className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
                                                >
                                                    <Camera size={14} />
                                                    Upload Photo
                                                </label>

                                                {settings.profile.profileImage && (
                                                    <button
                                                        type="button"
                                                        onClick={removeProfileImage}
                                                        className="inline-flex items-center gap-1 text-xs font-semibold text-red-500 hover:text-red-700"
                                                    >
                                                        <Trash2 size={14} />
                                                        Remove Photo
                                                    </button>
                                                )}
                                            </div>

                                            <p className="mt-2 text-xs text-slate-400">
                                                JPG, PNG or WebP. Maximum 2 MB.
                                            </p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                        <Field label="Full Name" icon={User}>
                                            <input
                                                value={settings.profile.name}
                                                onChange={e => updateProfile("name", e.target.value)}
                                                placeholder="Enter your full name"
                                                className="field-input"
                                            />
                                        </Field>

                                        <Field label="Email Address" icon={Mail}>
                                            <input
                                                type="email"
                                                value={settings.profile.email}
                                                readOnly
                                                className="field-input cursor-not-allowed bg-slate-50"
                                            />
                                        </Field>

                                        <Field label="Phone Number" icon={Phone}>
                                            <input
                                                value={settings.profile.phone}
                                                onChange={e => updateProfile("phone", e.target.value)}
                                                placeholder="+880 1XXXXXXXXX"
                                                className="field-input"
                                            />
                                        </Field>

                                        <Field label="Position" icon={Building2}>
                                            <input
                                                value={settings.profile.position}
                                                onChange={e => updateProfile("position", e.target.value)}
                                                placeholder="Your position"
                                                className="field-input"
                                            />
                                        </Field>

                                        <div className="sm:col-span-2">
                                            <Field label="Location" icon={MapPin}>
                                                <input
                                                    value={settings.profile.location}
                                                    onChange={e => updateProfile("location", e.target.value)}
                                                    placeholder="City, Country"
                                                    className="field-input"
                                                />
                                            </Field>
                                        </div>
                                    </div>

                                    {loadingProfile && (
                                        <p className="mt-4 text-xs text-indigo-600">
                                            Loading profile from server...
                                        </p>
                                    )}
                                </Panel>
                            )}

                            {/* Company */}
                            {activeTab === "company" && (
                                <Panel
                                    title="Company Information"
                                    description="Manage your construction company's information."
                                >
                                    <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                                        <Building2 size={30} />
                                    </div>

                                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                        <Field label="Company Name" icon={Building2}>
                                            <input
                                                value={settings.company.name}
                                                onChange={e => updateCompany("name", e.target.value)}
                                                placeholder="Company name"
                                                className="field-input"
                                            />
                                        </Field>

                                        <Field label="Company Email" icon={Mail}>
                                            <input
                                                type="email"
                                                value={settings.company.email}
                                                onChange={e => updateCompany("email", e.target.value)}
                                                placeholder="company@example.com"
                                                className="field-input"
                                            />
                                        </Field>

                                        <Field label="Phone Number" icon={Phone}>
                                            <input
                                                value={settings.company.phone}
                                                onChange={e => updateCompany("phone", e.target.value)}
                                                placeholder="+880 1XXXXXXXXX"
                                                className="field-input"
                                            />
                                        </Field>

                                        <Field label="Website" icon={Building2}>
                                            <input
                                                value={settings.company.website}
                                                onChange={e => updateCompany("website", e.target.value)}
                                                placeholder="https://example.com"
                                                className="field-input"
                                            />
                                        </Field>

                                        <div className="sm:col-span-2">
                                            <Field label="Company Address" icon={MapPin}>
                                                <textarea
                                                    rows={3}
                                                    value={settings.company.address}
                                                    onChange={e => updateCompany("address", e.target.value)}
                                                    placeholder="Enter company address"
                                                    className="field-input resize-none"
                                                />
                                            </Field>
                                        </div>
                                    </div>
                                </Panel>
                            )}

                            {/* Notifications */}
                            {activeTab === "notifications" && (
                                <Panel
                                    title="Notification Preferences"
                                    description="Choose which activities you want to receive notifications about."
                                >
                                    <div className="space-y-1">
                                        <NotificationRow
                                            title="Project Updates"
                                            description="Receive updates when project information changes."
                                            checked={settings.notifications.projectUpdates}
                                            onChange={value => updateNotification("projectUpdates", value)}
                                        />

                                        <NotificationRow
                                            title="Task Updates"
                                            description="Get notified about task assignments and status changes."
                                            checked={settings.notifications.taskUpdates}
                                            onChange={value => updateNotification("taskUpdates", value)}
                                        />

                                        <NotificationRow
                                            title="Material Requests"
                                            description="Receive notifications about material approval requests."
                                            checked={settings.notifications.materialRequests}
                                            onChange={value => updateNotification("materialRequests", value)}
                                        />

                                        <NotificationRow
                                            title="Expense Alerts"
                                            description="Get alerts about new and pending expenses."
                                            checked={settings.notifications.expenseAlerts}
                                            onChange={value => updateNotification("expenseAlerts", value)}
                                        />

                                        <NotificationRow
                                            title="Site Issues"
                                            description="Receive alerts when new site issues are reported."
                                            checked={settings.notifications.siteIssues}
                                            onChange={value => updateNotification("siteIssues", value)}
                                        />

                                        <NotificationRow
                                            title="Daily Progress Reports"
                                            description="Get updates when daily reports are submitted."
                                            checked={settings.notifications.dailyReports}
                                            onChange={value => updateNotification("dailyReports", value)}
                                        />
                                    </div>
                                </Panel>
                            )}

                            {/* Appearance */}
                            {activeTab === "appearance" && (
                                <Panel
                                    title="Appearance"
                                    description="Customize how BuildTrack AI looks on your device."
                                >
                                    <h3 className="mb-3 text-sm font-semibold text-slate-800">
                                        Theme Preference
                                    </h3>

                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                        {([
                                            { value: "light", label: "Light", icon: Sun },
                                            { value: "dark", label: "Dark", icon: Moon },
                                            { value: "system", label: "System", icon: Monitor },
                                        ] as const).map(option => {
                                            const Icon = option.icon;
                                            const active =
                                                settings.appearance.theme === option.value;

                                            return (
                                                <button
                                                    type="button"
                                                    key={option.value}
                                                    onClick={() => {
                                                        setSettings(prev => ({
                                                            ...prev,
                                                            appearance: {
                                                                ...prev.appearance,
                                                                theme: option.value,
                                                            },
                                                        }));

                                                        setSaved(false);
                                                    }}
                                                    className={`flex flex-col items-center gap-3 rounded-xl border p-5 transition ${active
                                                            ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                                                            : "border-slate-200 text-slate-600 hover:bg-slate-50"
                                                        }`}
                                                >
                                                    <Icon size={25} />

                                                    <span className="text-sm font-semibold">
                                                        {option.label}
                                                    </span>

                                                    {active && <CheckCircle2 size={16} />}
                                                </button>
                                            );
                                        })}
                                    </div>

                                    <div className="mt-7">
                                        <NotificationRow
                                            title="Compact Mode"
                                            description="Use a more compact layout with reduced spacing."
                                            checked={settings.appearance.compactMode}
                                            onChange={value => {
                                                setSettings(prev => ({
                                                    ...prev,
                                                    appearance: {
                                                        ...prev.appearance,
                                                        compactMode: value,
                                                    },
                                                }));

                                                setSaved(false);
                                            }}
                                        />
                                    </div>

                                    <p className="mt-4 rounded-xl bg-amber-50 p-3 text-xs leading-relaxed text-amber-800">
                                        Theme preference is applied immediately.
                                        Compact mode preference is saved for future layout implementation.
                                    </p>
                                </Panel>
                            )}

                            {/* Save */}
                            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                                <p className="text-xs text-slate-500">
                                    Profile information is saved to your account.
                                    Other preferences are stored in this browser.
                                </p>

                                <button
                                    type="submit"
                                    disabled={saving || loadingProfile}
                                    className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {saving ? (
                                        <Save size={17} />
                                    ) : saved ? (
                                        <CheckCircle2 size={17} />
                                    ) : (
                                        <Save size={17} />
                                    )}

                                    {saving
                                        ? "Saving..."
                                        : saved
                                            ? "Saved Successfully"
                                            : "Save Changes"}
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
}

function Panel({
    title,
    description,
    children,
}: {
    title: string;
    description: string;
    children: ReactNode;
}) {
    return (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-7 border-b border-slate-100 pb-5">
                <h2 className="text-lg font-bold text-slate-900">
                    {title}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                    {description}
                </p>
            </div>

            {children}
        </section>
    );
}

function Field({
    label,
    icon: Icon,
    children,
}: {
    label: string;
    icon: typeof User;
    children: ReactNode;
}) {
    return (
        <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                <Icon size={15} className="text-slate-400" />
                {label}
            </label>

            {children}
        </div>
    );
}

function NotificationRow({
    title,
    description,
    checked,
    onChange,
}: {
    title: string;
    description: string;
    checked: boolean;
    onChange: (value: boolean) => void;
}) {
    return (
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 py-4 last:border-0">
            <div>
                <p className="text-sm font-semibold text-slate-800">
                    {title}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                    {description}
                </p>
            </div>

            <button
                type="button"
                role="switch"
                aria-checked={checked}
                onClick={() => onChange(!checked)}
                className={`relative h-6 w-11 shrink-0 rounded-full transition ${checked ? "bg-indigo-600" : "bg-slate-300"
                    }`}
            >
                <span
                    className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition-all ${checked ? "left-6" : "left-1"
                        }`}
                />
            </button>
        </div>
    );
}
