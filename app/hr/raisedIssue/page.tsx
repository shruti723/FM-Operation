"use client";

import { useEffect, useMemo, useState } from "react";
import { sites } from "@/lib/siteList";
import {
    AlertTriangle,
    CheckCircle2,
    Clock,
    FileWarning,
    Filter,
    Search,
    Send,
} from "lucide-react";


type Issue = {
    id: string;
    issueNumber: string;
    observedIssue: string;
    presentState: string | null;
    conveyedToSupervisor: boolean;
    supervisorAction: string | null;
    supervisorCutoffDate: string | null;
    conveyedToHeadOffice: boolean;
    headOfficeAction: string | null;
    headOfficeCutoffDate: string | null;
    issueResolved: boolean;
    resolutionRemark: string | null;
    resolutionDate: string | null;
    currentStatus: string;
    createdAt: string;
    siteName: string;
    createdBy: {
        id: string;
        name: string;
        role: string;
    };
};




function getPendingDays(date: string) {
    const created = new Date(date).getTime();
    const now = new Date().getTime();
    return Math.floor((now - created) / (1000 * 60 * 60 * 24));
}

function statusLabel(status: string) {
    if (status === "SUPERVISOR_NOTIFIED") return "Supervisor Notified";
    if (status === "HEAD_OFFICE_NOTIFIED") return "Head Office Notified";
    if (status === "RESOLVED") return "Resolved";

    return "Pending";
}

function statusClass(status: string) {
    if (status === "RESOLVED") return "bg-green-100 text-green-700";
    if (status === "HEAD_OFFICE_NOTIFIED") return "bg-purple-100 text-purple-700";
    if (status === "SUPERVISOR_NOTIFIED") return "bg-blue-100 text-blue-700";
    return "bg-yellow-100 text-yellow-700";
}

export default function FmRaisedIssuesPage() {
    const [issues, setIssues] = useState<Issue[]>([]);
    const [loading, setLoading] = useState(false);
    const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null)
    const [openView, setOpenView] = useState(false)
    const [search, setSearch] = useState("");
    const [siteFilter, setSiteFilter] = useState("ALL");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [presentStateFilter, setPresentStateFilter] = useState("ALL");
    const [loggedInUser, setLoggedInUser] = useState<any>(null)
    const [pending3DaysFilter, setPending3DaysFilter] = useState(false)
    const [currentPage, setCurrentPage] = useState(1)

    const ITEMS_PER_PAGE = 15
    useEffect(() => {
        const user = sessionStorage.getItem("user")

        if (user) {
            setLoggedInUser(JSON.parse(user))
        }
    }, [])
    const [form, setForm] = useState({
        siteName: "",
        observedIssue: "",
        presentState: "YES",

        conveyedToSupervisor: "NO",
        supervisorAction: "",
        supervisorCutoffDate: "",

        conveyedToHeadOffice: "NO",
        headOfficeAction: "",
        headOfficeCutoffDate: "",

        issueResolved: "NO",
        resolutionRemark: "",
    });
    const [editMode, setEditMode] = useState(false)

    const [editForm, setEditForm] = useState<any>({
        siteName: "",
        observedIssue: "",
        conveyedToSupervisor: false,
        supervisorAction: "",
        supervisorCutoffDate: "",
        conveyedToHeadOffice: false,
        headOfficeAction: "",
        headOfficeCutoffDate: "",
        issueResolved: false,
        resolutionRemark: "",
    })
    const totalPages = Math.ceil(issues.length / ITEMS_PER_PAGE)

    const paginatedIssues = issues.slice(
        (currentPage - 1) * ITEMS_PER_PAGE,
        currentPage * ITEMS_PER_PAGE
    )
    async function fetchIssues() {
        setLoading(true);

        const params = new URLSearchParams({
            search,
            siteName: siteFilter,
            status: statusFilter,
            presentState: presentStateFilter,
            pending3Days: pending3DaysFilter ? "YES" : "NO",
            createdById: loggedInUser?.id || "",
        });

        const res = await fetch(`/api/raised-issues?${params.toString()}`, { cache: "no-store" });
        const data = await res.json();

        if (data.success) setIssues(data.issues);
        setLoading(false);
    }
    async function handleUpdateIssue() {

        if (!selectedIssue) return

        const payload = {
            ...editForm,
            updatedById: loggedInUser?.id,
        }

        const res = await fetch(
            `/api/raised-issues/${selectedIssue.id}`,
            {
                cache: "no-store",
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            }
        )

        const data = await res.json()

        if (!data.success) {
            alert(data.message || "Failed to update issue")
            return
        }

        alert("Issue updated successfully")

        setEditMode(false)

        fetchIssues()

        setSelectedIssue(data.issue)
    }

    function Detail({
        label,
        value,
    }: {
        label: string;
        value?: string | null;
    }) {
        return (
            <div>
                <p className="text-xs text-slate-500">
                    {label}
                </p>

                <p className="font-semibold">
                    {value || "-"}
                </p>
            </div>
        );
    }

    useEffect(() => {

        if (!loggedInUser?.id) return

        fetchIssues()

    }, [
        loggedInUser,
        search,
        siteFilter,
        statusFilter,
        presentStateFilter,
        pending3DaysFilter,
    ])

    const stats = useMemo(() => {
        return {
            total: issues.length,
            pending: issues.filter((i) => i.currentStatus === "PENDING").length,
            supervisor: issues.filter((i) => i.conveyedToSupervisor).length,
            headOffice: issues.filter((i) => i.conveyedToHeadOffice).length,
            resolved: issues.filter((i) => i.issueResolved).length,
            pendingMoreThan3Days: issues.filter(
                (i) => !i.issueResolved && getPendingDays(i.createdAt) > 3
            ).length,
        };
    }, [issues]);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();

        if (!form.siteName || !form.observedIssue || !loggedInUser?.id) {
            if (!loggedInUser?.id) {
                alert("User not logged in")
                return
            }

            if (!form.siteName) {
                alert("Please select site")
                return
            }

            if (!form.observedIssue) {
                alert("Please write observed issue")
                return
            }
            return;
        }

        const payload = {
            siteName: form.siteName,
            observedIssue: form.observedIssue,
            presentState: form.presentState,

            conveyedToSupervisor:
                form.conveyedToSupervisor === "YES",

            supervisorAction: form.supervisorAction,

            supervisorCutoffDate:
                form.supervisorCutoffDate || null,

            conveyedToHeadOffice:
                form.conveyedToHeadOffice === "YES",

            headOfficeAction: form.headOfficeAction,

            headOfficeCutoffDate:
                form.headOfficeCutoffDate || null,

            issueResolved:
                form.issueResolved === "YES",

            resolutionRemark: form.resolutionRemark,

            createdById: loggedInUser?.id,
        };

        const res = await fetch("/api/raised-issues", {
            cache: "no-store",
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(payload),
        });

        const data = await res.json();

        if (!data.success) {
            alert(data.message || "Something went wrong");
            return;
        }

        setForm({
            siteName: "",
            observedIssue: "",
            presentState: "YES",
            conveyedToSupervisor: "NO",
            supervisorAction: "",
            supervisorCutoffDate: "",
            conveyedToHeadOffice: "NO",
            headOfficeAction: "",
            headOfficeCutoffDate: "",
            issueResolved: "NO",
            resolutionRemark: "",
        });

        alert("Issue submitted successfully")

        fetchIssues();
    }

    return (
        <div className="min-h-screen bg-slate-50 p-6 text-slate-900">
            <div className="w-full space-y-6">
                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                    <div>
                        <h1 className="text-3xl font-bold">FM Raised Issues</h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Manage and track facility maintenance issues across sites
                        </p>
                    </div>

                </div>

                <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-6">
                    <StatCard title="Total Issues" value={stats.total} icon={<FileWarning />} />
                    <StatCard title="Pending Issues" value={stats.pending} icon={<Clock />} />
                    <StatCard title="Conveyed to Supervisor" value={stats.supervisor} icon={<Send />} />
                    <StatCard title="Conveyed to HO Manager" value={stats.headOffice} icon={<AlertTriangle />} />
                    <StatCard title="Issues Resolved" value={stats.resolved} icon={<CheckCircle2 />} />
                    <StatCard
                        title="Pending > 3 Days"
                        value={stats.pendingMoreThan3Days}
                        danger
                        icon={<AlertTriangle />}
                    />
                </div>

                <div className="grid gap-8">
                    <form onSubmit={handleSubmit} className="rounded-2xl border bg-white p-6 shadow-sm">
                        <h2 className="mb-1 text-xl font-semibold">Report New Issue</h2>
                        <p className="mb-6 text-sm text-slate-500">
                            Fill issue details and escalation status
                        </p>



                        <div className="grid gap-4 md:grid-cols-2">

                            {/* Site Name */}
                            <div>
                                <label className="mb-1 block text-sm font-medium">
                                    Site Name
                                </label>

                                <select
                                    value={form.siteName}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            siteName: e.target.value,
                                        })
                                    }
                                    className="w-full rounded-lg border px-3 py-2 text-sm"
                                >
                                    <option value="">Select site</option>

                                    {sites.map((site) => (
                                        <option key={site} value={site}>
                                            {site}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Issue Observed */}
                            <div>
                                <label className="mb-1 block text-sm font-medium">
                                    Issue Observed
                                </label>

                                <textarea
                                    value={form.observedIssue}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            observedIssue: e.target.value,
                                        })
                                    }
                                    placeholder="Write observed issue..."
                                    rows={3}
                                    className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-100"
                                />
                            </div>
                        </div>

                        <SectionTitle title="Conveyed To Site Supervisor" />

                        <div className="grid gap-4 md:grid-cols-2">

                            {/* Left Side */}
                            <div className="space-y-4">

                                <SelectYesNo
                                    label="Conveyed?"
                                    value={form.conveyedToSupervisor}
                                    onChange={(v) =>
                                        setForm({
                                            ...form,
                                            conveyedToSupervisor: v,
                                        })
                                    }
                                />

                                <Input
                                    label="Cutoff Date"
                                    type="date"
                                    value={form.supervisorCutoffDate}
                                    onChange={(v) =>
                                        setForm({
                                            ...form,
                                            supervisorCutoffDate: v,
                                        })
                                    }
                                />
                            </div>

                            {/* Right Side */}
                            <div>
                                <label className="mb-1 block text-sm font-medium">
                                    Next Action
                                </label>

                                <textarea
                                    value={form.supervisorAction}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            supervisorAction: e.target.value,
                                        })
                                    }
                                    placeholder="Write next action for site supervisor..."
                                    rows={5}
                                    className="w-full rounded-lg border px-3 py-2 text-sm"
                                />
                            </div>
                        </div>

                        <SectionTitle title="Conveyed To HO Manager" />

                        <div className="grid gap-4 md:grid-cols-2">

                            {/* Left Side */}
                            <div className="space-y-4">

                                <SelectYesNo
                                    label="Conveyed?"
                                    value={form.conveyedToHeadOffice}
                                    onChange={(v) =>
                                        setForm({
                                            ...form,
                                            conveyedToHeadOffice: v,
                                        })
                                    }
                                />

                                <Input
                                    label="Cutoff Date"
                                    type="date"
                                    value={form.headOfficeCutoffDate}
                                    onChange={(v) =>
                                        setForm({
                                            ...form,
                                            headOfficeCutoffDate: v,
                                        })
                                    }
                                />
                            </div>

                            {/* Right Side */}
                            <div>
                                <label className="mb-1 block text-sm font-medium">
                                    Next Action
                                </label>

                                <textarea
                                    value={form.headOfficeAction}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            headOfficeAction: e.target.value,
                                        })
                                    }
                                    placeholder="Write next action for head office..."
                                    rows={5}
                                    className="w-full rounded-lg border px-3 py-2 text-sm"
                                />
                            </div>
                        </div>

                        <SectionTitle title="Issue Resolved" />

                        <div className="grid gap-4 md:grid-cols-2">

                            <SelectYesNo
                                label="Resolved?"
                                value={form.issueResolved}
                                onChange={(v) =>
                                    setForm({
                                        ...form,
                                        issueResolved: v,
                                    })
                                }
                            />

                            <div>
                                <label className="mb-1 block text-sm font-medium">
                                    Resolution Remark
                                </label>

                                <textarea
                                    value={form.resolutionRemark}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            resolutionRemark: e.target.value,
                                        })
                                    }
                                    placeholder="Write resolution remark..."
                                    rows={3}
                                    className="w-full rounded-lg border px-3 py-2 text-sm"
                                />
                            </div>
                        </div>














                        <div className="mt-6 flex gap-3">
                            <button
                                type="submit"
                                className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                            >
                                Submit Issue
                            </button>

                            <button
                                type="button"
                                onClick={() =>
                                    setForm({
                                        siteName: "",
                                        observedIssue: "",
                                        presentState: "YES",
                                        conveyedToSupervisor: "NO",
                                        supervisorAction: "",
                                        supervisorCutoffDate: "",
                                        conveyedToHeadOffice: "NO",
                                        headOfficeAction: "",
                                        headOfficeCutoffDate: "",
                                        issueResolved: "NO",
                                        resolutionRemark: "",
                                    })
                                }
                                className="rounded-lg border px-5 py-2 text-sm font-semibold"
                            >
                                Reset
                            </button>
                        </div>
                    </form>

                </div>

                <div className="rounded-2xl border bg-white p-5 shadow-sm">
                    <div className="mb-4 flex items-center justify-between">
                        <h2 className="font-semibold">Advanced Filters</h2>
                        <button
                            onClick={() => {
                                setSearch("");
                                setSiteFilter("ALL");
                                setStatusFilter("ALL");
                                setPresentStateFilter("ALL");
                                setPending3DaysFilter(false);
                            }}
                            className="text-sm text-slate-500 hover:text-slate-900"
                        >
                            Reset
                        </button>
                    </div>

                    <div className="grid gap-3 md:grid-cols-4">
                        <div className="relative">
                            <Search className="absolute left-3 top-3 text-slate-400" size={16} />
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search issues..."
                                className="w-full rounded-lg border px-9 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-100"
                            />
                        </div>

                        <select
                            value={siteFilter}
                            onChange={(e) => setSiteFilter(e.target.value)}
                            className="rounded-lg border px-3 py-2 text-sm"
                        >
                            <option value="ALL">All Sites</option>
                            {sites.map((site) => (
                                <option key={site} value={site}>
                                    {site}
                                </option>
                            ))}
                        </select>

                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="rounded-lg border px-3 py-2 text-sm"
                        >
                            <option value="ALL">All Status</option>

                            <option value="SUPERVISOR_NOTIFIED">Supervisor Notified</option>
                            <option value="HEAD_OFFICE_NOTIFIED">Head Office Notified</option>
                            <option value="RESOLVED">Resolved</option>

                        </select>
                        <div
                            onClick={() =>
                                setPending3DaysFilter(!pending3DaysFilter)
                            }
                            className={`flex cursor-pointer items-center justify-between rounded-lg border px-4 py-2 text-sm transition-all
        ${pending3DaysFilter
                                    ? "border-red-500 bg-red-50 text-red-600"
                                    : "bg-white hover:bg-slate-50"
                                }`}
                        >
                            <span>Pending &gt; 3 Days</span>

                            <AlertTriangle size={16} />
                        </div>


                    </div>
                </div>

                <div className="rounded-2xl border bg-white p-6 shadow-sm">
                    <div className="mb-4 flex items-center justify-between">
                        <h2 className="text-xl font-semibold">Submitted Issues</h2>
                        <div className="flex items-center gap-2 text-sm text-slate-500">
                            <Filter size={16} />
                            {loading ? "Loading..." : `${issues.length} records`}
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1100px] text-left text-sm">
                            <thead className="bg-slate-100 text-slate-600">
                                <tr>
                                    <th className="px-4 py-3">Sr</th>
                                    <th className="px-4 py-3">Issue No</th>
                                    <th className="px-4 py-3">Date</th>
                                    <th className="px-4 py-3">Site</th>

                                    <th className="px-4 py-3">Supervisor</th>
                                    <th className="px-4 py-3">Head Office</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3">Pending Days</th>

                                    <th className="px-4 py-3">Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {paginatedIssues.map((issue, index) => {
                                    const pendingDays = getPendingDays(issue.createdAt);
                                    const danger = !issue.issueResolved && pendingDays > 3;

                                    return (
                                        <tr
                                            key={issue.id}
                                            className={`border-b hover:bg-slate-50 ${danger ? "bg-red-50" : ""
                                                }`}
                                        >
                                            <td className="px-4 py-3">{(currentPage - 1) * ITEMS_PER_PAGE + index + 1}</td>
                                            <td className="px-4 py-3 font-semibold text-blue-600">
                                                {issue.issueNumber}
                                            </td>
                                            <td className="px-4 py-3">
                                                {new Date(issue.createdAt).toLocaleDateString()}
                                            </td>

                                            <td className="px-4 py-3">
                                                {issue.siteName}
                                            </td>

                                            <td className="px-4 py-3">
                                                {issue.conveyedToSupervisor ? "Yes" : "No"}
                                            </td>
                                            <td className="px-4 py-3">
                                                {issue.conveyedToHeadOffice ? "Yes" : "No"}
                                            </td>
                                            <td className="px-4 py-3">
                                                <span
                                                    className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClass(
                                                        issue.currentStatus
                                                    )}`}
                                                >
                                                    {statusLabel(issue.currentStatus)}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className={danger ? "font-bold text-red-600" : ""}>
                                                    {pendingDays}
                                                </span>
                                            </td>

                                            <td className="px-4 py-3">
                                                <button
                                                    onClick={() => {
                                                        setSelectedIssue(issue)

                                                        setEditForm({
                                                            siteName: issue.siteName || "",
                                                            observedIssue: issue.observedIssue || "",

                                                            conveyedToSupervisor: issue.conveyedToSupervisor,

                                                            supervisorAction: issue.supervisorAction || "",

                                                            supervisorCutoffDate: issue.supervisorCutoffDate
                                                                ? issue.supervisorCutoffDate.split("T")[0]
                                                                : "",

                                                            conveyedToHeadOffice: issue.conveyedToHeadOffice,

                                                            headOfficeAction: issue.headOfficeAction || "",

                                                            headOfficeCutoffDate: issue.headOfficeCutoffDate
                                                                ? issue.headOfficeCutoffDate.split("T")[0]
                                                                : "",

                                                            issueResolved: issue.issueResolved,

                                                            resolutionRemark: issue.resolutionRemark || "",
                                                        })

                                                        setEditMode(false)
                                                        setOpenView(true)
                                                    }}
                                                    className="rounded bg-blue-500 px-3 py-1 text-white hover:bg-blue-600"
                                                >
                                                    View
                                                </button>
                                            </td>
                                        </tr>

                                    );
                                })}
                            </tbody>
                        </table>
                        <div className="mt-4 flex items-center justify-between">

                            {/* Left Side */}
                            <p className="text-sm text-slate-500">
                                Page {currentPage} of {totalPages || 1}
                            </p>

                            {/* Right Side */}
                            <div className="flex gap-2">

                                <button
                                    onClick={() =>
                                        setCurrentPage((prev) =>
                                            Math.max(prev - 1, 1)
                                        )
                                    }
                                    disabled={currentPage === 1}
                                    className="rounded-lg border px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    Prev
                                </button>

                                <button
                                    onClick={() =>
                                        setCurrentPage((prev) =>
                                            Math.min(prev + 1, totalPages)
                                        )
                                    }
                                    disabled={currentPage === totalPages}
                                    className="rounded-lg border px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    Next
                                </button>

                            </div>
                        </div>


                        {issues.length === 0 && (
                            <div className="py-10 text-center text-sm text-slate-500">
                                No raised issues found.
                            </div>
                        )}
                    </div>
                </div>
                {openView && selectedIssue && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
                        <div className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-2xl bg-white p-6">

                            <div className="mb-4 flex items-center justify-between">

                                <h2 className="text-2xl font-bold">
                                    Issue Details
                                </h2>

                                <div className="flex items-center gap-2">

                                    {editMode ? (
                                        <>
                                            <button
                                                onClick={() => setEditMode(false)}
                                                className="rounded-lg bg-blue-600 px-4 py-2 text-white"
                                            >
                                                Cancel
                                            </button>

                                            <button
                                                onClick={handleUpdateIssue}
                                                className="rounded-lg bg-green-600 px-4 py-2 text-white hover:bg-green-700"
                                            >
                                                Save Changes
                                            </button>
                                        </>
                                    ) : (
                                        <button
                                            onClick={() => setEditMode(true)}
                                            className="rounded-lg bg-blue-600 px-4 py-2 text-white"
                                        >
                                            Edit
                                        </button>
                                    )}

                                    <button
                                        onClick={() => setOpenView(false)}
                                        className="rounded-lg border px-4 py-2"
                                    >
                                        Close
                                    </button>
                                </div>
                            </div>
                            <div className="grid gap-5 md:grid-cols-3">

                                <Detail
                                    label="Issue Number"
                                    value={selectedIssue.issueNumber}
                                />

                                <Detail
                                    label="Site"
                                    value={selectedIssue.siteName}
                                />

                                <Detail
                                    label="Created Date"
                                    value={new Date(selectedIssue.createdAt).toLocaleString()}
                                />



                                <div>
                                    <label className="text-xs text-slate-500">
                                        Conveyed To Supervisor
                                    </label>

                                    {editMode ? (

                                        <select
                                            value={
                                                editForm.conveyedToSupervisor
                                                    ? "YES"
                                                    : "NO"
                                            }
                                            onChange={(e) =>
                                                setEditForm({
                                                    ...editForm,
                                                    conveyedToSupervisor:
                                                        e.target.value === "YES",
                                                })
                                            }
                                            className="mt-1 w-full rounded-lg border p-2 text-sm"
                                        >
                                            <option value="YES">Yes</option>
                                            <option value="NO">No</option>
                                        </select>

                                    ) : (

                                        <p className="font-semibold">
                                            {selectedIssue.conveyedToSupervisor ? "Yes" : "No"}
                                        </p>

                                    )}
                                </div>

                                <div>
                                    <label className="text-xs text-slate-500">
                                        Supervisor Action
                                    </label>

                                    {editMode ? (

                                        <textarea
                                            value={editForm.supervisorAction}
                                            onChange={(e) =>
                                                setEditForm({
                                                    ...editForm,
                                                    supervisorAction: e.target.value,
                                                })
                                            }
                                            rows={3}
                                            className="mt-1 w-full rounded-lg border p-2 text-sm"
                                        />

                                    ) : (

                                        <p className="font-semibold">
                                            {selectedIssue.supervisorAction || "-"}
                                        </p>

                                    )}
                                </div>

                                <div>
                                    <label className="text-xs text-slate-500">
                                        Supervisor Cutoff Date
                                    </label>

                                    {editMode ? (

                                        <input
                                            type="date"
                                            value={
                                                editForm.supervisorCutoffDate
                                                    ? editForm.supervisorCutoffDate.split("T")[0]
                                                    : ""
                                            }
                                            onChange={(e) =>
                                                setEditForm({
                                                    ...editForm,
                                                    supervisorCutoffDate: e.target.value,
                                                })
                                            }
                                            className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
                                        />

                                    ) : (

                                        <p className="font-semibold">
                                            {
                                                selectedIssue.supervisorCutoffDate
                                                    ? new Date(
                                                        selectedIssue.supervisorCutoffDate
                                                    ).toLocaleDateString()
                                                    : "-"
                                            }
                                        </p>

                                    )}
                                </div>

                                <div>
                                    <label className="text-xs text-slate-500">
                                        Conveyed To HO Manager
                                    </label>

                                    {editMode ? (

                                        <select
                                            value={
                                                editForm.conveyedToHeadOffice
                                                    ? "YES"
                                                    : "NO"
                                            }
                                            onChange={(e) =>
                                                setEditForm({
                                                    ...editForm,
                                                    conveyedToHeadOffice:
                                                        e.target.value === "YES",
                                                })
                                            }
                                            className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
                                        >
                                            <option value="YES">Yes</option>
                                            <option value="NO">No</option>
                                        </select>

                                    ) : (

                                        <p className="font-semibold">
                                            {
                                                selectedIssue.conveyedToHeadOffice
                                                    ? "Yes"
                                                    : "No"
                                            }
                                        </p>

                                    )}
                                </div>
                                <div>
                                    <label className="text-xs text-slate-500">
                                        Head Office Action
                                    </label>

                                    {editMode ? (

                                        <textarea
                                            value={editForm.headOfficeAction}
                                            onChange={(e) =>
                                                setEditForm({
                                                    ...editForm,
                                                    headOfficeAction: e.target.value,
                                                })
                                            }
                                            rows={3}
                                            className="mt-1 w-full rounded-lg border p-2 text-sm"
                                        />

                                    ) : (

                                        <p className="font-semibold">
                                            {selectedIssue.headOfficeAction || "-"}
                                        </p>

                                    )}
                                </div>

                                <div>
                                    <label className="text-xs text-slate-500">
                                        Head Office Cutoff Date
                                    </label>

                                    {editMode ? (

                                        <input
                                            type="date"
                                            value={editForm.headOfficeCutoffDate}
                                            onChange={(e) =>
                                                setEditForm({
                                                    ...editForm,
                                                    headOfficeCutoffDate: e.target.value,
                                                })
                                            }
                                            className="mt-1 w-full rounded-lg border p-2 text-sm"
                                        />

                                    ) : (

                                        <p className="font-semibold">
                                            {selectedIssue.headOfficeCutoffDate
                                                ? new Date(
                                                    selectedIssue.headOfficeCutoffDate
                                                ).toLocaleDateString()
                                                : "-"}
                                        </p>

                                    )}
                                </div>

                                <div>
                                    <label className="text-xs text-slate-500">
                                        Issue Resolved
                                    </label>

                                    {editMode ? (

                                        <select
                                            value={
                                                editForm.issueResolved
                                                    ? "YES"
                                                    : "NO"
                                            }
                                            onChange={(e) =>
                                                setEditForm({
                                                    ...editForm,
                                                    issueResolved:
                                                        e.target.value === "YES",
                                                })
                                            }
                                            className="mt-1 w-full rounded-lg border p-2 text-sm"
                                        >
                                            <option value="YES">Yes</option>
                                            <option value="NO">No</option>
                                        </select>

                                    ) : (

                                        <p className="font-semibold">
                                            {selectedIssue.issueResolved ? "Yes" : "No"}
                                        </p>

                                    )}
                                </div>



                            </div>

                            <div className="mt-6">
                                <label className="mb-2 block font-semibold">
                                    Observed Issue
                                </label>

                                {editMode ? (

                                    <textarea
                                        value={editForm.observedIssue}
                                        onChange={(e) =>
                                            setEditForm({
                                                ...editForm,
                                                observedIssue: e.target.value,
                                            })
                                        }
                                        rows={5}
                                        className="w-full rounded-lg border p-3 text-sm"
                                    />

                                ) : (

                                    <div className="rounded-lg bg-slate-100 p-4 text-sm">
                                        {selectedIssue.observedIssue}
                                    </div>

                                )}
                            </div>

                            <div className="mt-6">
                                <label className="mb-2 block font-semibold">
                                    Resolution Remark
                                </label>

                                {editMode ? (

                                    <textarea
                                        value={editForm.resolutionRemark}
                                        onChange={(e) =>
                                            setEditForm({
                                                ...editForm,
                                                resolutionRemark: e.target.value,
                                            })
                                        }
                                        rows={4}
                                        className="w-full rounded-lg border p-3 text-sm"
                                    />

                                ) : (

                                    <div className="rounded-lg bg-slate-100 p-4 text-sm">
                                        {selectedIssue.resolutionRemark || "-"}
                                    </div>

                                )}
                            </div>


                        </div>
                    </div>
                )}
            </div>

        </div>
    );
}

function StatCard({
    title,
    value,
    icon,
    danger,
}: {
    title: string;
    value: number;
    icon: React.ReactNode;
    danger?: boolean;
}) {
    return (
        <div
            className={`rounded-2xl border bg-white p-5 shadow-sm ${danger ? "border-red-200" : ""
                }`}
        >
            <div className="mb-4 flex items-center justify-between">
                <p className="text-sm text-slate-500">{title}</p>
                <div className={danger ? "text-red-500" : "text-blue-500"}>{icon}</div>
            </div>
            <p className="text-2xl font-bold">{value}</p>
        </div>
    );
}

function Input({
    label,
    value,
    onChange,
    type = "text",
    readOnly,
}: {
    label: string;
    value: string;
    onChange?: (value: string) => void;
    type?: string;
    readOnly?: boolean;
}) {
    return (
        <div>
            <label className="mb-1 block text-sm font-medium">{label}</label>
            <input
                type={type}
                value={value}
                readOnly={readOnly}
                onChange={(e) => onChange?.(e.target.value)}
                className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
            />
        </div>
    );
}

function SelectYesNo({
    label,
    value,
    onChange,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
}) {
    return (
        <div>
            <label className="mb-1 block text-sm font-medium">{label}</label>
            <select
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="w-full rounded-lg border px-3 py-2 text-sm"
            >
                <option value="YES">Yes</option>
                <option value="NO">No</option>
            </select>
        </div>
    );
}

function SectionTitle({ title }: { title: string }) {
    return (
        <div className="my-6 border-t pt-5">
            <h3 className="font-semibold text-slate-800">{title}</h3>
        </div>
    );
}

function Metric({
    label,
    value,
    danger,
}: {
    label: string;
    value: number;
    danger?: boolean;
}) {
    return (
        <div className="flex items-center justify-between border-b py-3 last:border-0">
            <span className="text-sm text-slate-500">{label}</span>
            <span className={`font-bold ${danger ? "text-red-600" : "text-slate-900"}`}>
                {value}
            </span>
        </div>
    );
}