"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import withAuth from "../../components/withAuth";
import { useAuth } from "../../context/AuthContext";
import { collection, getDocs, addDoc, doc, updateDoc, writeBatch, query, where } from "firebase/firestore";
import { db } from "../../../firebase/firebaseConfig";
import { Check, Plus, MapPin } from "lucide-react";

interface Godown {
    id: string;
    name: string;
    location: string;
    isPrimary?: boolean;
}

function GodownsPage() {
    const { role } = useAuth();
    const [godowns, setGodowns] = useState<Godown[]>([]);
    const [newGodownName, setNewGodownName] = useState("");
    const [newGodownLocation, setNewGodownLocation] = useState("");
    const [showAddModal, setShowAddModal] = useState(false);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        fetchGodowns();
    }, []);

    const fetchGodowns = async () => {
        setLoading(true);
        try {
            const querySnapshot = await getDocs(collection(db, "godowns"));
            const godownsData = querySnapshot.docs.map((doc) => ({
                id: doc.id,
                ...doc.data(),
            })) as Godown[];
            // Sort by primary first, then name
            godownsData.sort((a, b) => {
                if (a.isPrimary === b.isPrimary) return a.name.localeCompare(b.name);
                return a.isPrimary ? -1 : 1;
            });
            setGodowns(godownsData);
        } catch (error) {
            console.error("Error fetching godowns:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddGodown = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newGodownName || !newGodownLocation) return;

        try {
            await addDoc(collection(db, "godowns"), {
                name: newGodownName,
                location: newGodownLocation,
                isPrimary: false,
            });
            setNewGodownName("");
            setNewGodownLocation("");
            setShowAddModal(false);
            fetchGodowns();
        } catch (error) {
            console.error("Error adding godown: ", error);
        }
    };

    const handleSetPrimary = async (targetId: string, e: React.MouseEvent) => {
        e.stopPropagation(); // Prevent navigation when clicking this button
        try {
            const batch = writeBatch(db);

            // Find current primary godowns and unset them
            // In case there are multiple by mistake, we fix it here
            const currentPrimaryQuery = query(collection(db, "godowns"), where("isPrimary", "==", true));
            const primarySnapshot = await getDocs(currentPrimaryQuery);

            primarySnapshot.docs.forEach((d) => {
                if (d.id !== targetId) {
                    batch.update(doc(db, "godowns", d.id), { isPrimary: false });
                }
            });

            // Set the new primary
            const targetRef = doc(db, "godowns", targetId);
            batch.update(targetRef, { isPrimary: true });

            await batch.commit();
            fetchGodowns();
        } catch (error) {
            console.error("Error setting primary godown:", error);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="max-w-7xl mx-auto">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-800">Godowns</h1>
                    {(role === 'admin' || role === 'manager') && (
                        <button
                            onClick={() => setShowAddModal(true)}
                            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition flex items-center gap-2"
                        >
                            <Plus size={20} />
                            Add Godown
                        </button>
                    )}
                </div>

                {loading ? (
                    <div className="flex justify-center p-8">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {godowns.map((godown) => (
                            <div
                                key={godown.id}
                                onClick={() => router.push(`/godowns/${godown.id}`)}
                                className={`bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition border-2 relative cursor-pointer ${godown.isPrimary ? 'border-blue-500' : 'border-transparent'
                                    }`}
                            >
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h3 className="text-xl font-semibold text-gray-800 mb-2">{godown.name}</h3>
                                        <p className="text-gray-600 flex items-center gap-1">
                                            <MapPin size={16} />
                                            {godown.location}
                                        </p>
                                    </div>
                                    {(role === 'admin' || role === 'manager') && (
                                        <button
                                            onClick={(e) => !godown.isPrimary && handleSetPrimary(godown.id, e)}
                                            className={`p-2 rounded-full transition-colors ${godown.isPrimary
                                                ? 'bg-blue-100 text-blue-600 cursor-default'
                                                : 'text-gray-400 hover:text-blue-500 hover:bg-gray-100'
                                                }`}
                                            title={godown.isPrimary ? "Primary Godown" : "Set as Primary"}
                                        >
                                            <Check size={20} />
                                        </button>
                                    )}
                                </div>
                                {godown.isPrimary && (
                                    <div className="absolute top-0 right-0 mt-[-10px] mr-4 bg-blue-500 text-white text-xs px-2 py-1 rounded-full shadow-sm">
                                        Primary
                                    </div>
                                )}
                            </div>
                        ))}
                        {godowns.length === 0 && (
                            <div className="col-span-full text-center py-12 text-gray-500">
                                No godowns found. Add one to get started.
                            </div>
                        )}
                    </div>
                )}

                {/* Add Godown Modal */}
                {showAddModal && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                        <div className="bg-white rounded-lg p-8 w-full max-w-md shadow-xl">
                            <h2 className="text-2xl font-bold mb-6">Add New Godown</h2>
                            <form onSubmit={handleAddGodown}>
                                <div className="mb-4">
                                    <label className="block text-gray-700 mb-2 font-medium">Name</label>
                                    <input
                                        type="text"
                                        value={newGodownName}
                                        onChange={(e) => setNewGodownName(e.target.value)}
                                        className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
                                        required
                                        placeholder="e.g. Central Warehouse"
                                    />
                                </div>
                                <div className="mb-8">
                                    <label className="block text-gray-700 mb-2 font-medium">Location</label>
                                    <input
                                        type="text"
                                        value={newGodownLocation}
                                        onChange={(e) => setNewGodownLocation(e.target.value)}
                                        className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
                                        required
                                        placeholder="e.g. New York, NY"
                                    />
                                </div>
                                <div className="flex justify-end gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setShowAddModal(false)}
                                        className="px-4 py-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 shadow-sm transition"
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

export default withAuth(GodownsPage);
