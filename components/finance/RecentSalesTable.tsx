"use client";

export default function RecentSalesTable({
    sales,
}: {
    sales: any[];
}) {
    return (
        <div className="bg-white rounded-3xl p-6 shadow-sm border">

            <div className="flex items-center justify-between mb-6">

                <h2 className="text-2xl font-semibold">
                    Recent Sales
                </h2>

                <button className="px-4 py-2 rounded-2xl bg-blue-600 text-white hover:bg-blue-700 transition-all">

                    View All
                </button>
            </div>

            <div className="overflow-auto">

                <table className="w-full">

                    <thead>

                        <tr className="border-b bg-slate-50">

                            <th className="text-left p-4">
                                Date
                            </th>

                            <th className="text-left p-4">
                                Client
                            </th>

                            <th className="text-left p-4">
                                Voucher
                            </th>

                            <th className="text-left p-4">
                                Amount
                            </th>
                        </tr>
                    </thead>

                    <tbody>

                        {sales
                            .slice(0, 10)
                            .map((item, index) => (
                                <tr
                                    key={index}
                                    className="border-b hover:bg-slate-50 transition-all"
                                >
                                    <td className="p-4">
                                        {item.date}
                                    </td>

                                    <td className="p-4 font-medium">
                                        {item.party ||
                                            item.particulars}
                                    </td>

                                    <td className="p-4">
                                        {item.voucherNo}
                                    </td>

                                    <td className="p-4 font-bold text-blue-600">

                                        ₹
                                        {Number(
                                            item.amount || 0
                                        ).toLocaleString(
                                            "en-IN"
                                        )}
                                    </td>
                                </tr>
                            ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}