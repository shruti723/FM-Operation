"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { supervisorSiteQuestions } from "@/lib/supervisorSiteQuestions"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import {
    Loader2,
    ArrowLeft,
    CheckCircle2,
    ClipboardCheck,
    Plus,
    Trash2,
} from "lucide-react"

export default function SupervisorSiteChecklistPage() {
    const router = useRouter()

    const [form, setForm] = useState<any>({})
    const [user, setUser] = useState<any>(null)
    const [loading, setLoading] = useState(false)
    const [submitted, setSubmitted] = useState(false)

    const [weeklyOffStaff, setWeeklyOffStaff] = useState([{ name: "" }])
    const [absentStaff, setAbsentStaff] = useState([{ name: "", reason: "" }])

    const [materialShortages, setMaterialShortages] = useState([
        {
            item: "",
            quantity: "",
        },
    ])

    const [waterJarDetails, setWaterJarDetails] = useState([
        { name: "", quantity: "", detail: "" },
    ])

    const [damagedEquipment, setDamagedEquipment] = useState([
        { name: "", detail: "" },
    ])

    const [complaints, setComplaints] = useState([
        { complaint: "", actionTaken: "", cutoffDate: "", status: "" },
    ])

    const [headOfficeSupport, setHeadOfficeSupport] = useState([
        { mention: "", toWhom: "", cutoffDate: "", reason: "" },
    ])

    useEffect(() => {
        const storedUser = JSON.parse(sessionStorage.getItem("user") || "null")

        if (!storedUser) {
            router.push("/")
            return
        }

        if (storedUser.role !== "site_supervisor") {
            router.push("/checklist")
            return
        }

        setUser(storedUser)

        const now = new Date()

        setForm((prev: any) => ({
            ...prev,
            "Date Time of Assessment": now.toLocaleString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
                hour12: true,
            }),
            "Name of Site Supervisor": "",
            "Site Name": storedUser.name || "",
        }))
    }, [router])

    const progress = useMemo(() => {
        const requiredQuestions = supervisorSiteQuestions.flatMap((section) =>
            section.questions.filter((q: any) => q.required)
        )

        const filled = requiredQuestions.filter((q: any) => form[q.question]).length

        return {
            total: requiredQuestions.length,
            filled,
            percent: requiredQuestions.length
                ? Math.round((filled / requiredQuestions.length) * 100)
                : 0,
        }
    }, [form])

    function update(question: string, value: string) {
        setForm((prev: any) => ({
            ...prev,
            [question]: value,
        }))
    }

    function validate() {
        for (const section of supervisorSiteQuestions) {
            for (const q of section.questions) {
                if (q.required && !form[q.question]) {
                    alert(`${q.question} is required`)
                    return false
                }
            }
        }

        if (
            form["Was work started on time today?"] === "No" &&
            !form["Work Not Started On Time Reason"]
        ) {
            alert("Please enter reason for work not started on time")
            return false
        }

        if (form["Is any staff on weekly off?"] === "Yes") {
            const hasName = weeklyOffStaff.some((item) => item.name.trim())
            if (!hasName) {
                alert("Please enter weekly off staff name")
                return false
            }
        }

        if (form["Were all required staff present as per duty plan?"] === "No") {
            const hasAbsent = absentStaff.some(
                (item) => item.name.trim() && item.reason.trim()
            )

            if (!hasAbsent) {
                alert("Please enter absent staff name and reason")
                return false
            }
        }

        if (
            form["Was attendance recorded properly?"] === "No" &&
            !form["Attendance Not Recorded Reason"]
        ) {
            alert("Please enter reason for attendance not recorded properly")
            return false
        }

        if (
            form["Were staff wearing proper uniform / ID card, if applicable?"] === "No" &&
            !form["Uniform ID Issue Reason"]
        ) {
            alert("Please enter reason for uniform / ID card issue")
            return false
        }

        const housekeepingNoQuestions = [
            "Was office cleaning completed properly today?",
            "Were toilets / washrooms cleaned properly?",
            "Were tables, chairs, doors, windows, and office furniture dusted?",
            "Were entrance, corridor, reception, and common areas cleaned?",
            "Was garbage collected and disposed of properly?",
        ]

        for (const question of housekeepingNoQuestions) {
            if (form[question] === "No" && !form[`${question} Reason`]) {
                alert(`Please enter reason for: ${question}`)
                return false
            }
        }

        if (
            form["Is any cleaning work still pending?"] === "Yes" &&
            !form["If any cleaning work is pending, mention area and reason."]
        ) {
            alert("Please mention pending cleaning work area and reason")
            return false
        }

        if (
            (
                form["Are cleaning materials available in sufficient quantity?"] === "No" ||
                form["Is there any shortage of housekeeping material?"] === "Yes"
            )
        ) {
            const hasMaterial = materialShortages.some(
                (item) =>
                    item.item.trim() &&
                    item.quantity.trim()
            )

            if (!hasMaterial) {
                alert("Please enter material name and quantity")
                return false
            }
        }

        if (form["Were water jars / bottles supplied as required?"] === "Yes") {
            const hasWaterJarDetail = waterJarDetails.some(
                (item) =>
                    item.name.trim() &&
                    item.quantity.trim() &&
                    item.detail.trim()
            )

            if (!hasWaterJarDetail) {
                alert("Please enter water jar / bottle name, quantity and details")
                return false
            }
        }

        if (
            form["Are cleaning tools and equipment in working condition?"] === "No" &&
            !form["Cleaning Tools Not Working Reason"]
        ) {
            alert("Please enter reason for cleaning tools/equipment not working")
            return false
        }

        if (form["Is any equipment damaged or not working?"] === "Yes") {
            const hasEquipment = damagedEquipment.some(
                (item) => item.name.trim() && item.detail.trim()
            )

            if (!hasEquipment) {
                alert("Please enter damaged equipment name and details")
                return false
            }
        }

        if (
            form["Were staff following basic safety while working?"] === "No" &&
            !form["Basic Safety Not Followed Reason"]
        ) {
            alert("Please enter reason for basic safety not followed")
            return false
        }

        if (
            form["Were wet floor / caution boards used during cleaning, if required?"] ===
            "No" &&
            !form["Caution Board Not Used Reason"]
        ) {
            alert("Please enter reason for caution board not used")
            return false
        }

        if (
            form["Was any unsafe condition noticed at site?"] === "Yes" &&
            !form["Unsafe Condition Action Taken"]
        ) {
            alert("Please enter unsafe condition and action taken")
            return false
        }

        return true
    }

    async function submit() {
        if (!validate()) return
        if (loading) return

        setLoading(true)

        try {
            const payload: any = {
                type: "site_supervisor",
                supervisorName: form["Name of Site Supervisor"],
                date: new Date().toISOString(),
                time: new Date().toLocaleTimeString(),
                siteVisit: "Yes",
                siteName: form["Site Name"] || user?.name || null,
            }

            if (form["Is any staff on weekly off?"] === "Yes") {
                payload["site_Weekly Off Staff Details"] = weeklyOffStaff
                    .filter((item) => item.name.trim())
                    .map((item) => item.name.trim())
                    .join(", ")
            }

            if (form["Were all required staff present as per duty plan?"] === "No") {
                payload["site_Absent Staff Details"] = absentStaff
                    .filter((item) => item.name.trim() || item.reason.trim())
                    .map((item) => `${item.name} - ${item.reason}`)
                    .join(", ")
            }

            if (
                form["Are cleaning materials available in sufficient quantity?"] === "No" ||
                form["Is there any shortage of housekeeping material?"] === "Yes"
            ) {
                payload["site_Material Shortage Details"] = materialShortages
                    .filter(
                        (item) =>
                            item.item.trim() ||
                            item.quantity.trim()
                    )
                    .map(
                        (item) =>
                            `${item.item} - Qty: ${item.quantity}`
                    )
                    .join(", ")
            }

            if (form["Were water jars / bottles supplied as required?"] === "Yes") {
                payload["site_Water Jar Supply Details"] = waterJarDetails
                    .filter(
                        (item) =>
                            item.name.trim() ||
                            item.quantity.trim() ||
                            item.detail.trim()
                    )
                    .map(
                        (item) =>
                            `${item.name} - Qty: ${item.quantity} - ${item.detail}`
                    )
                    .join(", ")
            }

            if (form["Is any equipment damaged or not working?"] === "Yes") {
                payload["site_Damaged Equipment Details"] = damagedEquipment
                    .filter((item) => item.name.trim() || item.detail.trim())
                    .map((item) => `${item.name} - ${item.detail}`)
                    .join(", ")
            }

            Object.entries(form).forEach(([key, value]) => {
                if (
                    key === "Date Time of Assessment" ||
                    key === "Name of Site Supervisor" ||
                    key === "Site Name"
                ) {
                    return
                }

                payload[`site_${key}`] = value
            })

            const res = await fetch("/api/checklist", {
                method: "POST",
                cache: "no-store",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            })

            const result = await res.json()

            if (!res.ok || !result.success) {
                alert(result.error || "Submission failed")
                return
            }

            setSubmitted(true)
        } catch (error) {
            console.error(error)
            alert("Something went wrong")
        } finally {
            setLoading(false)
        }
    }

    function addComplaint() {
        setComplaints((prev) => [
            ...prev,
            { complaint: "", actionTaken: "", cutoffDate: "", status: "" },
        ])
    }

    function updateComplaint(
        index: number,
        field: "complaint" | "actionTaken" | "cutoffDate" | "status",
        value: string
    ) {
        setComplaints((prev) =>
            prev.map((item, i) =>
                i === index ? { ...item, [field]: value } : item
            )
        )
    }

    function removeComplaint(index: number) {
        setComplaints((prev) => prev.filter((_, i) => i !== index))
    }

    function addHeadOfficeSupport() {
        setHeadOfficeSupport((prev) => [
            ...prev,
            { mention: "", toWhom: "", cutoffDate: "", reason: "" },
        ])
    }

    function updateHeadOfficeSupport(
        index: number,
        field: "mention" | "toWhom" | "cutoffDate" | "reason",
        value: string
    ) {
        setHeadOfficeSupport((prev) =>
            prev.map((item, i) =>
                i === index ? { ...item, [field]: value } : item
            )
        )
    }

    function removeHeadOfficeSupport(index: number) {
        setHeadOfficeSupport((prev) => prev.filter((_, i) => i !== index))
    }

    function addWeeklyOffStaff() {
        setWeeklyOffStaff((prev) => [...prev, { name: "" }])
    }

    function updateWeeklyOffStaff(index: number, value: string) {
        setWeeklyOffStaff((prev) =>
            prev.map((item, i) => (i === index ? { ...item, name: value } : item))
        )
    }

    function removeWeeklyOffStaff(index: number) {
        setWeeklyOffStaff((prev) => prev.filter((_, i) => i !== index))
    }

    function addDamagedEquipment() {
        setDamagedEquipment((prev) => [...prev, { name: "", detail: "" }])
    }

    function updateDamagedEquipment(
        index: number,
        field: "name" | "detail",
        value: string
    ) {
        setDamagedEquipment((prev) =>
            prev.map((item, i) =>
                i === index ? { ...item, [field]: value } : item
            )
        )
    }

    function removeDamagedEquipment(index: number) {
        setDamagedEquipment((prev) => prev.filter((_, i) => i !== index))
    }

    function addWaterJarDetail() {
        setWaterJarDetails((prev) => [
            ...prev,
            { name: "", quantity: "", detail: "" },
        ])
    }

    function updateWaterJarDetail(
        index: number,
        field: "name" | "quantity" | "detail",
        value: string
    ) {
        setWaterJarDetails((prev) =>
            prev.map((item, i) =>
                i === index ? { ...item, [field]: value } : item
            )
        )
    }

    function removeWaterJarDetail(index: number) {
        setWaterJarDetails((prev) => prev.filter((_, i) => i !== index))
    }

    function addAbsentStaff() {
        setAbsentStaff((prev) => [...prev, { name: "", reason: "" }])
    }

    function updateAbsentStaff(
        index: number,
        field: "name" | "reason",
        value: string
    ) {
        setAbsentStaff((prev) =>
            prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
        )
    }

    function removeAbsentStaff(index: number) {
        setAbsentStaff((prev) => prev.filter((_, i) => i !== index))
    }

    function addMaterialShortage() {
        setMaterialShortages((prev) => [
            ...prev,
            {
                item: "",
                quantity: "",
            },
        ])
    }

    function updateMaterialShortage(
        index: number,
        field: "item" | "quantity",
        value: string
    ) {
        setMaterialShortages((prev) =>
            prev.map((item, i) =>
                i === index
                    ? { ...item, [field]: value }
                    : item
            )
        )
    }

    function removeMaterialShortage(index: number) {
        setMaterialShortages((prev) =>
            prev.filter((_, i) => i !== index)
        )
    }

    function renderInput(q: any) {
        const value = form[q.question] || ""

        if (q.readonly) {
            return (
                <Input
                    value={value}
                    readOnly
                    className="rounded-xl bg-slate-100 text-slate-600 cursor-not-allowed"
                />
            )
        }

        if (q.type === "number") {
            return (
                <Input
                    type="number"
                    min={0}
                    value={value}
                    onChange={(e) => update(q.question, e.target.value)}
                    placeholder="Enter number"
                    className="rounded-xl bg-white"
                />
            )
        }

        if (q.type === "textarea") {
            return (
                <textarea
                    className="w-full min-h-[110px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-200"
                    value={value}
                    onChange={(e) => update(q.question, e.target.value)}
                    placeholder="Enter details"
                />
            )
        }

        if (q.type === "yesno") {
            return (
                <div className="grid grid-cols-2 gap-3 max-w-xs">
                    {["Yes", "No"].map((option) => {
                        const active = value === option

                        return (
                            <button
                                key={option}
                                type="button"
                                onClick={() => update(q.question, option)}
                                className={`rounded-xl border px-4 py-3 text-sm font-semibold transition-all ${active
                                    ? option === "Yes"
                                        ? "border-emerald-500 bg-emerald-50 text-emerald-700 shadow-sm"
                                        : "border-rose-500 bg-rose-50 text-rose-700 shadow-sm"
                                    : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
                                    }`}
                            >
                                {option}
                            </button>
                        )
                    })}
                </div>
            )
        }

        if (q.type === "select") {
            return (
                <Select value={value} onValueChange={(v) => update(q.question, v)}>
                    <SelectTrigger className="rounded-xl bg-white">
                        <SelectValue placeholder="Select option" />
                    </SelectTrigger>
                    <SelectContent>
                        {q.options.map((opt: string) => (
                            <SelectItem key={opt} value={opt}>
                                {opt}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            )
        }

        return (
            <Input
                value={value}
                onChange={(e) => update(q.question, e.target.value)}
                placeholder="Enter answer"
                className="rounded-xl bg-white"
            />
        )
    }

    if (submitted) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
                <Card className="max-w-md w-full rounded-3xl border-emerald-200">
                    <CardContent className="p-8 text-center space-y-5">
                        <div className="mx-auto w-14 h-14 rounded-full bg-emerald-50 flex items-center justify-center">
                            <CheckCircle2 className="w-8 h-8 text-emerald-600" />
                        </div>

                        <div>
                            <h2 className="text-xl font-bold text-slate-900">
                                Submitted Successfully
                            </h2>
                            <p className="text-sm text-slate-500 mt-2">
                                Supervisor site assessment has been submitted.
                            </p>
                        </div>

                        <Button onClick={() => router.push("/supervisor")}>
                            Back to Dashboard
                        </Button>
                    </CardContent>
                </Card>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-slate-50">
            <div className="sticky top-0 z-30 border-b bg-white/90 backdrop-blur">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div className="flex items-start gap-3">
                            <div className="w-11 h-11 rounded-2xl bg-indigo-600 flex items-center justify-center">
                                <ClipboardCheck className="w-5 h-5 text-white" />
                            </div>

                            <div>
                                <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
                                    Site Supervisor Assessment
                                </h1>
                                <p className="text-sm text-slate-500 mt-1">
                                    {form["Site Name"] || "Site"} • {progress.filled}/{progress.total} completed
                                </p>
                            </div>
                        </div>

                        <Button
                            variant="outline"
                            onClick={() => router.push("/supervisor")}
                            className="w-full sm:w-auto rounded-xl"
                        >
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Back
                        </Button>
                    </div>

                    <div className="mt-4">
                        <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                            <span>Progress</span>
                            <span>{progress.percent}%</span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                            <div
                                className="h-full rounded-full bg-indigo-600 transition-all"
                                style={{ width: `${progress.percent}%` }}
                            />
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
                {supervisorSiteQuestions.map((section, sectionIndex) => {
                    const required = section.questions.filter((q: any) => q.required)
                    const done = required.filter((q: any) => form[q.question]).length

                    return (
                        <Card
                            key={section.section}
                            className="rounded-3xl border-slate-200 shadow-sm overflow-hidden"
                        >
                            <CardHeader className="border-b bg-white">
                                <div className="flex items-center justify-between gap-4">
                                    <div>
                                        <p className="text-xs font-semibold text-indigo-600">
                                            Section {sectionIndex + 1}
                                        </p>
                                        <CardTitle className="text-lg text-slate-900">
                                            {section.section}
                                        </CardTitle>
                                    </div>

                                    <div className="text-xs font-semibold text-slate-500 bg-slate-100 px-3 py-1.5 rounded-full">
                                        {done}/{required.length}
                                    </div>
                                </div>
                            </CardHeader>

                            <CardContent className="p-4 sm:p-6 bg-slate-50/60">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    {section.questions.map((q: any) => {
                                        if (
                                            q.question === "Mention area and reason." &&
                                            form["Is any cleaning work still pending?"] !== "Yes"
                                        ) {
                                            return null
                                        }

                                        return (
                                            <div
                                                key={q.question}
                                                className={`rounded-2xl border border-slate-100 bg-white p-4 shadow-sm hover:shadow-md transition-all ${q.type === "textarea" ? "md:col-span-2" : ""
                                                    }`}
                                            >
                                                <label className="block text-sm font-semibold text-slate-800 mb-3">
                                                    {q.question}
                                                    {q.required && <span className="text-red-500"> *</span>}
                                                </label>

                                                <div className="space-y-3">
                                                    {renderInput(q)}

                                                    {q.question === "Is any staff on weekly off?" &&
                                                        form[q.question] === "Yes" && (
                                                            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 space-y-3">
                                                                <p className="text-sm font-bold text-amber-800">
                                                                    Weekly Off Staff Details
                                                                </p>

                                                                {weeklyOffStaff.map((item, index) => (
                                                                    <div
                                                                        key={index}
                                                                        className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-3"
                                                                    >
                                                                        <Input
                                                                            value={item.name}
                                                                            onChange={(e) =>
                                                                                updateWeeklyOffStaff(index, e.target.value)
                                                                            }
                                                                            placeholder="Enter staff name"
                                                                            className="rounded-xl bg-white"
                                                                        />

                                                                        {weeklyOffStaff.length > 1 && (
                                                                            <Button
                                                                                type="button"
                                                                                variant="outline"
                                                                                onClick={() => removeWeeklyOffStaff(index)}
                                                                                className="rounded-xl"
                                                                            >
                                                                                <Trash2 className="w-4 h-4" />
                                                                            </Button>
                                                                        )}
                                                                    </div>
                                                                ))}

                                                                <Button
                                                                    type="button"
                                                                    variant="outline"
                                                                    onClick={addWeeklyOffStaff}
                                                                    className="rounded-xl bg-white"
                                                                >
                                                                    <Plus className="w-4 h-4 mr-2" />
                                                                    Add Staff
                                                                </Button>
                                                            </div>
                                                        )}

                                                    {q.question ===
                                                        "Did any MPIDC officer / client give complaint or observation today?" &&
                                                        form[q.question] === "Yes" && (
                                                            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 space-y-4">
                                                                <div className="flex items-center justify-between">
                                                                    <p className="text-sm font-bold text-rose-800">
                                                                        Complaint / Observation Details
                                                                    </p>

                                                                    <div className="text-xs bg-white px-2 py-1 rounded-full text-rose-700 font-medium">
                                                                        {complaints.length} Items
                                                                    </div>
                                                                </div>

                                                                {complaints.map((item, index) => (
                                                                    <div key={index} className="space-y-3 rounded-xl bg-white p-3 border">
                                                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                                            <Input
                                                                                value={item.complaint}
                                                                                onChange={(e) =>
                                                                                    updateComplaint(index, "complaint", e.target.value)
                                                                                }
                                                                                placeholder="Complaint / observation"
                                                                                className="rounded-xl bg-white"
                                                                            />

                                                                            <Input
                                                                                value={item.actionTaken}
                                                                                onChange={(e) =>
                                                                                    updateComplaint(index, "actionTaken", e.target.value)
                                                                                }
                                                                                placeholder="Action taken"
                                                                                className="rounded-xl bg-white"
                                                                            />

                                                                            <div className="space-y-1">
                                                                                <p className="text-xs font-medium text-slate-600">
                                                                                    Expected Resolution Date
                                                                                </p>

                                                                                <Input
                                                                                    type="date"
                                                                                    value={item.cutoffDate}
                                                                                    onChange={(e) =>
                                                                                        updateComplaint(index, "cutoffDate", e.target.value)
                                                                                    }
                                                                                    className="rounded-xl bg-white"
                                                                                />
                                                                            </div>

                                                                            <Select
                                                                                value={item.status}
                                                                                onValueChange={(v) =>
                                                                                    updateComplaint(index, "status", v)
                                                                                }
                                                                            >
                                                                                <SelectTrigger className="rounded-xl bg-white">
                                                                                    <SelectValue placeholder="Status" />
                                                                                </SelectTrigger>
                                                                                <SelectContent>
                                                                                    <SelectItem value="Resolved">Resolved</SelectItem>
                                                                                    <SelectItem value="Pending">Pending</SelectItem>
                                                                                </SelectContent>
                                                                            </Select>
                                                                        </div>

                                                                        {complaints.length > 1 && (
                                                                            <Button
                                                                                type="button"
                                                                                variant="outline"
                                                                                onClick={() => removeComplaint(index)}
                                                                                className="rounded-xl"
                                                                            >
                                                                                <Trash2 className="w-4 h-4 mr-2" />
                                                                                Remove
                                                                            </Button>
                                                                        )}
                                                                    </div>
                                                                ))}

                                                                <Button
                                                                    type="button"
                                                                    variant="outline"
                                                                    onClick={addComplaint}
                                                                    className="rounded-xl bg-white"
                                                                >
                                                                    <Plus className="w-4 h-4 mr-2" />
                                                                    Add Complaint
                                                                </Button>
                                                            </div>
                                                        )}

                                                    {q.question === "Any support required from head office?" &&
                                                        form[q.question] === "Yes" && (
                                                            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 space-y-4">
                                                                <div className="flex items-center justify-between">
                                                                    <p className="text-sm font-bold text-amber-800">
                                                                        Head Office Support Details
                                                                    </p>

                                                                    <div className="text-xs bg-white px-2 py-1 rounded-full text-amber-700 font-medium">
                                                                        {headOfficeSupport.length} Items
                                                                    </div>
                                                                </div>

                                                                {headOfficeSupport.map((item, index) => (
                                                                    <div key={index} className="space-y-3 rounded-xl bg-white p-3 border">
                                                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                                            <Input
                                                                                value={item.mention}
                                                                                onChange={(e) =>
                                                                                    updateHeadOfficeSupport(index, "mention", e.target.value)
                                                                                }
                                                                                placeholder="Mention support required"
                                                                                className="rounded-xl bg-white"
                                                                            />

                                                                            <Input
                                                                                value={item.toWhom}
                                                                                onChange={(e) =>
                                                                                    updateHeadOfficeSupport(index, "toWhom", e.target.value)
                                                                                }
                                                                                placeholder="To whom"
                                                                                className="rounded-xl bg-white"
                                                                            />

                                                                            <div className="space-y-1">
                                                                                <p className="text-xs font-medium text-slate-600">
                                                                                    Support Required Before Date
                                                                                </p>

                                                                                <Input
                                                                                    type="date"
                                                                                    value={item.cutoffDate}
                                                                                    onChange={(e) =>
                                                                                        updateHeadOfficeSupport(index, "cutoffDate", e.target.value)
                                                                                    }
                                                                                    className="rounded-xl bg-white"
                                                                                />
                                                                            </div>

                                                                            <Input
                                                                                value={item.reason}
                                                                                onChange={(e) =>
                                                                                    updateHeadOfficeSupport(index, "reason", e.target.value)
                                                                                }
                                                                                placeholder="Reason"
                                                                                className="rounded-xl bg-white"
                                                                            />
                                                                        </div>

                                                                        {headOfficeSupport.length > 1 && (
                                                                            <Button
                                                                                type="button"
                                                                                variant="outline"
                                                                                onClick={() => removeHeadOfficeSupport(index)}
                                                                                className="rounded-xl"
                                                                            >
                                                                                <Trash2 className="w-4 h-4 mr-2" />
                                                                                Remove
                                                                            </Button>
                                                                        )}
                                                                    </div>
                                                                ))}

                                                                <Button
                                                                    type="button"
                                                                    variant="outline"
                                                                    onClick={addHeadOfficeSupport}
                                                                    className="rounded-xl bg-white"
                                                                >
                                                                    <Plus className="w-4 h-4 mr-2" />
                                                                    Add Support
                                                                </Button>
                                                            </div>
                                                        )}

                                                    {q.question === "Was work started on time today?" &&
                                                        form[q.question] === "No" && (
                                                            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 space-y-2">
                                                                <p className="text-sm font-bold text-rose-800">
                                                                    Reason for work not started on time
                                                                </p>

                                                                <Input
                                                                    value={form["Work Not Started On Time Reason"] || ""}
                                                                    onChange={(e) =>
                                                                        update("Work Not Started On Time Reason", e.target.value)
                                                                    }
                                                                    placeholder="Enter reason"
                                                                    className="rounded-xl bg-white"
                                                                />
                                                            </div>
                                                        )}

                                                    {q.question === "Are cleaning tools and equipment in working condition?" &&
                                                        form[q.question] === "No" && (
                                                            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 space-y-2">
                                                                <p className="text-sm font-bold text-rose-800">
                                                                    Reason / remarks
                                                                </p>

                                                                <Input
                                                                    value={form["Cleaning Tools Not Working Reason"] || ""}
                                                                    onChange={(e) =>
                                                                        update("Cleaning Tools Not Working Reason", e.target.value)
                                                                    }
                                                                    placeholder="Enter reason"
                                                                    className="rounded-xl bg-white"
                                                                />
                                                            </div>
                                                        )}

                                                    {q.question === "Is any equipment damaged or not working?" &&
                                                        form[q.question] === "Yes" && (
                                                            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 space-y-4">
                                                                <div className="flex items-center justify-between">
                                                                    <p className="text-sm font-bold text-amber-800">
                                                                        Damaged Equipment Details
                                                                    </p>

                                                                    <div className="text-xs bg-white px-2 py-1 rounded-full text-amber-700 font-medium">
                                                                        {damagedEquipment.length} Items
                                                                    </div>
                                                                </div>

                                                                {damagedEquipment.map((item, index) => (
                                                                    <div
                                                                        key={index}
                                                                        className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-3"
                                                                    >
                                                                        <Input
                                                                            value={item.name}
                                                                            onChange={(e) =>
                                                                                updateDamagedEquipment(index, "name", e.target.value)
                                                                            }
                                                                            placeholder="Equipment name"
                                                                            className="rounded-xl bg-white"
                                                                        />

                                                                        <Input
                                                                            value={item.detail}
                                                                            onChange={(e) =>
                                                                                updateDamagedEquipment(index, "detail", e.target.value)
                                                                            }
                                                                            placeholder="Damage / issue details"
                                                                            className="rounded-xl bg-white"
                                                                        />

                                                                        {damagedEquipment.length > 1 && (
                                                                            <Button
                                                                                type="button"
                                                                                variant="outline"
                                                                                onClick={() => removeDamagedEquipment(index)}
                                                                                className="rounded-xl"
                                                                            >
                                                                                <Trash2 className="w-4 h-4" />
                                                                            </Button>
                                                                        )}
                                                                    </div>
                                                                ))}

                                                                <Button
                                                                    type="button"
                                                                    variant="outline"
                                                                    onClick={addDamagedEquipment}
                                                                    className="rounded-xl bg-white"
                                                                >
                                                                    <Plus className="w-4 h-4 mr-2" />
                                                                    Add Equipment
                                                                </Button>
                                                            </div>
                                                        )}

                                                    {q.question === "Were staff following basic safety while working?" &&
                                                        form[q.question] === "No" && (
                                                            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 space-y-2">
                                                                <p className="text-sm font-bold text-rose-800">
                                                                    Reason / remarks
                                                                </p>

                                                                <Input
                                                                    value={form["Basic Safety Not Followed Reason"] || ""}
                                                                    onChange={(e) =>
                                                                        update("Basic Safety Not Followed Reason", e.target.value)
                                                                    }
                                                                    placeholder="Enter reason"
                                                                    className="rounded-xl bg-white"
                                                                />
                                                            </div>
                                                        )}

                                                    {q.question ===
                                                        "Were wet floor / caution boards used during cleaning, if required?" &&
                                                        form[q.question] === "No" && (
                                                            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 space-y-2">
                                                                <p className="text-sm font-bold text-rose-800">
                                                                    Reason / remarks
                                                                </p>

                                                                <Input
                                                                    value={form["Caution Board Not Used Reason"] || ""}
                                                                    onChange={(e) =>
                                                                        update("Caution Board Not Used Reason", e.target.value)
                                                                    }
                                                                    placeholder="Enter reason"
                                                                    className="rounded-xl bg-white"
                                                                />
                                                            </div>
                                                        )}

                                                    {q.question === "Was any unsafe condition noticed at site?" &&
                                                        form[q.question] === "Yes" && (
                                                            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 space-y-2">
                                                                <p className="text-sm font-bold text-rose-800">
                                                                    Mention
                                                                </p>

                                                                <textarea
                                                                    value={form["Unsafe Condition Action Taken"] || ""}
                                                                    onChange={(e) =>
                                                                        update("Unsafe Condition Action Taken", e.target.value)
                                                                    }
                                                                    placeholder="Mention unsafe condition and action taken"
                                                                    className="w-full min-h-[100px] rounded-xl border border-rose-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-rose-200"
                                                                />
                                                            </div>
                                                        )}
                                                    {q.question === "Was attendance recorded properly?" &&
                                                        form[q.question] === "No" && (
                                                            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 space-y-2">
                                                                <p className="text-sm font-bold text-rose-800">
                                                                    Reason for attendance not recorded properly
                                                                </p>

                                                                <Input
                                                                    value={form["Attendance Not Recorded Reason"] || ""}
                                                                    onChange={(e) =>
                                                                        update("Attendance Not Recorded Reason", e.target.value)
                                                                    }
                                                                    placeholder="Enter reason"
                                                                    className="rounded-xl bg-white"
                                                                />
                                                            </div>
                                                        )}

                                                    {q.question === "Were staff wearing proper uniform / ID card, if applicable?" &&
                                                        form[q.question] === "No" && (
                                                            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 space-y-2">
                                                                <p className="text-sm font-bold text-rose-800">
                                                                    Reason for uniform / ID card issue
                                                                </p>

                                                                <Input
                                                                    value={form["Uniform ID Issue Reason"] || ""}
                                                                    onChange={(e) =>
                                                                        update("Uniform ID Issue Reason", e.target.value)
                                                                    }
                                                                    placeholder="Enter reason"
                                                                    className="rounded-xl bg-white"
                                                                />
                                                            </div>
                                                        )}
                                                    {q.question ===
                                                        "Were all required staff present as per duty plan?" &&
                                                        form[q.question] === "No" && (
                                                            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 space-y-3">
                                                                <p className="text-sm font-bold text-rose-800">
                                                                    Absent Staff Details
                                                                </p>

                                                                {absentStaff.map((item, index) => (
                                                                    <div
                                                                        key={index}
                                                                        className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-3"
                                                                    >
                                                                        <Input
                                                                            value={item.name}
                                                                            onChange={(e) =>
                                                                                updateAbsentStaff(index, "name", e.target.value)
                                                                            }
                                                                            placeholder="Staff name"
                                                                            className="rounded-xl bg-white"
                                                                        />

                                                                        <Input
                                                                            value={item.reason}
                                                                            onChange={(e) =>
                                                                                updateAbsentStaff(index, "reason", e.target.value)
                                                                            }
                                                                            placeholder="Reason for absence"
                                                                            className="rounded-xl bg-white"
                                                                        />

                                                                        {absentStaff.length > 1 && (
                                                                            <Button
                                                                                type="button"
                                                                                variant="outline"
                                                                                onClick={() => removeAbsentStaff(index)}
                                                                                className="rounded-xl"
                                                                            >
                                                                                <Trash2 className="w-4 h-4" />
                                                                            </Button>
                                                                        )}
                                                                    </div>
                                                                ))}

                                                                <Button
                                                                    type="button"
                                                                    variant="outline"
                                                                    onClick={addAbsentStaff}
                                                                    className="rounded-xl bg-white"
                                                                >
                                                                    <Plus className="w-4 h-4 mr-2" />
                                                                    Add Staff
                                                                </Button>
                                                            </div>
                                                        )}
                                                    {[
                                                        "Was office cleaning completed properly today?",
                                                        "Were toilets / washrooms cleaned properly?",
                                                        "Were tables, chairs, doors, windows, and office furniture dusted?",
                                                        "Were entrance, corridor, reception, and common areas cleaned?",
                                                        "Was garbage collected and disposed of properly?",
                                                    ].includes(q.question) &&
                                                        form[q.question] === "No" && (
                                                            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 space-y-2">
                                                                <p className="text-sm font-bold text-rose-800">
                                                                    Reason / remarks
                                                                </p>

                                                                <Input
                                                                    value={form[`${q.question} Reason`] || ""}
                                                                    onChange={(e) =>
                                                                        update(`${q.question} Reason`, e.target.value)
                                                                    }
                                                                    placeholder="Enter reason"
                                                                    className="rounded-xl bg-white"
                                                                />
                                                            </div>
                                                        )}
                                                    {[
                                                        "Are cleaning materials available in sufficient quantity?",
                                                        "Is there any shortage of housekeeping material?",
                                                    ].includes(q.question) &&
                                                        (
                                                            (q.question === "Are cleaning materials available in sufficient quantity?" &&
                                                                form[q.question] === "No") ||
                                                            (q.question === "Is there any shortage of housekeeping material?" &&
                                                                form[q.question] === "Yes")
                                                        ) && (
                                                            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 space-y-4">
                                                                <div className="flex items-center justify-between">
                                                                    <p className="text-sm font-bold text-amber-800">
                                                                        Material Shortage Details
                                                                    </p>

                                                                    <div className="text-xs bg-white px-2 py-1 rounded-full text-amber-700 font-medium">
                                                                        {materialShortages.length} Items
                                                                    </div>
                                                                </div>

                                                                {materialShortages.map((item, index) => (
                                                                    <div
                                                                        key={index}
                                                                        className="grid grid-cols-1 sm:grid-cols-[1fr_160px_auto] gap-3"
                                                                    >
                                                                        <Input
                                                                            value={item.item}
                                                                            onChange={(e) =>
                                                                                updateMaterialShortage(index, "item", e.target.value)
                                                                            }
                                                                            placeholder="Material name"
                                                                            className="rounded-xl bg-white"
                                                                        />

                                                                        <Input
                                                                            value={item.quantity}
                                                                            onChange={(e) =>
                                                                                updateMaterialShortage(index, "quantity", e.target.value)
                                                                            }
                                                                            placeholder="Qty"
                                                                            className="rounded-xl bg-white"
                                                                        />

                                                                        {materialShortages.length > 1 && (
                                                                            <Button
                                                                                type="button"
                                                                                variant="outline"
                                                                                onClick={() => removeMaterialShortage(index)}
                                                                                className="rounded-xl"
                                                                            >
                                                                                <Trash2 className="w-4 h-4" />
                                                                            </Button>
                                                                        )}
                                                                    </div>
                                                                ))}

                                                                <Button
                                                                    type="button"
                                                                    variant="outline"
                                                                    onClick={addMaterialShortage}
                                                                    className="rounded-xl bg-white"
                                                                >
                                                                    <Plus className="w-4 h-4 mr-2" />
                                                                    Add Material
                                                                </Button>
                                                            </div>
                                                        )}
                                                    {q.question === "Are toilet consumables available?" &&
                                                        form[q.question] === "No" && (
                                                            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 space-y-2">
                                                                <p className="text-sm font-bold text-rose-800">
                                                                    Reason / details
                                                                </p>

                                                                <Input
                                                                    value={form["Toilet Consumables Not Available Reason"] || ""}
                                                                    onChange={(e) =>
                                                                        update("Toilet Consumables Not Available Reason", e.target.value)
                                                                    }
                                                                    placeholder="Enter reason"
                                                                    className="rounded-xl bg-white"
                                                                />
                                                            </div>
                                                        )}
                                                    {[
                                                        "Is drinking water available for staff and visitors?",

                                                        "Is the drinking water area clean?",
                                                        "Was tea / coffee service provided as required?",
                                                        "Was pantry area clean and organized?",
                                                        "Were meeting refreshments provided, if required?",
                                                    ].includes(q.question) &&
                                                        (
                                                            form[q.question] === "No" ||
                                                            form[q.question] === "Not Required Today"
                                                        ) && (
                                                            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 space-y-2">
                                                                <p className="text-sm font-bold text-rose-800">
                                                                    Reason / remarks
                                                                </p>

                                                                <Input
                                                                    value={form[`${q.question} Reason`] || ""}
                                                                    onChange={(e) =>
                                                                        update(`${q.question} Reason`, e.target.value)
                                                                    }
                                                                    placeholder="Enter reason or remarks"
                                                                    className="rounded-xl bg-white"
                                                                />
                                                            </div>
                                                        )}
                                                    {q.question === "Were water jars / bottles supplied as required?" &&
                                                        form[q.question] === "Yes" && (
                                                            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 space-y-4">
                                                                <div className="flex items-center justify-between">
                                                                    <p className="text-sm font-bold text-emerald-800">
                                                                        Water Jar / Bottle Supply Details
                                                                    </p>

                                                                    <div className="text-xs bg-white px-2 py-1 rounded-full text-emerald-700 font-medium">
                                                                        {waterJarDetails.length} Items
                                                                    </div>
                                                                </div>

                                                                {waterJarDetails.map((item, index) => (
                                                                    <div
                                                                        key={index}
                                                                        className="grid grid-cols-1 sm:grid-cols-[1fr_130px_1fr_auto] gap-3"
                                                                    >
                                                                        <Input
                                                                            value={item.name}
                                                                            onChange={(e) =>
                                                                                updateWaterJarDetail(index, "name", e.target.value)
                                                                            }
                                                                            placeholder="Name / type"
                                                                            className="rounded-xl bg-white"
                                                                        />

                                                                        <Input
                                                                            value={item.quantity}
                                                                            onChange={(e) =>
                                                                                updateWaterJarDetail(index, "quantity", e.target.value)
                                                                            }
                                                                            placeholder="Qty"
                                                                            className="rounded-xl bg-white"
                                                                        />

                                                                        <Input
                                                                            value={item.detail}
                                                                            onChange={(e) =>
                                                                                updateWaterJarDetail(index, "detail", e.target.value)
                                                                            }
                                                                            placeholder="Details"
                                                                            className="rounded-xl bg-white"
                                                                        />

                                                                        {waterJarDetails.length > 1 && (
                                                                            <Button
                                                                                type="button"
                                                                                variant="outline"
                                                                                onClick={() => removeWaterJarDetail(index)}
                                                                                className="rounded-xl"
                                                                            >
                                                                                <Trash2 className="w-4 h-4" />
                                                                            </Button>
                                                                        )}
                                                                    </div>
                                                                ))}

                                                                <Button
                                                                    type="button"
                                                                    variant="outline"
                                                                    onClick={addWaterJarDetail}
                                                                    className="rounded-xl bg-white"
                                                                >
                                                                    <Plus className="w-4 h-4 mr-2" />
                                                                    Add Item
                                                                </Button>
                                                            </div>
                                                        )}
                                                </div>
                                            </div>
                                        )
                                    })}
                                </div>
                            </CardContent>
                        </Card>
                    )
                })}

                <div className="sticky bottom-0 bg-slate-50/95 backdrop-blur py-4 flex justify-end">
                    <Button
                        onClick={submit}
                        disabled={loading}
                        className="w-full sm:w-auto rounded-2xl px-8 h-12 font-semibold"
                    >
                        {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                        Submit Assessment
                    </Button>
                </div>
            </div>
        </div>
    )
}