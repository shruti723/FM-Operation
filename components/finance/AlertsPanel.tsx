"use client";

export default function AlertsPanel() {
    return (
        <div className="bg-white rounded-3xl p-6 shadow-sm border">

            <h2 className="text-2xl font-semibold mb-6">
                Active Alerts
            </h2>

            <div className="space-y-4">

                <div className="p-4 rounded-2xl bg-red-50 border border-red-100">

                    <p className="font-semibold text-red-700">
                        Outstanding Payment
                    </p>

                    <p className="text-sm text-red-500 mt-1">
                        Multiple invoices pending
                    </p>
                </div>

                <div className="p-4 rounded-2xl bg-yellow-50 border border-yellow-100">

                    <p className="font-semibold text-yellow-700">
                        SD Renewal Due
                    </p>

                    <p className="text-sm text-yellow-500 mt-1">
                        Security deposit renewals approaching
                    </p>
                </div>

                <div className="p-4 rounded-2xl bg-blue-50 border border-blue-100">

                    <p className="font-semibold text-blue-700">
                        EMD Refund Pending
                    </p>

                    <p className="text-sm text-blue-500 mt-1">
                        Refund approval pending
                    </p>
                </div>
            </div>
        </div>
    );
}