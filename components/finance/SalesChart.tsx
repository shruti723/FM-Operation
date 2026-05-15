"use client";

export default function SalesChart({
    sales,
}: {
    sales: any[];
}) {
    return (
        <div className="bg-white rounded-3xl p-6 shadow-sm border h-[400px]">

            <h2 className="text-2xl font-semibold mb-6">
                Revenue Trends
            </h2>

            <div className="h-[280px] flex items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50">

                <div className="text-center">
                    <p className="text-lg font-medium text-slate-700">
                        Sales Analytics Chart
                    </p>

                    <p className="text-slate-400 mt-2">
                        Recharts graph will be added next
                    </p>
                </div>
            </div>
        </div>
    );
}