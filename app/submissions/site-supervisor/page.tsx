"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import {
    ArrowLeft,
    CalendarDays,
    ClipboardList,
    AlertTriangle,
    Package,
    ShieldAlert,
    MessageSquareWarning,
    Search,
    Eye,
    X,
    FileText,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

type Submission = {
    id: string
    siteName: string
    supervisorName: string
    status: string
    createdAt: string
    updatedAt: string
    answers: Record<string, string>
    problems: {
        question: string
        answer: string
    }[]
}

type Summary = {
    total: number
    today: number
    complaints: number
    materialShortage: number
    safetyIssues: number
    problemCount: number
}

const PAGE_SIZE = 10

function formatDate(date: string) {
    if (!date) return "-"

    return new Date(date).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
    })
}

function MetricCard({
    title,
    value,
    icon: Icon,
    tone,
}: {
    title: string
    value: number
    icon: any
    tone: string
}) {
    return (
        <div className="rounded-3xl border bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        {title}
                    </p>
                    <h3 className="mt-2 text-3xl font-bold text-slate-900">{value}</h3>
                </div>

                <div
                    className={`h-12 w-12 rounded-2xl flex items-center justify-center ${tone}`}
                >
                    <Icon className="h-5 w-5" />
                </div>
            </div>
        </div>
    )
}

export default function SiteSupervisorSubmissionsPage() {
    const router = useRouter()

    const [user, setUser] = useState<any>(null)
    const [data, setData] = useState<Submission[]>([])
    const [summary, setSummary] = useState<Summary>({
        total: 0,
        today: 0,
        complaints: 0,
        materialShortage: 0,
        safetyIssues: 0,
        problemCount: 0,
    })

    const [loading, setLoading] = useState(true)
    const [selected, setSelected] = useState<Submission | null>(null)

    const [filters, setFilters] = useState({
        search: "",
        issueType: "All",
        fromDate: "",
        toDate: "",
    })

    const [editAnswers, setEditAnswers] = useState<Record<string, string>>({})
    const [saving, setSaving] = useState(false)

    const [page, setPage] = useState(1)

    useEffect(() => {
        const storedUser = JSON.parse(sessionStorage.getItem("user") || "null")

        if (!storedUser) {
            router.push("/")
            return
        }

        if (storedUser.role !== "site_supervisor") {
            router.push("/submissions")
            return
        }

        setUser(storedUser)
    }, [router])

    useEffect(() => {
        if (!user) return

        async function loadData() {
            setLoading(true)

            try {
                const params = new URLSearchParams()
                params.set("siteName", user.name)

                if (filters.fromDate) params.set("fromDate", filters.fromDate)
                if (filters.toDate) params.set("toDate", filters.toDate)

                const res = await fetch(
                    `/api/checklist/site-supervisor/submissions?${params.toString()}`,
                    { cache: "no-store" }
                )

                const result = await res.json()

                if (result.success) {
                    setData(result.submissions || [])
                    setSummary(result.summary)
                } else {
                    setData([])
                }
            } catch (error) {
                console.error("Failed to load submissions:", error)
                setData([])
            } finally {
                setLoading(false)
            }
        }

        loadData()
    }, [user, filters.fromDate, filters.toDate])

    useEffect(() => {
        setPage(1)
    }, [filters.search, filters.issueType, filters.fromDate, filters.toDate])

    const filteredData = useMemo(() => {
        return data.filter((item) => {
            const search = filters.search.toLowerCase()

            const matchSearch =
                !search ||
                item.siteName?.toLowerCase().includes(search) ||
                item.supervisorName?.toLowerCase().includes(search) ||
                Object.values(item.answers).some((value) =>
                    String(value || "").toLowerCase().includes(search)
                )

            let matchIssue = true

            if (filters.issueType !== "All") {
                const allText = JSON.stringify(item.answers).toLowerCase()

                if (filters.issueType === "Complaint") {
                    matchIssue = allText.includes("complaint")
                }

                if (filters.issueType === "Material") {
                    matchIssue = allText.includes("material")
                }

                if (filters.issueType === "Safety") {
                    matchIssue =
                        allText.includes("unsafe") ||
                        allText.includes("safety") ||
                        allText.includes("caution")
                }

                if (filters.issueType === "Pending") {
                    matchIssue = allText.includes("pending")
                }
            }

            return matchSearch && matchIssue
        })
    }, [data, filters])

    const totalPages = Math.max(1, Math.ceil(filteredData.length / PAGE_SIZE))

    const paginatedData = filteredData.slice(
        (page - 1) * PAGE_SIZE,
        page * PAGE_SIZE
    )

    function getHighlights(item: Submission) {
        if (!item.problems?.length) return ["No major issue"]

        return item.problems.slice(0, 3).map((p) => {
            return `${p.question.replace("site_", "")}: ${p.answer}`
        })
    }

    return (
        <div className="min-h-screen bg-slate-50">
            <header className="sticky top-0 z-30 border-b bg-white/90 backdrop-blur">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 py-4">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-start gap-3">
                            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-600">
                                <ClipboardList className="h-5 w-5 text-white" />
                            </div>

                            <div>
                                <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
                                    Site Supervisor Dashboard
                                </h1>
                                <p className="mt-1 text-sm text-slate-500">
                                    {user?.name} submissions, issues and audit history
                                </p>
                            </div>
                        </div>

                        <Button
                            variant="outline"
                            onClick={() => router.push("/supervisor")}
                            className="rounded-xl"
                        >
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Back
                        </Button>
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-7xl px-4 sm:px-6 py-6 space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-6 gap-4">
                    <MetricCard
                        title="Total"
                        value={summary.total}
                        icon={FileText}
                        tone="bg-indigo-50 text-indigo-600"
                    />
                    <MetricCard
                        title="Today"
                        value={summary.today}
                        icon={CalendarDays}
                        tone="bg-emerald-50 text-emerald-600"
                    />
                    <MetricCard
                        title="Problems"
                        value={summary.problemCount}
                        icon={AlertTriangle}
                        tone="bg-amber-50 text-amber-600"
                    />
                    <MetricCard
                        title="Complaints"
                        value={summary.complaints}
                        icon={MessageSquareWarning}
                        tone="bg-rose-50 text-rose-600"
                    />
                    <MetricCard
                        title="Material"
                        value={summary.materialShortage}
                        icon={Package}
                        tone="bg-orange-50 text-orange-600"
                    />
                    <MetricCard
                        title="Safety"
                        value={summary.safetyIssues}
                        icon={ShieldAlert}
                        tone="bg-red-50 text-red-600"
                    />
                </div>

                <div className="rounded-3xl border bg-white p-4 shadow-sm">
                    <div className="grid grid-cols-1 md:grid-cols-[1fr_180px_180px_180px] gap-3">
                        <div className="relative">
                            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                            <Input
                                value={filters.search}
                                onChange={(e) =>
                                    setFilters((prev) => ({
                                        ...prev,
                                        search: e.target.value,
                                    }))
                                }
                                placeholder="Search by supervisor, issue, answer..."
                                className="h-11 rounded-xl pl-9"
                            />
                        </div>

                        <select
                            value={filters.issueType}
                            onChange={(e) =>
                                setFilters((prev) => ({
                                    ...prev,
                                    issueType: e.target.value,
                                }))
                            }
                            className="h-11 rounded-xl border px-3 text-sm"
                        >
                            <option value="All">All Issues</option>
                            <option value="Complaint">Complaint</option>
                            <option value="Material">Material</option>
                            <option value="Safety">Safety</option>
                            <option value="Pending">Pending</option>
                        </select>

                        <Input
                            type="date"
                            value={filters.fromDate}
                            onChange={(e) =>
                                setFilters((prev) => ({
                                    ...prev,
                                    fromDate: e.target.value,
                                }))
                            }
                            className="h-11 rounded-xl"
                        />

                        <Input
                            type="date"
                            value={filters.toDate}
                            onChange={(e) =>
                                setFilters((prev) => ({
                                    ...prev,
                                    toDate: e.target.value,
                                }))
                            }
                            className="h-11 rounded-xl"
                        />
                    </div>
                </div>

                <div className="rounded-3xl border bg-white shadow-sm overflow-hidden">
                    <div className="border-b px-5 py-4 flex items-center justify-between">
                        <div>
                            <h2 className="font-bold text-slate-900">
                                Submitted Checklists
                            </h2>
                            <p className="text-sm text-slate-500">
                                {filteredData.length} records found
                            </p>
                        </div>

                        <Button
                            onClick={() =>
                                router.push("/checklist/supervisor-site-checklist")
                            }
                            className="rounded-xl"
                        >
                            Start New Checklist
                        </Button>
                    </div>

                    {loading ? (
                        <div className="p-10 text-center text-slate-500">
                            Loading submissions...
                        </div>
                    ) : paginatedData.length === 0 ? (
                        <div className="p-12 text-center">
                            <FileText className="mx-auto h-10 w-10 text-slate-300" />
                            <h3 className="mt-4 font-bold text-slate-900">
                                No submissions found
                            </h3>
                            <p className="mt-1 text-sm text-slate-500">
                                Submit a checklist to see records here.
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                                    <tr>
                                        <th className="px-5 py-3 text-left">Date</th>
                                        <th className="px-5 py-3 text-left">Supervisor</th>
                                        <th className="px-5 py-3 text-left">Problems Highlighted</th>
                                        <th className="px-5 py-3 text-left">Status</th>
                                        <th className="px-5 py-3 text-right">Action</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y">
                                    {paginatedData.map((item) => (
                                        <tr key={item.id} className="hover:bg-slate-50">
                                            <td className="px-5 py-4 whitespace-nowrap text-slate-700">
                                                {formatDate(item.createdAt)}
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="font-semibold text-slate-900">
                                                    {item.supervisorName || "-"}
                                                </div>
                                                <div className="text-xs text-slate-400">
                                                    {item.siteName}
                                                </div>
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="space-y-1">
                                                    {getHighlights(item).map((h, i) => (
                                                        <p
                                                            key={i}
                                                            className="max-w-xl truncate text-xs text-slate-600"
                                                        >
                                                            • {h}
                                                        </p>
                                                    ))}
                                                </div>
                                            </td>

                                            <td className="px-5 py-4">
                                                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                                                    Submitted
                                                </span>
                                            </td>

                                            <td className="px-5 py-4 text-right">
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() => {
                                                        setSelected(item)
                                                        setEditAnswers(item.answers || {})
                                                    }}
                                                    className="rounded-xl"
                                                >
                                                    <Eye className="mr-2 h-4 w-4" />
                                                    View / Edit
                                                </Button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    <div className="border-t px-5 py-4 flex items-center justify-between">
                        <p className="text-xs text-slate-500">
                            Page {page} of {totalPages}
                        </p>

                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                disabled={page === 1}
                                onClick={() => setPage((p) => Math.max(1, p - 1))}
                                className="rounded-xl"
                            >
                                Previous
                            </Button>

                            <Button
                                variant="outline"
                                disabled={page === totalPages}
                                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                className="rounded-xl"
                            >
                                Next
                            </Button>
                        </div>
                    </div>
                </div>
            </main>

            {selected && (
                <div className="fixed inset-0 z-50 bg-black/40 flex justify-end">
                    <div className="h-full w-full max-w-3xl bg-white shadow-xl overflow-y-auto">
                        <div className="sticky top-0 bg-white border-b px-5 py-4 flex items-center justify-between">
                            <div>
                                <h2 className="text-lg font-bold text-slate-900">
                                    Submission Details
                                </h2>
                                <p className="text-sm text-slate-500">
                                    {formatDate(selected.createdAt)}
                                </p>
                            </div>

                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setSelected(null)}
                            >
                                <X className="h-5 w-5" />
                            </Button>
                        </div>

                        <div className="p-5 space-y-6">
                            <div className="rounded-2xl bg-slate-50 p-4">
                                <p className="text-xs uppercase text-slate-400 font-semibold">
                                    Site
                                </p>
                                <p className="font-bold text-slate-900">{selected.siteName}</p>
                                <p className="text-sm text-slate-500">
                                    Supervisor: {selected.supervisorName || "-"}
                                </p>
                            </div>

                            {selected.problems.length > 0 && (
                                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
                                    <h3 className="font-bold text-amber-800 mb-3">
                                        Problem Highlights
                                    </h3>

                                    <div className="space-y-2">
                                        {selected.problems.map((p, index) => (
                                            <div key={index} className="rounded-xl bg-white p-3">
                                                <p className="text-xs font-semibold text-slate-500">
                                                    {p.question.replace("site_", "")}
                                                </p>
                                                <p className="text-sm text-slate-900">{p.answer}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div>
                                <h3 className="font-bold text-slate-900 mb-3">
                                    All Answers
                                </h3>

                                <div className="space-y-2">
                                    {Object.entries(editAnswers).map(([question, answer]) => (
                                        <div key={question} className="rounded-2xl border bg-white p-4">
                                            <p className="text-xs font-semibold text-slate-500">
                                                {question.replace("site_", "")}
                                            </p>

                                            <textarea
                                                value={answer || ""}
                                                onChange={(e) =>
                                                    setEditAnswers((prev) => ({
                                                        ...prev,
                                                        [question]: e.target.value,
                                                    }))
                                                }
                                                className="mt-2 w-full min-h-[80px] rounded-xl border px-3 py-2 text-sm"
                                            />
                                        </div>
                                    ))}
                                    <Button
                                        disabled={saving}
                                        onClick={async () => {
                                            if (!selected) return

                                            setSaving(true)

                                            try {
                                                const res = await fetch(
                                                    `/api/checklist/site-supervisor/submissions/${selected.id}`,
                                                    {
                                                        method: "PATCH",
                                                        cache: "no-store",
                                                        headers: {
                                                            "Content-Type": "application/json",
                                                        },
                                                        body: JSON.stringify({
                                                            answers: editAnswers,
                                                        }),
                                                    }
                                                )

                                                const result = await res.json()

                                                if (!result.success) {
                                                    alert(result.message || "Update failed")
                                                    return
                                                }

                                                alert("Submission updated successfully")
                                                window.location.reload()
                                            } catch (error) {
                                                console.error(error)
                                                alert("Something went wrong")
                                            } finally {
                                                setSaving(false)
                                            }
                                        }}
                                        className="rounded-xl"
                                    >
                                        {saving ? "Saving..." : "Save Changes"}
                                    </Button>
                                </div>
                            </div>

                            <div>
                                <h3 className="font-bold text-slate-900 mb-3">
                                    History
                                </h3>

                                <div className="rounded-2xl border bg-white p-4">
                                    <p className="text-sm text-slate-600">
                                        Created on {formatDate(selected.createdAt)}
                                    </p>
                                    <p className="text-sm text-slate-600">
                                        Last updated on {formatDate(selected.updatedAt)}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}