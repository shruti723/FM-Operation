"use client";

type Props = {
    title: string;
    value: any;
    color?: string;
};

export default function KpiCard({
    title,
    value,
    color,
}: Props) {
    return (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-xl transition-all duration-300">

            <p className="text-sm text-slate-500 font-medium">
                {title}
            </p>

            <h2 className="mt-4 text-4xl font-bold tracking-tight break-words text-slate-900">
                {value}
            </h2>

            <div
                className={`mt-5 h-2 rounded-full ${color}`}
            />
        </div>
    );
}