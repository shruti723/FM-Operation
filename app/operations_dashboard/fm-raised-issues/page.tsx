"use client";

import {
    useEffect,
    useMemo,
    useState,
} from "react";

import {
    AlertTriangle,
    CheckCircle2,
    ClipboardList,
    ShieldAlert,
    UserCheck,
    Clock3,
    Search,
    Eye,
    X,
    Filter,
} from "lucide-react";

const PAGE_SIZE = 15;

export default function AdminFmRaisedIssuesPage() {

    const [loading, setLoading] =
        useState(true);

    const [data, setData] =
        useState<any>(null);

    const [selectedIssue, setSelectedIssue] =
        useState<any>(null);

    const [openView, setOpenView] =
        useState(false);



    /* ================= FILTER STATES ================= */

    const [search, setSearch] =
        useState("");

    const [statusFilter, setStatusFilter] =
        useState("ALL");

    const [siteFilter, setSiteFilter] =
        useState("ALL");

    const [supervisorFilter, setSupervisorFilter] =
        useState("ALL");

    const [pending3DaysFilter, setPending3DaysFilter] =
        useState("ALL");

    const [fromDate, setFromDate] =
        useState("");

    const [toDate, setToDate] =
        useState("");

    const [page, setPage] =
        useState(1);

    /* ================= FETCH ================= */

    async function fetchIssues() {

        try {

            setLoading(true);

            const res =
                await fetch(
                    "/api/checklist/fm-raised-issues"
                );

            const json =
                await res.json();

            setData(json);

        } catch (error) {

            console.error(error);

        } finally {

            setLoading(false);
        }
    }

    useEffect(() => {
        fetchIssues();
    }, []);

    /* ================= FILTERED DATA ================= */

    const filteredIssues =
        useMemo(() => {

            if (!data?.issues)
                return [];

            return data.issues.filter(
                (issue: any) => {

                    const matchesSearch =
                        search === "" ||
                        issue.issueNumber
                            ?.toLowerCase()
                            .includes(
                                search.toLowerCase()
                            ) ||
                        issue.siteName
                            ?.toLowerCase()
                            .includes(
                                search.toLowerCase()
                            );

                    const matchesStatus =
                        statusFilter ===
                            "ALL"
                            ? true
                            : issue.currentStatus ===
                            statusFilter;

                    const matchesSite =
                        siteFilter === "ALL"
                            ? true
                            : issue.siteName ===
                            siteFilter;

                    const matchesSupervisor =
                        supervisorFilter ===
                            "ALL"
                            ? true
                            : issue.createdBy
                                ?.name ===
                            supervisorFilter;

                    const issueDays =
                        Math.floor(
                            (Date.now() -
                                new Date(
                                    issue.createdAt
                                ).getTime()) /
                            (1000 *
                                60 *
                                60 *
                                24)
                        );

                    const isPending =
                        issue.currentStatus !== "RESOLVED";

                    const matchesPending3Days =
                        pending3DaysFilter === "ALL"
                            ? true
                            : pending3DaysFilter === "YES"
                                ? isPending && issueDays > 3
                                : isPending && issueDays <= 3;

                    const issueDate =
                        new Date(issue.createdAt);

                    const matchesFromDate =
                        fromDate
                            ? issueDate >=
                            new Date(fromDate)
                            : true;

                    const matchesToDate =
                        toDate
                            ? issueDate <=
                            new Date(toDate)
                            : true;

                    return (
                        matchesSearch &&
                        matchesStatus &&
                        matchesSite &&
                        matchesSupervisor &&
                        matchesPending3Days &&
                        matchesFromDate &&
                        matchesToDate
                    );
                }
            );

        }, [
            data,
            search,
            statusFilter,
            siteFilter,
            supervisorFilter,
            pending3DaysFilter,
            fromDate,
            toDate
        ]);

    /* ================= PAGINATION ================= */

    const totalPages =
        Math.ceil(
            filteredIssues.length /
            PAGE_SIZE
        );

    const paginatedIssues =
        filteredIssues.slice(
            (page - 1) * PAGE_SIZE,
            page * PAGE_SIZE
        );

    /* ================= FILTER OPTIONS ================= */

    const uniqueSites = [
        ...new Set(
            (data?.issues || []).map(
                (x: any) => x.siteName
            )
        ),
    ];

    const uniqueSupervisors = [
        ...new Set(
            (data?.issues || []).map(
                (x: any) =>
                    x.createdBy?.name
            )
        ),
    ];

    const metrics =
        data?.metrics;

    /* ================= RESET FILTERS ================= */

    function resetFilters() {

        setSearch("");

        setStatusFilter("ALL");

        setSiteFilter("ALL");

        setSupervisorFilter("ALL");

        setPending3DaysFilter("ALL");

        setFromDate("");

        setToDate("");

        setPage(1);
    }


    return (
        <div className="p-4 sm:p-6 bg-slate-50 min-h-screen">

            {/* HEADER */}

            <div className="mb-8">

                <h1 className="text-2xl sm:text-4xl font-bold text-slate-900">
                    FM Raised Issues
                </h1>
            </div>

            {/* METRICS */}

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-6 gap-4 sm:gap-5 mb-8">

                <MetricCard
                    title="Total Issues"
                    value={
                        metrics?.totalIssues || 0
                    }
                    icon={<ClipboardList />}
                />

                <MetricCard
                    title="Pending Issues"
                    value={
                        metrics?.pendingIssues || 0
                    }
                    icon={<Clock3 />}
                />

                <MetricCard
                    title="Conveyed ToSupervisor"
                    value={
                        metrics?.supervisorNotified || 0
                    }
                    icon={<UserCheck />}
                />

                <MetricCard
                    title="Conveyed To HO Manager"
                    value={
                        metrics?.hoNotified || 0
                    }
                    icon={<ShieldAlert />}
                />

                <MetricCard
                    title="Resolved Issues"
                    value={
                        metrics?.resolvedIssues || 0
                    }
                    icon={<CheckCircle2 />}
                />

                <MetricCard
                    title="Pending > 3 Days"
                    value={
                        metrics?.pending3DaysCount || 0
                    }
                    icon={<AlertTriangle />}
                    danger
                />
            </div>

            {/* FILTERS */}

            <div className="bg-white rounded-3xl border border-slate-200 p-5 mb-6">

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">

                    <div className="flex items-center gap-2">

                        <Filter
                            size={18}
                            className="text-slate-500"
                        />

                        <h2 className="font-semibold text-lg">
                            Filters
                        </h2>
                    </div>

                    <button
                        onClick={resetFilters}
                        className="
                px-4 py-2
                rounded-xl
                border border-red-200
                text-red-600
                hover:bg-red-50
                transition-all
                text-sm
                font-medium
            "
                    >
                        Remove Filters
                    </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-7 gap-4">

                    {/* SEARCH */}

                    <div className="relative">

                        <Search
                            size={18}
                            className="absolute left-4 top-4 text-slate-400"
                        />

                        <input
                            value={search}
                            onChange={(e) =>
                                setSearch(
                                    e.target.value
                                )
                            }
                            placeholder="Search issue no or site..."
                            className="w-full h-12 pl-11 rounded-2xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    {/* STATUS */}

                    <select
                        value={statusFilter}
                        onChange={(e) =>
                            setStatusFilter(
                                e.target.value
                            )
                        }
                        className="h-12 rounded-2xl border border-slate-200 px-4"
                    >
                        <option value="ALL">
                            All Status
                        </option>

                        <option value="PENDING">
                            Pending
                        </option>

                        <option value="SUPERVISOR_NOTIFIED">
                            Supervisor
                        </option>

                        <option value="HEAD_OFFICE_NOTIFIED">
                            HO Manager
                        </option>

                        <option value="RESOLVED">
                            Resolved
                        </option>
                    </select>

                    {/* SITE */}

                    <select
                        value={siteFilter}
                        onChange={(e) =>
                            setSiteFilter(
                                e.target.value
                            )
                        }
                        className="h-12 rounded-2xl border border-slate-200 px-4"
                    >
                        <option value="ALL">
                            All Sites
                        </option>

                        {uniqueSites.map(
                            (site: any) => (
                                <option
                                    key={site}
                                    value={site}
                                >
                                    {site}
                                </option>
                            )
                        )}
                    </select>

                    {/* SUPERVISOR */}

                    <select
                        value={supervisorFilter}
                        onChange={(e) =>
                            setSupervisorFilter(
                                e.target.value
                            )
                        }
                        className="h-12 rounded-2xl border border-slate-200 px-4"
                    >
                        <option value="ALL">
                            Role
                        </option>

                        {uniqueSupervisors.map(
                            (
                                supervisor: any
                            ) => (
                                <option
                                    key={
                                        supervisor
                                    }
                                    value={
                                        supervisor
                                    }
                                >
                                    {
                                        supervisor
                                    }
                                </option>
                            )
                        )}
                    </select>

                    {/* PENDING > 3 DAYS */}

                    <select
                        value={pending3DaysFilter}
                        onChange={(e) =>
                            setPending3DaysFilter(
                                e.target.value
                            )
                        }
                        className="h-12 rounded-2xl border border-slate-200 px-4"
                    >
                        <option value="ALL">
                            Pending &gt; 3 Days
                        </option>

                        <option value="YES">
                            Yes
                        </option>

                        <option value="NO">
                            No
                        </option>
                    </select>
                    {/* FROM DATE */}

                    <input
                        type="date"
                        value={fromDate}
                        onChange={(e) =>
                            setFromDate(
                                e.target.value
                            )
                        }
                        className="h-12 rounded-2xl border border-slate-200 px-4"
                    />
                    {/* TO DATE */}

                    <input
                        type="date"
                        value={toDate}
                        onChange={(e) =>
                            setToDate(
                                e.target.value
                            )
                        }
                        className="h-12 rounded-2xl border border-slate-200 px-4"
                    />

                </div>
            </div>

            {/* TABLE */}

            <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden">

                <div className="p-6 border-b">

                    <h2 className="text-2xl font-bold">
                        Submitted Issues
                    </h2>
                </div>

                <div className="overflow-x-auto">

                    <table className="w-full">

                        <thead className="bg-slate-100 text-slate-700">

                            <tr>

                                <th className="text-left p-4">
                                    Issue No
                                </th>

                                <th className="text-left p-4">
                                    Site
                                </th>

                                <th className="text-left p-4">
                                    Role
                                </th>

                                <th className="text-left p-4">
                                    Status
                                </th>

                                <th className="text-left p-4">
                                    Pending Days
                                </th>

                                <th className="text-left p-4">
                                    Created
                                </th>

                                <th className="text-left p-4">
                                    Action
                                </th>
                            </tr>
                        </thead>

                        <tbody>

                            {paginatedIssues.map(
                                (
                                    issue: any
                                ) => {

                                    const days =
                                        Math.floor(
                                            (Date.now() -
                                                new Date(
                                                    issue.createdAt
                                                ).getTime()) /
                                            (1000 *
                                                60 *
                                                60 *
                                                24)
                                        );

                                    return (
                                        <tr
                                            key={
                                                issue.id
                                            }
                                            className="border-b hover:bg-slate-50"
                                        >

                                            <td className="p-4 font-semibold text-blue-600">
                                                {
                                                    issue.issueNumber
                                                }
                                            </td>

                                            <td className="p-4">
                                                {
                                                    issue.siteName
                                                }
                                            </td>

                                            <td className="p-4">
                                                {
                                                    issue
                                                        .createdBy
                                                        ?.name
                                                }
                                            </td>

                                            <td className="p-4">

                                                <StatusBadge
                                                    status={
                                                        issue.currentStatus
                                                    }
                                                />
                                            </td>

                                            <td className="p-4">

                                                <span
                                                    className={
                                                        days > 3
                                                            ? "text-red-600 font-bold"
                                                            : ""
                                                    }
                                                >
                                                    {days}
                                                </span>
                                            </td>

                                            <td className="p-4">
                                                {new Date(
                                                    issue.createdAt
                                                ).toLocaleDateString()}
                                            </td>

                                            <td className="p-4">

                                                <button
                                                    onClick={() => {

                                                        setSelectedIssue(issue);
                                                        setOpenView(true);
                                                    }}
                                                    className="
        px-4 py-2
        rounded-xl
        bg-blue-600
        hover:bg-blue-700
        text-white
        text-sm
        font-semibold
    "
                                                >
                                                    View
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                }
                            )}
                        </tbody>
                    </table>
                </div>

                {/* PAGINATION */}

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 sm:p-5 border-t">

                    <p className="text-sm text-slate-500">
                        Showing{" "}
                        {
                            paginatedIssues.length
                        }{" "}
                        of{" "}
                        {
                            filteredIssues.length
                        }{" "}
                        issues
                    </p>

                    <div className="flex items-center gap-3">

                        <button
                            disabled={
                                page === 1
                            }
                            onClick={() =>
                                setPage(
                                    page - 1
                                )
                            }
                            className="px-4 py-2 rounded-xl border disabled:opacity-40"
                        >
                            Prev
                        </button>

                        <span className="font-semibold">
                            {page} /{" "}
                            {totalPages || 1}
                        </span>

                        <button
                            disabled={
                                page ===
                                totalPages
                            }
                            onClick={() =>
                                setPage(
                                    page + 1
                                )
                            }
                            className="px-4 py-2 rounded-xl border disabled:opacity-40"
                        >
                            Next
                        </button>
                    </div>
                </div>
            </div>

            {/* VIEW MODAL */}

            {openView && selectedIssue && (

                <div className="fixed inset-0 z-[9999] bg-black/40 flex items-center justify-center p-4 sm:p-6">

                    <div className="bg-white w-full max-w-5xl rounded-2xl max-h-[92vh] overflow-y-auto">

                        {/* ================= HEADER ================= */}
                        <div className="sticky top-0 bg-white border-b border-slate-200 px-4 sm:px-8 py-4 sm:py-6 flex items-start sm:items-center justify-between gap-3 rounded-t-3xl">

                            <div>

                                <h2 className="text-3xl font-bold text-slate-900">
                                    Issue Details
                                </h2>

                                <p className="text-slate-500 mt-1">
                                    {selectedIssue.issueNumber}
                                </p>
                            </div>

                            <button
                                onClick={() => setOpenView(false)}
                                className="
                        px-5 py-2.5
                        rounded-xl
                        border
                        border-slate-300
                        hover:bg-slate-100
                        transition-all
                    "
                            >
                                Close
                            </button>
                        </div>

                        {/* ================= CONTENT ================= */}

                        <div className="p-6">

                            {/* ================= DETAILS GRID ================= */}

                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

                                <DetailCard
                                    label="Issue Number"
                                    value={selectedIssue.issueNumber}
                                />

                                <DetailCard
                                    label="Site"
                                    value={selectedIssue.siteName}
                                />

                                <DetailCard
                                    label="Created Date"
                                    value={new Date(
                                        selectedIssue.createdAt
                                    ).toLocaleString()}
                                />

                                <DetailCard
                                    label="Supervisor"
                                    value={
                                        selectedIssue.createdBy?.name || "-"
                                    }
                                />

                                <DetailCard
                                    label="Current Status"
                                    value={
                                        selectedIssue.currentStatus?.replaceAll(
                                            "_",
                                            " "
                                        ) || "-"
                                    }
                                />

                                <DetailCard
                                    label="Issue Resolved"
                                    value={
                                        selectedIssue.issueResolved
                                            ? "Yes"
                                            : "No"
                                    }
                                />

                                <DetailCard
                                    label="Conveyed To Supervisor"
                                    value={
                                        selectedIssue.conveyedToSupervisor
                                            ? "Yes"
                                            : "No"
                                    }
                                />

                                <DetailCard
                                    label="Supervisor Action"
                                    value={
                                        selectedIssue.supervisorAction || "-"
                                    }
                                />

                                <DetailCard
                                    label="Supervisor Cutoff Date"
                                    value={
                                        selectedIssue.supervisorCutoffDate
                                            ? new Date(
                                                selectedIssue.supervisorCutoffDate
                                            ).toLocaleDateString()
                                            : "-"
                                    }
                                />

                                <DetailCard
                                    label="Conveyed To HO Manager"
                                    value={
                                        selectedIssue.conveyedToHeadOffice
                                            ? "Yes"
                                            : "No"
                                    }
                                />

                                <DetailCard
                                    label="Head Office Action"
                                    value={
                                        selectedIssue.headOfficeAction || "-"
                                    }
                                />

                                <DetailCard
                                    label="HO Cutoff Date"
                                    value={
                                        selectedIssue.headOfficeCutoffDate
                                            ? new Date(
                                                selectedIssue.headOfficeCutoffDate
                                            ).toLocaleDateString()
                                            : "-"
                                    }
                                />


                            </div>

                            {/* ================= OBSERVED ISSUE ================= */}

                            <div className="mt-8">

                                <h3 className="text-lg font-semibold mb-2">
                                    Observed Issue
                                </h3>

                                <div className="bg-slate-100 rounded-xl p-4 text-sm text-slate-800 leading-relaxed">
                                    {selectedIssue.observedIssue || "-"}
                                </div>
                            </div>

                            {/* ================= RESOLUTION REMARK ================= */}

                            <div className="mt-8">

                                <h3 className="text-lg font-semibold mb-2">
                                    Resolution Remark
                                </h3>

                                <div className="bg-slate-100 rounded-xl p-4 text-sm text-slate-800 leading-relaxed">
                                    {selectedIssue.resolutionRemark || "-"}
                                </div>
                            </div>

                            {/* ================= HISTORY ================= */}

                            <div className="mt-10">

                                <div className="flex items-center justify-between mb-6">

                                    <h3 className="text-2xl font-bold">
                                        Issue History
                                    </h3>

                                    <div className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold">
                                        {selectedIssue.histories?.length || 0} Updates
                                    </div>
                                </div>

                                <div className="space-y-5">

                                    {selectedIssue.histories?.map(
                                        (
                                            history: any,
                                            index: number
                                        ) => (

                                            <div
                                                key={history.id}
                                                className="
                                        border
                                        border-slate-200
                                        rounded-2xl
                                        p-6
                                        bg-white
                                        shadow-sm
                                    "
                                            >

                                                <div className="flex items-start justify-between">

                                                    <div>

                                                        <span className="
                                                inline-flex
                                                items-center
                                                rounded-full
                                                bg-blue-50
                                                px-3 py-1
                                                text-xs
                                                font-bold
                                                text-blue-700
                                            ">
                                                            {history.actionType?.replaceAll(
                                                                "_",
                                                                " "
                                                            )}
                                                        </span>

                                                        <div className="mt-4">

                                                            {history.actionRemark
                                                                ?.split(",")
                                                                ?.map(
                                                                    (
                                                                        item: string,
                                                                        i: number
                                                                    ) => (

                                                                        <div
                                                                            key={i}
                                                                            className="
                        mb-2
                        rounded-lg
                        bg-slate-50
                        border
                        border-slate-200
                        px-3 py-2
                        text-sm
                        text-slate-700
                    "
                                                                        >
                                                                            • {item.trim()}
                                                                        </div>
                                                                    )
                                                                )}
                                                        </div>


                                                    </div>

                                                    <div className="text-right">

                                                        <p className="text-sm text-slate-500">
                                                            {new Date(
                                                                history.createdAt
                                                            ).toLocaleDateString()}
                                                        </p>

                                                        <p className="text-xs text-slate-400 mt-1">
                                                            {new Date(
                                                                history.createdAt
                                                            ).toLocaleTimeString()}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        )
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

/* ================= COMPONENTS ================= */

function MetricCard({
    title,
    value,
    icon,
    danger,
}: any) {



    return (
        <div
            className={`bg-white rounded-3xl border p-6 shadow-sm
            ${danger
                    ? "border-red-200"
                    : "border-slate-200"
                }`}
        >

            <div className="flex items-center justify-between mb-4">

                <h3 className="text-slate-500 font-medium">
                    {title}
                </h3>

                <div
                    className={
                        danger
                            ? "text-red-500"
                            : "text-blue-600"
                    }
                >
                    {icon}
                </div>
            </div>

            <p className="text-4xl font-bold">
                {value}
            </p>
        </div>
    );
}

function StatusBadge({
    status,
}: {
    status: string;
}) {

    const styles: any = {

        PENDING:
            "bg-yellow-100 text-yellow-700",

        SUPERVISOR_NOTIFIED:
            "bg-blue-100 text-blue-700",

        HEAD_OFFICE_NOTIFIED:
            "bg-purple-100 text-purple-700",

        RESOLVED:
            "bg-green-100 text-green-700",
    };

    return (
        <span
            className={`px-3 py-1 rounded-full text-xs font-bold ${styles[status]}`}
        >
            {status.replaceAll("_", " ")}
        </span>
    );
}

function DetailCard({
    label,
    value,
}: any) {

    return (

        <div className="border border-slate-200 rounded-xl p-4 bg-white">

            <p className="text-xs text-slate-500 mb-1">
                {label}
            </p>

            <p className="text-[15px] font-semibold text-slate-900 break-words">
                {value || "-"}
            </p>
        </div>
    );
}