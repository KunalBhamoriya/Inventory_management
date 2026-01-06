"use client";
import { useEffect, useState } from "react";
import withAuth from "../../components/withAuth";
import { collection, getDocs, orderBy, query, limit } from "firebase/firestore";
import { db } from "../../../firebase/firebaseConfig";
import TransactionForm from "../../components/dashboard/TransactionForm";
import ProductSearch from "../../components/dashboard/ProductSearch";
import RecentActivitySmall from "../../components/dashboard/RecentActivitySmall";
import RecentTransactionsList from "../../components/dashboard/RecentTransactionsList";
import { TransactionRecord } from "../../services/inventoryService";

interface Godown {
    id: string;
    name: string;
    location: string;
    isPrimary?: boolean;
}

function Dashboard() {
    const [godowns, setGodowns] = useState<Godown[]>([]);
    const [recentTransactions, setRecentTransactions] = useState<TransactionRecord[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        setLoading(true);
        try {
            // Fetch Godowns
            const godownsSnapshot = await getDocs(collection(db, "godowns"));
            const godownsData = godownsSnapshot.docs.map((doc) => ({
                id: doc.id,
                ...doc.data(),
            })) as Godown[];
            // Sort primary first
            godownsData.sort((a, b) => (a.isPrimary ? -1 : 1));
            setGodowns(godownsData);

            // Fetch Transactions
            const transactionsQuery = query(
                collection(db, "transactions"),
                orderBy("timestamp", "desc"),
                limit(20)
            );
            const transactionsSnapshot = await getDocs(transactionsQuery);
            const transactionsData = transactionsSnapshot.docs.map(doc => ({
                ...doc.data(),
            })) as TransactionRecord[];
            setRecentTransactions(transactionsData);

        } catch (error) {
            console.error("Error fetching dashboard data:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const godownsMap = godowns.reduce((acc, g) => ({ ...acc, [g.id]: g.name }), {});

    const recentInAndTransfer = recentTransactions
        .filter(t => t.type === 'IN' || t.type === 'TRANSFER')
        .slice(0, 10);

    return (
        <div className="min-h-screen bg-gray-50 p-6 md:p-8 h-screen flex flex-col">
            <div className="max-w-7xl mx-auto w-full flex-1 flex flex-col">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-full">
                    {/* Left Column */}
                    <div className="space-y-6">
                        <TransactionForm godowns={godowns} onTransactionComplete={fetchData} />
                        <ProductSearch />
                        <RecentActivitySmall transactions={recentInAndTransfer} />
                    </div>

                    {/* Right Column */}
                    <div className="h-full">
                        <RecentTransactionsList transactions={recentTransactions} godownsMap={godownsMap} />
                    </div>
                </div>
            </div>
        </div>
    );
}

export default withAuth(Dashboard);
