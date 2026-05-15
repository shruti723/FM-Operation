"use client";

export default function CollectionChart({
    totalSales,
    totalReceipt,
}: {
    totalSales: number;
    totalReceipt: number;
}) {
    const collectionRate =
        totalSales > 0
            ? ((totalReceipt / totalSales) * 100).toFixed(1)
            : 0;

    return (
        <div className="bg-white rounded-3xl p-6 shadow-sm border">

            <h2 className="text-2xl font-semibold mb-6">
                Collection Status
            </h2>

            <div className="space-y-8">

                <div>

                    <div className="flex justify-between mb-2">

                        <span className="font-medium">
                            Collection Rate
                        </span>

                        <span className="font-semibold text-green-600">
                            {collectionRate}%
                        </span>
                    </div>

                    <div className="w-full bg-slate-200 rounded-full h-3">

                        <div
                            className="bg-green-500 h-3 rounded-full"
                            style={{
                                width: `${collectionRate}%`,
                            }}
                        />
                    </div>
                </div>

                <div>

                    <div className="flex justify-between mb-2">

                        <span className="font-medium">
                            Sales
                        </span>

                        <span className="font-semibold text-blue-600">
                            ₹
                            {Number(
                                totalSales
                            ).toLocaleString("en-IN")}
                        </span>
                    </div>
                </div>

                <div>

                    <div className="flex justify-between mb-2">

                        <span className="font-medium">
                            Receipts
                        </span>

                        <span className="font-semibold text-purple-600">
                            ₹
                            {Number(
                                totalReceipt
                            ).toLocaleString("en-IN")}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}