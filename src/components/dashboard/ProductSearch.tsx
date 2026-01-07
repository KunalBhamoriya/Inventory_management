"use client";
import { useState, useEffect } from "react";
import { Search, MapPin, Package } from "lucide-react";
import { collectionGroup, query, where, getDocs, limit, collection, getDoc, doc } from "firebase/firestore";
import { db } from "../../../firebase/firebaseConfig";
import { useRouter } from "next/navigation";

// We need to fetch godown names because the collection group query result 
// tells us the parent doc (the godown), but we might only have its ID.
// To avoid N+1 fetches, we can fetch all godowns once or rely on ID.
// Let's assume we can tolerate ID or fetch names if needed.
// Actually, 'godowns/{id}' stores the name.

export default function ProductSearch() {
    const [queryText, setQueryText] = useState("");
    const [results, setResults] = useState<any[]>([]);
    const [searching, setSearching] = useState(false);
    const [godownsMap, setGodownsMap] = useState<Record<string, string>>({});
    const router = useRouter();

    useEffect(() => {
        // Cache godown names for better display
        const fetchGodowns = async () => {
            const snapshot = await getDocs(collection(db, "godowns"));
            const map: Record<string, string> = {};
            snapshot.docs.forEach(d => map[d.id] = d.data().name);
            setGodownsMap(map);
        };
        fetchGodowns();
    }, []);

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!queryText.trim()) return;

        setSearching(true);
        setResults([]);

        try {
            // Firestore text search is limited (prefix only).
            // 'items' collection group index required.
            // Query: nameLowerCase >= query, nameLowerCase <= query + zzz
            const searchLower = queryText.toLowerCase();
            const q = query(
                collectionGroup(db, 'items'),
                where('nameLowerCase', '>=', searchLower),
                where('nameLowerCase', '<=', searchLower + '\uf8ff'),
                limit(10)
            );

            const snapshot = await getDocs(q);
            const foundItems = snapshot.docs.map(docSnapshot => {
                const data = docSnapshot.data();
                // Parent of 'items/sku' is 'godowns/godownId/items' ??
                // Actually structure is 'godowns/{godownId}/items/{itemId}'
                // So doc.ref.parent.parent?.id gives godownId
                const godownId = docSnapshot.ref.parent.parent?.id;

                return {
                    sku: data.sku,
                    name: data.name,
                    quantity: data.quantity,
                    price: data.price,
                    godownId: godownId,
                    godownName: godownId ? (godownsMap[godownId] || godownId) : 'Unknown'
                };
            });

            setResults(foundItems);
        } catch (error) {
            console.error("Search error:", error);
            // Likely index error on first run
            if ((error as any).code === 'failed-precondition') {
                alert("Search Index missing! Check console for creation link.");
            }
        } finally {
            setSearching(false);
        }
    };

    return (
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6 border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Global Product Search</h3>
            <form onSubmit={handleSearch} className="relative mb-4">
                <input
                    type="text"
                    value={queryText}
                    onChange={(e) => setQueryText(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black"
                    placeholder="Search by product name..."
                />
                <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
                <button
                    type="submit"
                    className="absolute right-2 top-1.5 px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
                >
                    Find
                </button>
            </form>

            {/* Results Area */}
            {searching && <p className="text-sm text-gray-500 mt-2 text-center">Searching...</p>}

            {!searching && results.length > 0 && (
                <div className="space-y-2">
                    {results.map((item, idx) => (
                        <div
                            key={idx}
                            className="p-3 border rounded-lg hover:bg-gray-50 flex justify-between items-center transition cursor-pointer"
                            onClick={() => item.godownId && router.push(`/godowns/${item.godownId}`)} // Navigate to godown on click?
                        >
                            <div className="flex items-start gap-3">
                                <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                                    <Package size={18} />
                                </div>
                                <div>
                                    <h4 className="font-medium text-gray-900">{item.name}</h4>
                                    <p className="text-xs text-gray-500 font-mono">SKU: {item.sku}</p>
                                </div>
                            </div>
                            <div className="text-right">
                                <span className="block font-bold text-gray-800">{item.quantity} units</span>
                                <div className="flex items-center justify-end text-xs text-gray-500 mt-1">
                                    <MapPin size={12} className="mr-1" />
                                    {item.godownName}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {!searching && queryText && results.length === 0 && (
                <p className="text-sm text-gray-400 text-center italic">No items found matching "{queryText}"</p>
            )}
        </div>
    );
}
