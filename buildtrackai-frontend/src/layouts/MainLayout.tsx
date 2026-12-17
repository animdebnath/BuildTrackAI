
import { useEffect, useState } from "react";
import {
    Activity,
    Bell,
    Building2,
    ChevronDown,
    ClipboardList,
    FileBarChart2,
    HardHat,
    LayoutDashboard,
    LogOut,
    Menu,
    Package,
    PanelLeftClose,
    PanelLeftOpen,
    Settings,
    Users,
    Wallet,
    X,
} from "lucide-react";


import {
    NavLink,
    Outlet,
    useLocation,
    useNavigate,
} from "react-router-dom";

import authService from "../services/authService";

import {
    getCurrentUserId,
    getUserSettingsStorageKey,
} from "../utils/userSettings";

const navigationGroups = [
    {
        title: "MAIN",
        items: [
            { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
            { label: "Projects", path: "/projects", icon: Building2 },
            { label: "Tasks", path: "/tasks", icon: ClipboardList },
            { label: "Sites", path: "/sites", icon: HardHat },
        ],
    },
    {
        title: "OPERATIONS",
        items: [
            {
                label: "Materials",
                path: "/materials",
                icon: Building2,
            },
            {
                label: "Inventory",
                path: "/inventory",
                icon: Package,
            },
            {
                label: "Material Requests",
                path: "/material-requests",
                icon: ClipboardList,
            },
            {
                label: "Daily Progress",
                path: "/daily-progress",
                icon: Activity,
            },
            {
                label: "Site Issues",
                path: "/site-issues",
                icon: FileBarChart2,
            },
        ],
    },
    {
        title: "MANAGEMENT",
        items: [
            { label: "Team Members", path: "/team", icon: Users },
            { label: "Expenses", path: "/expenses", icon: Wallet },
            { label: "Analytics", path: "/analytics", icon: FileBarChart2 },
        ],
    },
];

function MainLayout() {
    const storedUser = localStorage.getItem("buildtrack_user");

    let currentUser: any = null;

    try {
        currentUser = storedUser ? JSON.parse(storedUser) : null;
    } catch {
        currentUser = null;
    }

    const userId = getCurrentUserId();
    const storageKey = getUserSettingsStorageKey(userId);

    const [collapsed, setCollapsed] = useState(false);
    const [profileMenuOpen, setProfileMenuOpen] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [profileSettings, setProfileSettings] = useState<any>(() => {
        try {
            if (!storageKey) return {};
            const saved = localStorage.getItem(storageKey);
            return saved ? JSON.parse(saved).profile ?? {} : {};
        } catch {
            return {};
        }
    });

    const navigate = useNavigate();
    const location = useLocation();

    const roles: string[] = currentUser?.roles || [];

    const fullName = profileSettings.name || currentUser?.fullName || "User";
    const email = profileSettings.email || currentUser?.email || "";
    const profileImage = profileSettings.profileImage || "";
    const profilePosition = profileSettings.position || "";

    const userInitials = fullName
        .split(" ")
        .filter(Boolean)
        .map((part: string) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

    const userRole = roles.join(", ") || "User";

    const currentPage =
        [
            ...navigationGroups.flatMap(group => group.items),
            { label: "Settings", path: "/settings", icon: Settings },
        ].find(item => item.path === location.pathname)?.label
        ?? "BuildTrack AI";

    useEffect(() => {
        if (!mobileOpen) return;

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") setMobileOpen(false);
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [mobileOpen]);

    useEffect(() => {
        const updateProfile = () => {
            try {
                if (!storageKey) {
                    setProfileSettings({});
                    return;
                }

                const saved = localStorage.getItem(storageKey);
                const parsed = saved ? JSON.parse(saved) : {};
                setProfileSettings(parsed.profile ?? {});
            } catch {
                setProfileSettings({});
            }
        };

        updateProfile();

        window.addEventListener("buildtrack-profile-updated", updateProfile);

        return () => {
            window.removeEventListener("buildtrack-profile-updated", updateProfile);
        };
    }, [storageKey]);

    useEffect(() => {
        document.body.style.overflow = mobileOpen ? "hidden" : "";

        return () => {
            document.body.style.overflow = "";
        };
    }, [mobileOpen]);

    useEffect(() => {
        const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

        const applyTheme = () => {
            try {
                const saved = storageKey ? localStorage.getItem(storageKey) : null;
                const parsed = saved ? JSON.parse(saved) : {};
                const theme = parsed.appearance?.theme ?? "light";

                const isDark =
                    theme === "dark" ||
                    (theme === "system" && mediaQuery.matches);

                document.documentElement.classList.toggle("dark", isDark);
            } catch (error) {
                console.error("Theme application failed:", error);
            }
        };

        applyTheme();

        window.addEventListener("buildtrack-profile-updated", applyTheme);
        mediaQuery.addEventListener("change", applyTheme);

        return () => {
            window.removeEventListener("buildtrack-profile-updated", applyTheme);
            mediaQuery.removeEventListener("change", applyTheme);
        };
    }, [storageKey]);

    useEffect(() => {
        const media = window.matchMedia("(min-width: 1024px)");

        const handleResize = (event: MediaQueryListEvent) => {
            if (event.matches) setMobileOpen(false);
        };

        media.addEventListener("change", handleResize);

        return () => media.removeEventListener("change", handleResize);
    }, []);

    const closeMobileMenu = () => setMobileOpen(false);

    const handleLogout = () => {
        authService.logout();
        setMobileOpen(false);
        navigate("/login", { replace: true });
    };

    const sidebarWidth = collapsed ? "lg:w-[76px]" : "lg:w-64";
    const labelVisibility = collapsed ? "lg:hidden" : "";

    return (
        <div className="flex min-h-screen w-full bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">

            {mobileOpen && (
                <button
                    type="button"
                    aria-label="Close navigation overlay"
                    onClick={closeMobileMenu}
                    className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-sm lg:hidden"
                />
            )}

            <aside
                id="app-sidebar"
                aria-label="Main navigation"
                className={`
                    fixed inset-y-0 left-0 z-50 flex flex-col
                    w-72 max-w-[85vw] bg-[#0f1b2d] text-slate-300
                    shadow-2xl transition-[transform,width] duration-300
                    lg:sticky lg:top-0 lg:h-screen lg:max-w-none
                    lg:translate-x-0 lg:self-start lg:shadow-none
                    ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
                    ${sidebarWidth}
                `}
            >
                {/* Brand */}
                <div className={`flex h-16 shrink-0 items-center justify-between border-b border-white/10 px-4 ${collapsed ? "lg:justify-center lg:px-0" : ""}`}>
                    <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-500/15 text-blue-300 ring-1 ring-blue-400/30">
                            <HardHat size={19} />
                        </div>

                        <div className={`${labelVisibility} min-w-0`}>
                            <h1 className="font-bold tracking-tight text-white">
                                BuildTrack AI
                            </h1>
                            <p className="text-[10px] tracking-wider text-slate-400">
                                CONSTRUCTION MANAGEMENT
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={closeMobileMenu}
                        aria-label="Close menu"
                        className="rounded-lg p-2 text-slate-400 hover:bg-white/10 lg:hidden"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Navigation */}
                <nav className="flex-1 overflow-y-auto px-3 py-5">
                    {navigationGroups.map(group => (
                        <div key={group.title} className="mb-7">
                            <p className={`mb-3 px-3 text-[10px] font-bold tracking-[0.15em] text-slate-500 ${labelVisibility}`}>
                                {group.title}
                            </p>

                            <ul className="space-y-1">
                                {group.items.map(item => {
                                    const Icon = item.icon;

                                    return (
                                        <li key={item.path}>
                                            <NavLink
                                                to={item.path}
                                                onClick={closeMobileMenu}
                                                title={collapsed ? item.label : undefined}
                                                className={({ isActive }) => `
                                                    group relative flex w-full items-center gap-3
                                                    rounded-xl px-3 py-2.5 text-sm font-medium
                                                    transition-all duration-200
                                                    ${collapsed ? "lg:justify-center lg:px-0" : ""}
                                                    ${isActive
                                                        ? "bg-white/10 text-white ring-1 ring-white/10"
                                                        : "text-slate-400 hover:bg-white/5 hover:text-white"
                                                    }
                                                `}
                                            >
                                                {({ isActive }) => (
                                                    <>
                                                        {isActive && (
                                                            <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-blue-400" />
                                                        )}

                                                        <Icon size={19} className="shrink-0" />

                                                        <span className={`truncate ${labelVisibility}`}>
                                                            {item.label}
                                                        </span>
                                                    </>
                                                )}
                                            </NavLink>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    ))}
                </nav>

                {/* Bottom Section */}
                <div className="shrink-0 space-y-1 border-t border-white/10 p-3">
                    <NavLink
                        to="/settings"
                        onClick={closeMobileMenu}
                        title={collapsed ? "Settings" : undefined}
                        className={({ isActive }) => `
                            relative flex items-center gap-3 rounded-xl
                            px-3 py-2.5 text-sm font-medium transition
                            ${collapsed ? "lg:justify-center lg:px-0" : ""}
                            ${isActive
                                ? "bg-white/10 text-white ring-1 ring-white/10"
                                : "text-slate-400 hover:bg-white/5 hover:text-white"
                            }
                        `}
                    >
                        <Settings size={19} className="shrink-0" />
                        <span className={labelVisibility}>Settings</span>
                    </NavLink>

                    {/* User Profile */}
                    <div className={`mt-3 flex items-center gap-3 rounded-xl bg-white/5 p-2.5 ring-1 ring-white/10 ${collapsed ? "lg:justify-center lg:bg-transparent lg:p-0 lg:ring-0" : ""}`}>
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-blue-500 text-xs font-bold text-white">
                            {profileImage ? (
                                <img src={profileImage} alt={fullName} className="h-full w-full object-cover" />
                            ) : userInitials}
                        </div>

                        <div className={`min-w-0 flex-1 ${labelVisibility}`}>
                            <p className="truncate text-sm font-semibold text-white">{fullName}</p>
                            <p className="truncate text-xs text-slate-400">{email}</p>
                        </div>

                        <button
                            type="button"
                            onClick={handleLogout}
                            aria-label="Log out"
                            title="Log out"
                            className={`rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white ${labelVisibility}`}
                        >
                            <LogOut size={17} />
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex min-w-0 flex-1 flex-col">

                {/* Topbar */}
                <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-slate-200/80 bg-white/90 px-4 text-slate-900 backdrop-blur-md dark:border-slate-700 dark:bg-slate-900/90 dark:text-slate-100 sm:px-6 lg:px-8">

                    <div className="flex min-w-0 items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setMobileOpen(true)}
                            aria-label="Open menu"
                            aria-expanded={mobileOpen}
                            aria-controls="app-sidebar"
                            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
                        >
                            <Menu size={22} />
                        </button>

                        <button
                            type="button"
                            onClick={() => setCollapsed(value => !value)}
                            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                            className="hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:block"
                        >
                            {collapsed ? <PanelLeftOpen size={21} /> : <PanelLeftClose size={21} />}
                        </button>

                        <div className="ml-1 min-w-0">
                            <h2 className="truncate text-base font-bold tracking-tight">
                                {currentPage}
                            </h2>
                        </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                        <button
                            type="button"
                            aria-label="Notifications"
                            className="relative rounded-lg p-2 text-slate-600 hover:bg-slate-100"
                        >
                            <Bell size={20} />
                            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-amber-500 ring-2 ring-white" />
                        </button>

                        {/* Profile Dropdown */}
                        <div className="relative">
                            <button
                                type="button"
                                onClick={() => setProfileMenuOpen(prev => !prev)}
                                aria-expanded={profileMenuOpen}
                                aria-label="Open profile menu"
                                className="flex items-center gap-2 rounded-xl p-1.5 hover:bg-slate-100"
                            >
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-900 text-xs font-bold text-white">
                                    {profileImage ? (
                                        <img src={profileImage} alt={fullName} className="h-full w-full object-cover" />
                                    ) : userInitials}
                                </div>

                                <div className="hidden min-w-0 text-left sm:block">
                                    <p className="max-w-[130px] truncate text-xs font-semibold text-slate-800">{fullName}</p>
                                    <p className="max-w-[130px] truncate text-[10px] text-slate-500">{profilePosition || userRole}</p>
                                </div>

                                <ChevronDown
                                    size={15}
                                    className={`hidden text-slate-400 transition-transform sm:block ${profileMenuOpen ? "rotate-180" : ""}`}
                                />
                            </button>

                            {profileMenuOpen && (
                                <div className="absolute right-0 top-full z-50 mt-3 w-72 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
                                    <div className="border-b border-slate-100 p-4">
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-900 text-sm font-bold text-white">
                                                {profileImage ? (
                                                    <img src={profileImage} alt={fullName} className="h-full w-full object-cover" />
                                                ) : userInitials}
                                            </div>

                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-bold text-slate-900">{fullName}</p>
                                                <p className="truncate text-xs text-slate-500">{email}</p>
                                            </div>
                                        </div>

                                        <div className="mt-3 rounded-lg bg-slate-50 px-3 py-2">
                                            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Account Role</p>
                                            <p className="mt-1 text-xs font-semibold text-slate-700">{userRole}</p>
                                        </div>
                                    </div>

                                    <div className="p-2">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setProfileMenuOpen(false);
                                                navigate("/settings");
                                            }}
                                            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-600"
                                        >
                                            <Settings size={17} />
                                            My Profile
                                        </button>

                                        <button
                                            type="button"
                                            onClick={handleLogout}
                                            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50"
                                        >
                                            <LogOut size={17} />
                                            Logout
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <main className="mx-auto w-full min-w-0 max-w-[1600px] flex-1 bg-slate-50 p-4 dark:bg-slate-950 sm:p-6 lg:p-8">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}

export default MainLayout;
