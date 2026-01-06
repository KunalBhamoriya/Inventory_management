"use client";
import { TransactionRecord } from "../../services/inventoryService";
import { ArrowRight, ArrowDownLeft, ArrowUpRight } from "lucide-react";
import Link from "next/link";

// Reuse formatDate or import utility
function formatDate(timestamp: any) {
    if (!timestamp) return "";
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return "just now";
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 172800) return "Yesterday";
    return date.toLocaleDateString();
}

export default function RecentTransactionsList({ transactions, godownsMap }: { transactions: TransactionRecord[], godownsMap: Record<string, string> }) {
    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 h-full flex flex-col">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center shrink-0">
                <div>
                    <h3 className="text-lg font-semibold text-gray-800">Transaction History</h3>
                    <p className="text-sm text-gray-500">Recent transfers and inputs</p>
                </div>
                <Link href="/transactions" className="text-sm font-medium text-blue-600 hover:text-blue-800 flex items-center gap-1">
                    View All <ArrowRight size={16} />
                </Link>
            </div>
            <div className="overflow-auto flex-1">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 sticky top-0 z-10">
                        <tr>
                            <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Item</th>
                            <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Type</th>
                            <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Qty</th>
                            <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">To Godown</th>
                            <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Date</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {transactions.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="px-6 py-8 text-center text-gray-500 text-sm">
                                    No transactions found
                                </td>
                            </tr>
                        ) : (
                            transactions.map((t, idx) => (
                                <tr key={idx} className="hover:bg-gray-50 transition-colors text-black">
                                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{t.itemName}</td>
                                    <td className="px-6 py-4 text-sm">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${t.type === 'IN' ? 'bg-green-100 text-green-800' :
                                            t.type === 'TRANSFER' ? 'bg-blue-100 text-blue-800' :
                                                'bg-red-100 text-red-800'
                                            }`}>
                                            {t.type}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-600 font-mono">{t.quantity}</td>
                                    <td className="px-6 py-4 text-sm text-gray-600">
                                        {t.toGodownId ? (godownsMap[t.toGodownId] || t.toGodownId) : "-"}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-500 whitespace-nowrap">
                                        {formatDate(t.timestamp)}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
