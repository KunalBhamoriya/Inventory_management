"use client";
import { TransactionRecord } from "../../services/inventoryService"; // Import type

function formatDate(timestamp: any) {
    if (!timestamp) return "";
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    // Simple relative time formatter if date-fns not available, but user said "relative for example 2 hours ago"
    // I will use a simple custom function if date-fns isn't installed. 
    // Checking package.json earlier, date-fns wasn't there. I'll implement a simple one.
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return "just now";
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 172800) return "Yesterday";
    return date.toLocaleDateString();
}

export default function RecentActivitySmall({ transactions }: { transactions: TransactionRecord[] }) {
    return (
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Recent Inputs & Transfers</h3>
            <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2">
                {transactions.length === 0 ? (
                    <p className="text-sm text-gray-500 text-center py-4">No recent activity</p>
                ) : (
                    transactions.map((t, idx) => (
                        <div key={idx} className="flex justify-between items-center border-b border-gray-50 last:border-0 pb-3 last:pb-0">
                            <div>
                                <p className="text-sm font-medium text-gray-900">{t.itemName}</p>
                                <p className="text-xs text-gray-500">
                                    {t.type} • {t.quantity} qty {t.category ? `• ${t.category}` : ''}
                                </p>
                            </div>
                            <span className="text-xs text-gray-400">{formatDate(t.timestamp)}</span>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
