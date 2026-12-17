
import { useRef } from "react";
import { Link } from "react-router-dom";
import { Canvas, useFrame } from "@react-three/fiber";
import {
    Float,
    ContactShadows,
    OrbitControls,
} from "@react-three/drei";
import { motion } from "framer-motion";
import type { Group } from "three";
import {
    ArrowRight,
    Building2,
    ChartNoAxesCombined,
    CheckCircle2,
    ClipboardCheck,
    Layers3,
    Menu,
    Package,
    ShieldCheck,
    Sparkles,
    Wallet,
    Zap,
} from "lucide-react";

// --------------------------------------------------
// 3D CONSTRUCTION BUILDING
// --------------------------------------------------

function ConstructionBuilding() {
    const buildingRef = useRef<Group>(null);
    const craneRef = useRef<Group>(null);

    useFrame((state) => {
        if (buildingRef.current) {
            buildingRef.current.rotation.y =
                Math.sin(state.clock.elapsedTime * 0.25) * 0.12;
        }

        if (craneRef.current) {
            craneRef.current.rotation.y =
                Math.sin(state.clock.elapsedTime * 0.45) * 0.12;
        }
    });

    const floors = [0, 1, 2, 3];

    return (
        <group ref={buildingRef} position={[0, -1.5, 0]}>

            {/* Ground Platform */}
            <mesh position={[0, -0.18, 0]}>
                <boxGeometry args={[6.5, 0.25, 5]} />
                <meshStandardMaterial
                    color="#18243d"
                    metalness={0.6}
                    roughness={0.35}
                />
            </mesh>

            {/* Building Floors */}
            {floors.map((floor) => (
                <group key={floor} position={[0, floor * 1.05, 0]}>

                    {/* Floor Slab */}
                    <mesh
                        position={[0, 0.95, 0]}
                        castShadow
                        receiveShadow
                    >
                        <boxGeometry args={[3.6, 0.13, 3]} />
                        <meshStandardMaterial
                            color="#a5b4c9"
                            metalness={0.35}
                            roughness={0.35}
                        />
                    </mesh>

                    {/* Front and Back Columns */}
                    {[-1.55, 1.55].map((x) =>
                        [-1.25, 1.25].map((z) => (
                            <mesh
                                key={`${x}-${z}`}
                                position={[x, 0.45, z]}
                                castShadow
                            >
                                <boxGeometry args={[0.15, 1, 0.15]} />
                                <meshStandardMaterial
                                    color="#94a3b8"
                                    metalness={0.3}
                                    roughness={0.4}
                                />
                            </mesh>
                        ))
                    )}

                    {/* Glass Front Windows */}
                    {[-0.9, 0, 0.9].map((x) => (
                        <mesh
                            key={x}
                            position={[x, 0.45, 1.35]}
                        >
                            <boxGeometry args={[0.72, 0.65, 0.035]} />
                            <meshStandardMaterial
                                color="#6366f1"
                                emissive="#4f46e5"
                                emissiveIntensity={0.35}
                                metalness={0.7}
                                roughness={0.15}
                                transparent
                                opacity={0.85}
                            />
                        </mesh>
                    ))}

                    {/* Side Windows */}
                    {[-0.75, 0.2, 1].map((z) => (
                        <mesh
                            key={z}
                            position={[1.82, 0.45, z]}
                        >
                            <boxGeometry args={[0.035, 0.65, 0.65]} />
                            <meshStandardMaterial
                                color="#818cf8"
                                emissive="#6366f1"
                                emissiveIntensity={0.3}
                                metalness={0.6}
                                roughness={0.2}
                            />
                        </mesh>
                    ))}
                </group>
            ))}

            {/* Top Roof */}
            <mesh position={[0, 4.25, 0]} castShadow>
                <boxGeometry args={[3.9, 0.18, 3.3]} />
                <meshStandardMaterial
                    color="#cbd5e1"
                    metalness={0.4}
                    roughness={0.3}
                />
            </mesh>

            {/* Construction Crane */}
            <group ref={craneRef} position={[-2.4, 1.8, -0.5]}>

                {/* Crane Mast */}
                <mesh position={[0, 2.1, 0]} castShadow>
                    <boxGeometry args={[0.12, 4.2, 0.12]} />
                    <meshStandardMaterial color="#fbbf24" />
                </mesh>

                {/* Crane Horizontal Arm */}
                <mesh position={[1.35, 4.1, 0]} castShadow>
                    <boxGeometry args={[3, 0.13, 0.13]} />
                    <meshStandardMaterial color="#f59e0b" />
                </mesh>

                {/* Counterweight */}
                <mesh position={[-0.55, 4.1, 0]}>
                    <boxGeometry args={[0.65, 0.35, 0.35]} />
                    <meshStandardMaterial color="#f59e0b" />
                </mesh>

                {/* Crane Cable */}
                <mesh position={[2.25, 3.15, 0]}>
                    <cylinderGeometry args={[0.018, 0.018, 1.8, 8]} />
                    <meshStandardMaterial color="#e2e8f0" />
                </mesh>

                {/* Hanging Load */}
                <mesh position={[2.25, 2.15, 0]}>
                    <boxGeometry args={[0.5, 0.4, 0.5]} />
                    <meshStandardMaterial
                        color="#fbbf24"
                        emissive="#d97706"
                        emissiveIntensity={0.2}
                    />
                </mesh>
            </group>

            {/* Neon Ground Rings */}
            <mesh
                rotation={[-Math.PI / 2, 0, 0]}
                position={[0, -0.03, 0]}
            >
                <torusGeometry args={[3.2, 0.018, 12, 100]} />
                <meshStandardMaterial
                    color="#818cf8"
                    emissive="#6366f1"
                    emissiveIntensity={2}
                />
            </mesh>
        </group>
    );
}

// --------------------------------------------------
// 3D SCENE
// --------------------------------------------------

function BuildingScene() {
    return (
        <Canvas
            camera={{ position: [8, 6, 9], fov: 36 }}
            dpr={[1, 1.5]}
            shadows
            gl={{ antialias: true, alpha: true }}
        >
            <ambientLight intensity={1.2} />

            <directionalLight
                position={[5, 8, 5]}
                intensity={2.5}
                castShadow
            />

            <pointLight
                position={[-4, 3, -3]}
                color="#8b5cf6"
                intensity={30}
                distance={12}
            />

            <pointLight
                position={[4, 1, 4]}
                color="#3b82f6"
                intensity={20}
                distance={10}
            />

            <Float
                speed={1.5}
                rotationIntensity={0.12}
                floatIntensity={0.5}
            >
                <ConstructionBuilding />
            </Float>

            <ContactShadows
                position={[0, -1.75, 0]}
                opacity={0.45}
                scale={10}
                blur={2.5}
                far={5}
            />

            <OrbitControls
                enableZoom={false}
                enablePan={false}
                minPolarAngle={Math.PI / 3.5}
                maxPolarAngle={Math.PI / 2}
                autoRotate
                autoRotateSpeed={0.35}
            />
        </Canvas>
    );
}

// --------------------------------------------------
// MAIN LANDING PAGE
// --------------------------------------------------

const features = [
    {
        icon: Building2,
        title: "Project Management",
        description:
            "Manage multiple construction projects, sites, budgets and deadlines from one centralized workspace.",
        color: "from-indigo-500 to-blue-500",
    },
    {
        icon: ClipboardCheck,
        title: "Smart Task Tracking",
        description:
            "Assign tasks, monitor progress and keep your construction team aligned with project goals.",
        color: "from-violet-500 to-purple-500",
    },
    {
        icon: Package,
        title: "Material Management",
        description:
            "Track inventory, manage material requests and maintain better control over site resources.",
        color: "from-cyan-500 to-blue-500",
    },
    {
        icon: Wallet,
        title: "Expense Monitoring",
        description:
            "Monitor project spending, payment records and budget utilization in one place.",
        color: "from-fuchsia-500 to-purple-500",
    },
    {
        icon: ChartNoAxesCombined,
        title: "Project Analytics",
        description:
            "Understand project performance through progress reports and visual analytics.",
        color: "from-blue-500 to-indigo-500",
    },
    {
        icon: ShieldCheck,
        title: "Role-Based Access",
        description:
            "Give administrators, engineers and site teams appropriate access to their responsibilities.",
        color: "from-emerald-500 to-teal-500",
    },
];

const fadeUp = {
    hidden: { opacity: 0, y: 35 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.7, ease: "easeOut" as const },
    },
};

function Landing() {
    return (
        <div className="min-h-screen overflow-hidden bg-[#080d1b] text-white">

            {/* NAVBAR */}
            <nav className="fixed top-0 z-50 w-full border-b border-white/[0.08] bg-[#080d1b]/75 backdrop-blur-xl">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">

                    <Link to="/" className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/30">
                            <Building2 size={23} />
                        </div>

                        <div>
                            <h1 className="text-lg font-bold tracking-wide">
                                BuildTrack <span className="text-indigo-400">AI</span>
                            </h1>
                            <p className="text-[9px] uppercase tracking-[2px] text-slate-500">
                                Construction Intelligence
                            </p>
                        </div>
                    </Link>

                    <div className="hidden items-center gap-8 text-sm text-slate-400 md:flex">
                        <a href="#home" className="transition hover:text-white">Home</a>
                        <a href="#features" className="transition hover:text-white">Features</a>
                        <a href="#workflow" className="transition hover:text-white">How It Works</a>
                        <a href="#about" className="transition hover:text-white">About</a>
                    </div>

                    <div className="hidden items-center gap-3 sm:flex">
                        <Link
                            to="/login"
                            className="rounded-xl px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:text-white"
                        >
                            Sign In
                        </Link>

                        <Link
                            to="/register"
                            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-500"
                        >
                            Get Started
                            <ArrowRight size={16} />
                        </Link>
                    </div>

                    <Link
                        to="/login"
                        className="rounded-lg border border-white/10 p-2 sm:hidden"
                    >
                        <Menu size={21} />
                    </Link>
                </div>
            </nav>

            {/* HERO SECTION */}
            <section
                id="home"
                className="relative flex min-h-[850px] items-center overflow-hidden pt-24 lg:min-h-screen"
            >
                {/* Background Glow */}
                <div className="pointer-events-none absolute -left-48 top-20 h-[550px] w-[550px] rounded-full bg-purple-700/20 blur-[150px]" />
                <div className="pointer-events-none absolute -right-40 top-40 h-[500px] w-[500px] rounded-full bg-indigo-600/20 blur-[150px]" />

                <div className="pointer-events-none absolute inset-0 opacity-[0.07]"
                    style={{
                        backgroundImage:
                            "linear-gradient(rgba(255,255,255,.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.3) 1px, transparent 1px)",
                        backgroundSize: "65px 65px",
                        maskImage:
                            "linear-gradient(to bottom, black, transparent 85%)",
                    }}
                />

                <div className="relative mx-auto grid w-full max-w-7xl items-center gap-5 px-5 pb-20 pt-12 sm:px-8 lg:grid-cols-2 lg:gap-0">

                    {/* Hero Text */}
                    <motion.div
                        initial="hidden"
                        animate="visible"
                        variants={fadeUp}
                        className="relative z-10 text-center lg:text-left"
                    >
                        <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-400/[0.08] px-4 py-2 text-xs font-medium text-indigo-300">
                            <Sparkles size={14} />
                            Intelligent Construction Management
                        </div>

                        <h1 className="text-5xl font-bold leading-[1.12] tracking-tight sm:text-6xl xl:text-7xl">
                            Build Smarter.
                            <br />
                            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-blue-400 bg-clip-text text-transparent">
                                Manage Better.
                            </span>
                        </h1>

                        <p className="mx-auto mt-7 max-w-xl text-base leading-8 text-slate-400 sm:text-lg lg:mx-0">
                            Take control of every construction project.
                            Manage your teams, track progress, monitor
                            materials and make better decisions with
                            BuildTrack AI.
                        </p>

                        <div className="mt-9 flex flex-wrap items-center justify-center gap-4 lg:justify-start">
                            <Link
                                to="/register"
                                className="group flex items-center gap-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-7 py-4 text-sm font-semibold shadow-xl shadow-indigo-600/25 transition hover:-translate-y-1 hover:shadow-indigo-500/40"
                            >
                                Get Started Free
                                <ArrowRight
                                    size={18}
                                    className="transition group-hover:translate-x-1"
                                />
                            </Link>

                            <a
                                href="#features"
                                className="rounded-xl border border-white/15 bg-white/[0.04] px-7 py-4 text-sm font-semibold text-slate-200 backdrop-blur transition hover:border-indigo-400/50 hover:bg-white/[0.08]"
                            >
                                Explore Features
                            </a>
                        </div>

                        <div className="mt-12 flex flex-wrap justify-center gap-7 text-left lg:justify-start">
                            {[
                                "Centralized Management",
                                "Team Collaboration",
                                "Smart Analytics",
                            ].map((item) => (
                                <div key={item} className="flex items-center gap-2 text-xs text-slate-400">
                                    <CheckCircle2 size={15} className="text-indigo-400" />
                                    {item}
                                </div>
                            ))}
                        </div>
                    </motion.div>

                    {/* 3D Building */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 1.2, ease: "easeOut" }}
                        className="relative h-[440px] w-full sm:h-[570px] lg:h-[650px]"
                    >
                        <div className="absolute left-1/2 top-1/2 h-[350px] w-[350px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-600/20 blur-[100px] sm:h-[500px] sm:w-[500px]" />

                        <div className="relative z-10 h-full w-full">
                            <BuildingScene />
                        </div>

                        {/* Floating Progress Card */}
                        <motion.div
                            animate={{ y: [0, -12, 0] }}
                            transition={{
                                duration: 4,
                                repeat: Infinity,
                                ease: "easeInOut",
                            }}
                            className="absolute left-0 top-[18%] z-20 rounded-2xl border border-white/10 bg-[#111a30]/80 p-4 shadow-2xl backdrop-blur-xl sm:left-2"
                        >
                            <div className="flex items-center gap-3">
                                <div className="rounded-lg bg-emerald-500/15 p-2">
                                    <ChartNoAxesCombined
                                        size={19}
                                        className="text-emerald-400"
                                    />
                                </div>
                                <div>
                                    <p className="text-[10px] text-slate-400">Project Progress</p>
                                    <p className="text-lg font-bold">78%</p>
                                </div>
                            </div>
                            <div className="mt-3 h-1.5 w-32 overflow-hidden rounded-full bg-white/10">
                                <div className="h-full w-[78%] rounded-full bg-gradient-to-r from-indigo-500 to-emerald-400" />
                            </div>
                        </motion.div>

                        {/* Floating Task Card */}
                        <motion.div
                            animate={{ y: [0, 12, 0] }}
                            transition={{
                                duration: 5,
                                repeat: Infinity,
                                ease: "easeInOut",
                            }}
                            className="absolute bottom-[17%] right-0 z-20 rounded-2xl border border-white/10 bg-[#111a30]/85 p-4 shadow-2xl backdrop-blur-xl sm:right-0"
                        >
                            <div className="flex items-center gap-3">
                                <div className="rounded-lg bg-purple-500/15 p-2">
                                    <ClipboardCheck
                                        size={19}
                                        className="text-purple-400"
                                    />
                                </div>
                                <div>
                                    <p className="text-[10px] text-slate-400">Task Management</p>
                                    <p className="text-sm font-bold">Tasks Organized</p>
                                </div>
                            </div>
                            <p className="mt-2 text-xs text-emerald-400">
                                <Zap size={12} className="mr-1 inline" />
                                Stay on schedule
                            </p>
                        </motion.div>
                    </motion.div>
                </div>

                <div className="absolute bottom-7 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[10px] uppercase tracking-[3px] text-slate-600 sm:flex">
                    Scroll to explore
                    <div className="h-10 w-px bg-gradient-to-b from-indigo-500 to-transparent" />
                </div>
            </section>

            {/* TRUST STRIP */}
            <section className="border-y border-white/[0.07] bg-white/[0.025] py-9">
                <div className="mx-auto max-w-7xl px-5 text-center sm:px-8">
                    <p className="text-xs font-semibold uppercase tracking-[3px] text-slate-500">
                        Everything your construction workflow needs
                    </p>

                    <div className="mt-7 flex flex-wrap items-center justify-center gap-x-12 gap-y-6 text-sm font-semibold text-slate-400 sm:text-base">
                        <span>PROJECTS</span>
                        <span className="text-indigo-400">TASKS</span>
                        <span>MATERIALS</span>
                        <span className="text-purple-400">FINANCE</span>
                        <span>REPORTS</span>
                        <span className="text-blue-400">ANALYTICS</span>
                    </div>
                </div>
            </section>

            {/* FEATURES */}
            <section id="features" className="relative py-28 sm:py-32">
                <div className="absolute right-0 top-20 h-96 w-96 rounded-full bg-indigo-600/10 blur-[130px]" />

                <div className="relative mx-auto max-w-7xl px-5 sm:px-8">

                    <motion.div
                        variants={fadeUp}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true }}
                        className="mx-auto mb-16 max-w-2xl text-center"
                    >
                        <div className="mb-4 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[3px] text-indigo-400">
                            <Layers3 size={15} />
                            Powerful Features
                        </div>

                        <h2 className="text-3xl font-bold leading-tight sm:text-5xl">
                            Everything in one
                            <span className="text-indigo-400"> workspace.</span>
                        </h2>

                        <p className="mt-5 text-sm leading-7 text-slate-400 sm:text-base">
                            Simplify complex construction operations with
                            tools designed to connect your entire project
                            workflow.
                        </p>
                    </motion.div>

                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {features.map((feature, index) => {
                            const Icon = feature.icon;

                            return (
                                <motion.div
                                    key={feature.title}
                                    variants={fadeUp}
                                    initial="hidden"
                                    whileInView="visible"
                                    viewport={{ once: true, amount: 0.2 }}
                                    transition={{ delay: index * 0.08 }}
                                    whileHover={{ y: -7 }}
                                    className="group rounded-2xl border border-white/[0.08] bg-white/[0.035] p-7 transition hover:border-indigo-400/30 hover:bg-white/[0.06]"
                                >
                                    <div className={`mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${feature.color} shadow-lg`}>
                                        <Icon size={23} className="text-white" />
                                    </div>

                                    <h3 className="text-lg font-bold text-white">
                                        {feature.title}
                                    </h3>

                                    <p className="mt-3 text-sm leading-7 text-slate-400">
                                        {feature.description}
                                    </p>

                                    <div className="mt-6 flex items-center gap-2 text-xs font-semibold text-indigo-400 opacity-0 transition group-hover:opacity-100">
                                        Explore capability
                                        <ArrowRight size={14} />
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* WORKFLOW SECTION */}
            <section id="workflow" className="relative overflow-hidden border-y border-white/[0.07] bg-[#0d1426] py-28">
                <div className="absolute -left-40 top-20 h-96 w-96 rounded-full bg-purple-700/10 blur-[130px]" />

                <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-5 sm:px-8 lg:grid-cols-2">

                    <motion.div
                        variants={fadeUp}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true }}
                    >
                        <p className="mb-4 text-xs font-semibold uppercase tracking-[3px] text-purple-400">
                            One Connected Workflow
                        </p>

                        <h2 className="text-3xl font-bold leading-tight sm:text-5xl">
                            From planning to
                            <span className="text-purple-400"> completion.</span>
                        </h2>

                        <p className="mt-6 max-w-lg text-sm leading-8 text-slate-400 sm:text-base">
                            Keep your construction operations organized.
                            Coordinate teams, track resources and monitor
                            project performance through a centralized
                            management experience.
                        </p>

                        <Link
                            to="/register"
                            className="mt-8 inline-flex items-center gap-3 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-semibold transition hover:bg-indigo-500"
                        >
                            Start Your Journey
                            <ArrowRight size={17} />
                        </Link>
                    </motion.div>

                    <div className="space-y-4">
                        {[
                            {
                                number: "01",
                                title: "Plan Your Projects",
                                text: "Create projects, organize sites and establish project budgets.",
                            },
                            {
                                number: "02",
                                title: "Coordinate Your Team",
                                text: "Assign tasks and manage requests across your team.",
                            },
                            {
                                number: "03",
                                title: "Monitor Site Progress",
                                text: "Track daily reports, materials and site issues.",
                            },
                            {
                                number: "04",
                                title: "Analyze Performance",
                                text: "Review expenses, progress and project analytics.",
                            },
                        ].map((step, index) => (
                            <motion.div
                                key={step.number}
                                variants={fadeUp}
                                initial="hidden"
                                whileInView="visible"
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.1 }}
                                className="flex gap-5 rounded-2xl border border-white/[0.07] bg-white/[0.035] p-5 transition hover:border-indigo-400/30"
                            >
                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-500/15 text-sm font-bold text-indigo-400">
                                    {step.number}
                                </div>

                                <div>
                                    <h3 className="font-bold text-white">
                                        {step.title}
                                    </h3>
                                    <p className="mt-2 text-sm leading-6 text-slate-400">
                                        {step.text}
                                    </p>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ABOUT / CTA */}
            <section id="about" className="relative px-5 py-28 sm:px-8">
                <div className="absolute left-1/2 top-0 h-80 w-[600px] -translate-x-1/2 rounded-full bg-indigo-600/15 blur-[130px]" />

                <motion.div
                    variants={fadeUp}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl border border-indigo-400/20 bg-gradient-to-br from-indigo-900/50 via-[#141b35] to-purple-900/40 px-7 py-16 text-center sm:px-16"
                >
                    <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-purple-500/20 blur-[80px]" />

                    <div className="relative">
                        <div className="mx-auto mb-7 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-500/20 text-indigo-300">
                            <Sparkles size={27} />
                        </div>

                        <h2 className="text-3xl font-bold leading-tight sm:text-5xl">
                            Ready to build
                            <span className="text-indigo-400"> smarter?</span>
                        </h2>

                        <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
                            Bring your projects, people and resources together.
                            Start building a more organized construction
                            management workflow.
                        </p>

                        <Link
                            to="/register"
                            className="mt-9 inline-flex items-center gap-3 rounded-xl bg-white px-7 py-4 text-sm font-bold text-indigo-950 shadow-xl transition hover:-translate-y-1 hover:bg-indigo-50"
                        >
                            Get Started Now
                            <ArrowRight size={18} />
                        </Link>
                    </div>
                </motion.div>
            </section>

            {/* FOOTER */}
            <footer className="border-t border-white/[0.08] bg-[#070b16] py-10">
                <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-5 text-center sm:px-8 md:flex-row md:text-left">

                    <Link to="/" className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600">
                            <Building2 size={20} />
                        </div>
                        <span className="font-bold">
                            BuildTrack <span className="text-indigo-400">AI</span>
                        </span>
                    </Link>

                    <p className="text-xs text-slate-500">
                        © 2026 BuildTrack AI. All rights reserved.
                    </p>

                    <div className="flex gap-6 text-xs text-slate-400">
                        <Link to="/login" className="transition hover:text-white">
                            Sign In
                        </Link>
                        <Link to="/register" className="transition hover:text-white">
                            Sign Up
                        </Link>
                    </div>
                </div>
            </footer>
        </div>
    );
}

export default Landing;
