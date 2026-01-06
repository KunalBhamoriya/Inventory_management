"use client";
import { useEffect, useState } from "react";
import withAuth from "../../components/withAuth";
import { useAuth } from "../../context/AuthContext";
import { collection, getDocs, addDoc } from "firebase/firestore";
import { db } from "../../../firebase/firebaseConfig";
import Link from "next/link";

interface Godown {
    id: string;
    name: string;
    location: string;
}

function Dashboard() {
    const { user, role } = useAuth();
    const [godowns, setGodowns] = useState<Godown[]>([]);
    const [newGodownName, setNewGodownName] = useState("");
    const [newGodownLocation, setNewGodownLocation] = useState("");
    const [showAddModal, setShowAddModal] = useState(false);

    useEffect(() => {
        fetchGodowns();
    }, []);

    const fetchGodowns = async () => {
        const querySnapshot = await getDocs(collection(db, "godowns"));
        const godownsData = querySnapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
        })) as Godown[];
        setGodowns(godownsData);
    };

    const handleAddGodown = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newGodownName || !newGodownLocation) return;

        try {
            await addDoc(collection(db, "godowns"), {
                name: newGodownName,
                location: newGodownLocation,
            });
            setNewGodownName("");
            setNewGodownLocation("");
            setShowAddModal(false);
            fetchGodowns();
        } catch (error) {
            console.error("Error adding godown: ", error);
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 p-8">
            <div className="max-w-7xl mx-auto">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
                    <div className="flex items-center gap-4">
                        <Link
                            href="/transactions"
                            className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
                        >
                            View Transactions
                        </Link>
                        {(role === 'admin' || role === 'manager') && (
                            <button
                                onClick={() => setShowAddModal(true)}
                                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
                            >
                                Add Godown
                            </button>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {godowns.map((godown) => (
                        <Link href={`/godowns/${godown.id}`} key={godown.id}>
                            <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition cursor-pointer border border-gray-200">
                                <h3 className="text-xl font-semibold text-gray-800 mb-2">{godown.name}</h3>
                                <p className="text-gray-600 flex items-center">
                                    <span className="material-icons text-sm mr-1">location_on</span>
                                    {godown.location}
                                </p>
                            </div>
                        </Link>
                    ))}
                </div>

                {/* Add Godown Modal */}
                {showAddModal && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
                        <div className="bg-white rounded-lg p-8 w-full max-w-md">
                            <h2 className="text-2xl font-bold mb-4">Add New Godown</h2>
                            <form onSubmit={handleAddGodown}>
                                <div className="mb-4">
                                    <label className="block text-gray-700 mb-2">Name</label>
                                    <input
                                        type="text"
                                        value={newGodownName}
                                        onChange={(e) => setNewGodownName(e.target.value)}
                                        className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
                                        required
                                    />
                                </div>
                                <div className="mb-6">
                                    <label className="block text-gray-700 mb-2">Location</label>
                                    <input
                                        type="text"
                                        value={newGodownLocation}
                                        onChange={(e) => setNewGodownLocation(e.target.value)}
                                        className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
                                        required
                                    />
                                </div>
                                <div className="flex justify-end gap-4">
                                    <button
                                        type="button"
                                        onClick={() => setShowAddModal(false)}
                                        className="text-gray-600 hover:text-gray-800"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                                    >
                                        Create
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default withAuth(Dashboard);
