import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  Plus,
  Search,
  CalendarDays,
  Users,
  CloudSun,
  Pencil,
  Trash2,
  X,
  ClipboardList,
  TrendingUp,
  CheckCircle2,
  AlertTriangle,
  MapPin,
  Package,
  Filter,
  Upload,
  ChevronDown,
  FileText,
} from "lucide-react";

import projectService, { type ProjectApiDto } from "../services/projectService";

type ReportStatus = "Completed" | "In Progress" | "Delayed";

type ProgressReport = {
  id: string;
  projectId: string;
  projectName: string;
  site: string;
  date: string;
  workDescription: string;
  progress: number;
  workers: number;
  weather: string;
  materialsUsed: string;
  challenges: string;
  status: ReportStatus;
  photo: string;
};

type Project = {
  id: string;
  name: string;
  location?: string;
};

const STORAGE_KEY = "buildtrackai_daily_progress";

const initialReports: ProgressReport[] = [];

const emptyForm = {
  projectId: "",
  site: "",
  date: new Date().toISOString().slice(0, 10),
  workDescription: "",
  progress: "0",
  workers: "1",
  weather: "Sunny",
  materialsUsed: "",
  challenges: "",
  photo: "",
};

const statusStyles: Record<ReportStatus, string> = {
  Completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  "In Progress": "bg-blue-50 text-blue-700 border-blue-200",
  Delayed: "bg-rose-50 text-rose-700 border-rose-200",
};

function getStatus(progress: number, challenges: string): ReportStatus {
  if (progress >= 100) return "Completed";

  if (challenges.trim() && !challenges.toLowerCase().includes("no major")) {
    return "Delayed";
  }

  return "In Progress";
}

function readReports(): ProgressReport[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (!stored) return initialReports;

    const parsed = JSON.parse(stored);

    return Array.isArray(parsed) ? parsed : initialReports;
  } catch {
    return initialReports;
  }
}

export default function DailyProgress() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [projectError, setProjectError] = useState("");

  const [reports, setReports] = useState<ProgressReport[]>(readReports);

  const [search, setSearch] = useState("");
  const [projectFilter, setProjectFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [form, setForm] = useState(emptyForm);
  const [toast, setToast] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const fileRef = useRef<HTMLInputElement>(null);

  // Fetch projects from backend
  useEffect(() => {
    let active = true;

    const fetchProjects = async () => {
      try {
        setLoadingProjects(true);
        setProjectError("");

        const data: ProjectApiDto[] = await projectService.getAll();

        if (!active) return;

        const mappedProjects: Project[] = data.map((project) => ({
          id: project.id,
          name: project.projectName,
          location: project.location,
        }));

        setProjects(mappedProjects);
      } catch (error) {
        console.error("Failed to load projects:", error);

        if (active) {
          setProjectError("Failed to load projects. Please try again.");
        }
      } finally {
        if (active) {
          setLoadingProjects(false);
        }
      }
    };

    fetchProjects();

    return () => {
      active = false;
    };
  }, []);

  // Save reports in localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
  }, [reports]);

  const filteredReports = useMemo(() => {
    return reports
      .filter((report) => {
        const term = search.toLowerCase();

        const matchesSearch =
          report.projectName.toLowerCase().includes(term) ||
          report.site.toLowerCase().includes(term) ||
          report.workDescription.toLowerCase().includes(term);

        const matchesProject =
          projectFilter === "all" || report.projectId === projectFilter;

        const matchesStatus =
          statusFilter === "all" || report.status === statusFilter;

        return matchesSearch && matchesProject && matchesStatus;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [reports, search, projectFilter, statusFilter]);

  const totalReports = reports.length;

  const completedReports = reports.filter(
    (r) => r.status === "Completed",
  ).length;

  const delayedReports = reports.filter((r) => r.status === "Delayed").length;

  const averageProgress = totalReports
    ? Math.round(reports.reduce((sum, r) => sum + r.progress, 0) / totalReports)
    : 0;

  function notify(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 2800);
  }

  function openCreate() {
    setEditingId(null);

    setForm({
      ...emptyForm,
      projectId: "",
    });

    setShowModal(true);
  }

  function openEdit(report: ProgressReport) {
    setEditingId(report.id);

    setForm({
      projectId: report.projectId,
      site: report.site,
      date: report.date,
      workDescription: report.workDescription,
      progress: String(report.progress),
      workers: String(report.workers),
      weather: report.weather,
      materialsUsed: report.materialsUsed,
      challenges: report.challenges,
      photo: report.photo,
    });

    setShowModal(true);
  }

  function handlePhoto(file?: File) {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      notify("Please select an image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      notify("Image size must be less than 5 MB.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setForm((prev) => ({
        ...prev,
        photo: String(reader.result),
      }));
    };

    reader.readAsDataURL(file);
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const selectedProject = projects.find((p) => p.id === form.projectId);

    if (!selectedProject) {
      notify("Please select a valid project.");
      return;
    }

    const progress = Math.min(100, Math.max(0, Number(form.progress)));

    const workers = Math.max(0, Number(form.workers));

    const report: ProgressReport = {
      id: editingId || `DPR-${Date.now()}`,
      projectId: selectedProject.id,
      projectName: selectedProject.name,
      site: form.site.trim(),
      date: form.date,
      workDescription: form.workDescription.trim(),
      progress,
      workers,
      weather: form.weather,
      materialsUsed: form.materialsUsed.trim(),
      challenges: form.challenges.trim(),
      status: getStatus(progress, form.challenges),
      photo: form.photo,
    };

    if (editingId) {
      setReports((prev) => prev.map((r) => (r.id === editingId ? report : r)));

      notify("Progress report updated successfully.");
    } else {
      setReports((prev) => [report, ...prev]);

      notify("Daily progress report created successfully.");
    }

    setShowModal(false);
    setEditingId(null);
    setForm(emptyForm);
  }

  function handleDelete() {
    if (!deleteId) return;

    setReports((prev) => prev.filter((r) => r.id !== deleteId));

    setDeleteId(null);

    notify("Report deleted successfully.");
  }

  return (
    <div className="w-full min-w-0 space-y-6 sm:space-y-8 animate-[fadeUp_.4s_ease-out]">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-slate-500 mb-2">
            <FileText size={15} />
            <span> Construction Management </span>
            <span> / </span>
            <span className="text-blue-600 font-medium">Daily Progress</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Daily Progress Reports
          </h1>

          <p className="text-sm text-slate-500 mt-1">
            Monitor daily construction activities and project progress.
          </p>
        </div>

        <button
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 hover:bg-blue-700 transition"
        >
          <Plus size={18} />
          Create Daily Report
        </button>
      </div>

      {/* Project loading error */}
      {projectError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 flex items-center justify-between gap-3">
          <span>{projectError} </span>

          <button
            onClick={() => window.location.reload()}
            className="font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Reports"
          value={totalReports}
          subtitle="All submitted reports"
          icon={<ClipboardList size={21} />}
          color="blue"
        />

        <StatCard
          title="Completed Reports"
          value={completedReports}
          subtitle="Work completed"
          icon={<CheckCircle2 size={21} />}
          color="green"
        />

        <StatCard
          title="Delayed Reports"
          value={delayedReports}
          subtitle="Need attention"
          icon={<AlertTriangle size={21} />}
          color="red"
        />

        <StatCard
          title="Average Progress"
          value={`${averageProgress}%`}
          subtitle="Across all reports"
          icon={<TrendingUp size={21} />}
          color="purple"
        />
      </div>

      {/* Filters */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              size={18}
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search project, site or work..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 py-3 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div className="relative">
            <Filter
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              size={16}
            />

            <select
              value={projectFilter}
              onChange={(e) => setProjectFilter(e.target.value)}
              className="w-full sm:w-52 appearance-none rounded-xl border border-slate-200 bg-white pl-10 pr-9 py-3 text-sm outline-none focus:border-blue-400"
            >
              <option value="all"> All Projects </option>

              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>

            <ChevronDown
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              size={16}
            />
          </div>

          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full sm:w-44 appearance-none rounded-xl border border-slate-200 bg-white px-4 pr-9 py-3 text-sm outline-none focus:border-blue-400"
            >
              <option value="all"> All Status </option>
              <option value="Completed"> Completed </option>
              <option value="In Progress"> In Progress </option>
              <option value="Delayed"> Delayed </option>
            </select>

            <ChevronDown
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              size={16}
            />
          </div>
        </div>
      </div>

      {/* Reports */}
      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Recent Reports</h2>

          <p className="text-sm text-slate-500 mt-1">
            {filteredReports.length} reports found
          </p>
        </div>

        {filteredReports.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
            <ClipboardList className="mx-auto text-slate-300" size={42} />

            <h3 className="mt-4 font-semibold text-slate-800">
              No reports found
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Create a new report or change your filters.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            {filteredReports.map((report) => (
              <div
                key={report.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden hover:shadow-md transition"
              >
                {report.photo && (
                  <img
                    src={report.photo}
                    alt="Progress report"
                    className="w-full h-44 object-cover"
                  />
                )}

                <div className="p-5 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-blue-600 mb-1">
                        {report.id}
                      </p>

                      <h3 className="font-bold text-slate-900 text-base">
                        {report.projectName}
                      </h3>

                      <p className="flex items-center gap-1.5 text-sm text-slate-500 mt-1">
                        <MapPin size={14} />
                        {report.site}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 rounded-full border px-3 py-1 text-xs font-semibold ${statusStyles[report.status]}`}
                    >
                      {report.status}
                    </span>
                  </div>

                  <p className="text-sm text-slate-600 leading-relaxed">
                    {report.workDescription}
                  </p>

                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="font-medium text-slate-600">
                        Work Progress
                      </span>

                      <span className="font-bold text-slate-900">
                        {report.progress} %
                      </span>
                    </div>

                    <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-600 rounded-full transition-all"
                        style={{
                          width: `${report.progress}%`,
                        }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <InfoItem
                      icon={<CalendarDays size={15} />}
                      label="Date"
                      value={report.date}
                    />

                    <InfoItem
                      icon={<Users size={15} />}
                      label="Workers"
                      value={`${report.workers} people`}
                    />

                    <InfoItem
                      icon={<CloudSun size={15} />}
                      label="Weather"
                      value={report.weather}
                    />
                  </div>

                  {report.materialsUsed && (
                    <div className="flex gap-2 text-sm text-slate-600 bg-slate-50 rounded-xl p-3">
                      <Package
                        size={17}
                        className="shrink-0 text-slate-400 mt-0.5"
                      />

                      <div>
                        <p className="text-xs text-slate-400 mb-1">
                          Materials Used
                        </p>

                        {report.materialsUsed}
                      </div>
                    </div>
                  )}

                  {report.challenges && (
                    <div className="flex gap-2 text-sm text-slate-600">
                      <AlertTriangle
                        size={16}
                        className="shrink-0 text-amber-500 mt-0.5"
                      />

                      <p>{report.challenges} </p>
                    </div>
                  )}

                  <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="text-xs text-slate-400">
                      Daily site activity report
                    </span>

                    <div className="flex gap-2">
                      <button
                        onClick={() => openEdit(report)}
                        className="p-2 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition"
                        title="Edit report"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        onClick={() => setDeleteId(report.id)}
                        className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition"
                        title="Delete report"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3 sm:p-5 backdrop-blur-sm">
          <div className="w-full max-w-3xl max-h-[92vh] overflow-y-auto bg-white rounded-2xl shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-5 py-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {editingId ? "Edit Progress Report" : "Create Daily Report"}
                </h2>

                <p className="text-xs text-slate-500 mt-1">
                  Record today's construction activities.
                </p>
              </div>

              <button
                onClick={() => setShowModal(false)}
                className="p-2 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="Project" required>
                  <select
                    required
                    value={form.projectId}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        projectId: e.target.value,
                      }))
                    }
                    className="form-input"
                    disabled={loadingProjects || projects.length === 0}
                  >
                    <option value="">
                      {loadingProjects
                        ? "Loading projects..."
                        : projects.length === 0
                          ? "No projects available"
                          : "Select project"}
                    </option>

                    {projects.map((project) => (
                      <option key={project.id} value={project.id}>
                        {project.name}
                      </option>
                    ))}
                  </select>

                  {!loadingProjects && projects.length === 0 && (
                    <p className="text-xs text-red-500 mt-1">
                      Please create a project first.
                    </p>
                  )}
                </FormField>

                <FormField label="Site / Block" required>
                  <input
                    required
                    value={form.site}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        site: e.target.value,
                      }))
                    }
                    placeholder="e.g. Block A, Floor 3"
                    className="form-input"
                  />
                </FormField>

                <FormField label="Report Date" required>
                  <input
                    required
                    type="date"
                    value={form.date}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        date: e.target.value,
                      }))
                    }
                    className="form-input"
                  />
                </FormField>

                <FormField label="Work Progress (%)" required>
                  <input
                    required
                    type="number"
                    min="0"
                    max="100"
                    value={form.progress}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        progress: e.target.value,
                      }))
                    }
                    className="form-input"
                  />
                </FormField>

                <FormField label="Worker Count" required>
                  <input
                    required
                    type="number"
                    min="0"
                    value={form.workers}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        workers: e.target.value,
                      }))
                    }
                    className="form-input"
                  />
                </FormField>

                <FormField label="Weather">
                  <select
                    value={form.weather}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        weather: e.target.value,
                      }))
                    }
                    className="form-input"
                  >
                    <option>Sunny </option>
                    <option> Cloudy </option>
                    <option> Rainy </option>
                    <option> Windy </option>
                    <option> Stormy </option>
                  </select>
                </FormField>
              </div>

              <FormField label="Work Completed Today" required>
                <textarea
                  required
                  rows={3}
                  value={form.workDescription}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      workDescription: e.target.value,
                    }))
                  }
                  placeholder="Describe today's construction activities..."
                  className="form-input resize-none"
                />
              </FormField>

              <FormField label="Materials Used">
                <textarea
                  rows={2}
                  value={form.materialsUsed}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      materialsUsed: e.target.value,
                    }))
                  }
                  placeholder="Cement: 20 bags, Steel: 100 kg..."
                  className="form-input resize-none"
                />
              </FormField>

              <FormField label="Challenges / Delays">
                <textarea
                  rows={2}
                  value={form.challenges}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      challenges: e.target.value,
                    }))
                  }
                  placeholder="Describe any issues or delays..."
                  className="form-input resize-none"
                />
              </FormField>

              <FormField label="Site Photos">
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handlePhoto(e.target.files?.[0])}
                />

                {form.photo ? (
                  <div className="relative rounded-xl overflow-hidden border border-slate-200">
                    <img
                      src={form.photo}
                      alt="Selected site"
                      className="w-full max-h-56 object-cover"
                    />

                    <button
                      type="button"
                      onClick={() => {
                        setForm((p) => ({
                          ...p,
                          photo: "",
                        }));

                        if (fileRef.current) {
                          fileRef.current.value = "";
                        }
                      }}
                      className="absolute top-2 right-2 bg-white rounded-full p-2 shadow"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="w-full flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 py-7 text-slate-500 hover:border-blue-400 hover:bg-blue-50 transition"
                  >
                    <Upload size={22} />

                    <span className="text-sm font-medium">
                      Upload site photo
                    </span>

                    <span className="text-xs">PNG, JPG up to 5 MB</span>
                  </button>
                )}
              </FormField>

              <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-5 py-3 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={loadingProjects || projects.length === 0}
                  className="px-6 py-3 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 shadow-lg shadow-blue-600/20"
                >
                  {editingId ? "Save Changes" : "Create Report"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteId && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-white rounded-2xl p-6 shadow-2xl">
            <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mb-4">
              <Trash2 size={22} />
            </div>

            <h3 className="text-lg font-bold text-slate-900">
              Delete Report ?
            </h3>

            <p className="text-sm text-slate-500 mt-2">
              This action cannot be undone.
            </p>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setDeleteId(null)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold"
              >
                Cancel
              </button>

              <button
                onClick={handleDelete}
                className="px-4 py-2.5 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-[70] rounded-xl bg-slate-900 text-white px-5 py-3 shadow-xl text-sm flex items-center gap-2">
          <CheckCircle2 size={17} className="text-emerald-400" />
          {toast}
        </div>
      )}
    </div>
  );
}

function StatCard({
  title,
  value,
  subtitle,
  icon,
  color,
}: {
  title: string;
  value: string | number;
  subtitle: string;
  icon: React.ReactNode;
  color: "blue" | "green" | "red" | "purple";
}) {
  const colors = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-emerald-50 text-emerald-600",
    red: "bg-rose-50 text-rose-600",
    purple: "bg-violet-50 text-violet-600",
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div
          className={`w-11 h-11 rounded-xl flex items-center justify-center ${colors[color]}`}
        >
          {icon}
        </div>

        <TrendingUp size={17} className="text-slate-300" />
      </div>

      <p className="text-sm text-slate-500 mt-4"> {title} </p>

      <h3 className="text-2xl font-bold text-slate-900 mt-1">{value}</h3>

      <p className="text-xs text-slate-400 mt-1">{subtitle}</p>
    </div>
  );
}

function InfoItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-2 min-w-0">
      <div className="text-slate-400"> {icon} </div>

      <div className="min-w-0">
        <p className="text-[11px] text-slate-400"> {label} </p>

        <p className="text-xs font-semibold text-slate-700 truncate">{value}</p>
      </div>
    </div>
  );
}

function FormField({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-semibold text-slate-700">
        {label} {required && <span className="text-red-500">* </span>}
      </span>

      {children}
    </label>
  );
}
