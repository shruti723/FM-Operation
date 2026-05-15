"use client";

export default function OutstandingChart({
    outstanding,
}: {
    outstanding: number;
}) {
    return (
        <div className="bg-white rounded-3xl p-6 shadow-sm border h-[400px]">

            <h2 className="text-2xl font-semibold mb-6">
                Outstanding Analysis
            </h2>

            <div className="h-[280px] flex flex-col items-center justify-center rounded-2xl bg-red-50 border border-red-100">

                <p className="text-lg text-slate-600">
                    Current Outstanding
                </p>

                <h1 className="text-5xl font-bold text-red-600 mt-4">

                    ₹
                    {Number(
                        outstanding
                    ).toLocaleString("en-IN")}
                </h1>
            </div>
        </div>
    );
}