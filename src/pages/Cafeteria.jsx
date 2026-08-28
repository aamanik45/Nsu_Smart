import { useState, useEffect, useMemo } from "react";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { auth, db } from "../firebase/config";
import { UtensilsCrossed, Search, Loader, Clock, ChevronDown, ChevronUp, X } from "lucide-react";

// Firestore's `vendorapplications` docs don't carry branding data, so we
// cycle a small palette by position — purely cosmetic, stable as long as
// stall order doesn't change.
const PALETTE = [
    { emoji: "🍛", border: "border-amber-400" },
    { emoji: "🥢", border: "border-blue-400" },
    { emoji: "🫓", border: "border-orange-400" },
    { emoji: "🍔", border: "border-red-400" },
    { emoji: "🥗", border: "border-green-400" },
    { emoji: "🍜", border: "border-purple-400" },
    { emoji: "🍱", border: "border-cyan-400" },
    { emoji: "🍰", border: "border-pink-400" },
];

export default function Cafeteria() {
    const [query_, setQuery] = useState("");
    const [activeFilter, setActiveFilter] = useState("All");
    const [searchResults, setSearchResults] = useState(null);
    const [aiMessage, setAiMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [expandedStalls, setExpandedStalls] = useState({});

    const [vendorDocs, setVendorDocs] = useState([]);
    const [menuItemDocs, setMenuItemDocs] = useState([]);
    const [vendorsLoaded, setVendorsLoaded] = useState(false);
    const [menuItemsLoaded, setMenuItemsLoaded] = useState(false);
    const [loadError, setLoadError] = useState(null);

    useEffect(() => {
        const vendorsQuery = query(
            collection(db, "vendorapplications"),
            where("status", "==", "approved")
        );
        const unsubVendors = onSnapshot(
            vendorsQuery,
            (snap) => {
                setVendorDocs(snap.docs);
                setVendorsLoaded(true);
            },
            (err) => setLoadError(err.message)
        );

        const menuItemsQuery = query(
            collection(db, "menuItems"),
            where("status", "==", "approved")
        );
        const unsubMenuItems = onSnapshot(
            menuItemsQuery,
            (snap) => {
                setMenuItemDocs(snap.docs);
                setMenuItemsLoaded(true);
            },
            (err) => setLoadError(err.message)
        );

        return () => {
            unsubVendors();
            unsubMenuItems();
        };
    }, []);

    // Joins approved vendors with their approved+available menu items,
    // grouped by category, in the shape the UI below expects.
    const stalls = useMemo(() => {
        const itemsByVendor = {};
        for (const doc of menuItemDocs) {
            const data = doc.data();
            if (data.available === false) continue;
            const vendorId = data.vendorId || "";
            if (!itemsByVendor[vendorId]) itemsByVendor[vendorId] = [];
            itemsByVendor[vendorId].push({
                item: data.name || "",
                price: `TK ${Number(data.price || 0).toFixed(2)}`,
                category: data.category || "General",
            });
        }

        return vendorDocs.map((doc, i) => {
            const data = doc.data();
            const palette = PALETTE[i % PALETTE.length];
            const items = itemsByVendor[doc.id] || [];

            const byCategory = {};
            for (const item of items) {
                if (!byCategory[item.category]) byCategory[item.category] = [];
                byCategory[item.category].push(item);
            }

            return {
                id: i,
                docId: doc.id,
                name: data.name || "",
                cuisine: data.category || "General",
                emoji: palette.emoji,
                borderColor: palette.border,
                menu: Object.entries(byCategory).map(([category, catItems]) => ({
                    category,
                    items: catItems,
                })),
            };
        });
    }, [vendorDocs, menuItemDocs]);

    const cuisineFilters = useMemo(() => {
        const categories = [...new Set(stalls.map((s) => s.cuisine))].sort();
        return ["All", ...categories];
    }, [stalls]);

    const loaded = vendorsLoaded && menuItemsLoaded;

    const toggleStall = (id) => {
        setExpandedStalls((prev) => ({ ...prev, [id]: !prev[id] }));
    };

    const handleSearch = async (e) => {
        e.preventDefault();
        if (!query_.trim()) return;
        setLoading(true);
        setAiMessage("");

        try {
            const user = auth.currentUser;
            if (!user) {
                setAiMessage("Please sign in again.");
                setLoading(false);
                return;
            }
            const idToken = await user.getIdToken();

            const response = await fetch("/api/findFood", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${idToken}`,
                },
                body: JSON.stringify({
                    craving: query_,
                    stalls: stalls.map((s) => ({
                        id: s.id,
                        name: s.name,
                        cuisine: s.cuisine,
                        menu: s.menu,
                    })),
                }),
            });

            if (!response.ok) throw new Error(`Server returned ${response.status}`);

            const data = await response.json();
            const matched = stalls.filter((s) => data.matchIds.includes(s.id));
            // Preserve the AI's ranking order rather than the original array order.
            matched.sort((a, b) => data.matchIds.indexOf(a.id) - data.matchIds.indexOf(b.id));

            setAiMessage(data.message);
            setSearchResults(matched);
        } catch (err) {
            console.error(err);
            setAiMessage("Couldn't search right now — please try again.");
            setSearchResults([]);
        } finally {
            setLoading(false);
        }
    };

    const clearSearch = () => {
        setQuery("");
        setSearchResults(null);
        setAiMessage("");
        setActiveFilter("All");
    };

    const displayStalls = searchResults !== null
        ? searchResults
        : activeFilter === "All"
            ? stalls
            : stalls.filter((s) => s.cuisine === activeFilter);

    return (
        <div className="min-h-screen bg-gray-50">

            {/* Header */}
            <div className="bg-[#0A1628] text-white py-12 px-6 text-center relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-teal-500 opacity-5 rounded-full translate-x-20 -translate-y-20" />
                <div className="flex items-center justify-center gap-3 mb-3">
                    <UtensilsCrossed size={36} className="text-teal-400" />
                    <h1 className="text-4xl font-bold">NSU Cafeteria</h1>
                </div>
                <p className="text-blue-200 text-sm mb-8">Explore all stalls or search for what you feel like eating</p>

                {/* Search Bar */}
                <form onSubmit={handleSearch} className="max-w-2xl mx-auto flex gap-3">
                    <div className="flex-1 relative">
                        <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            value={query_}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder='Search food, cuisine, or stall name...'
                            className="w-full bg-white text-gray-700 rounded-xl pl-10 pr-4 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400 shadow-lg"
                        />
                        {query_ && (
                            <button type="button" onClick={clearSearch} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                                <X size={16} />
                            </button>
                        )}
                    </div>
                    <button
                        type="submit"
                        disabled={loading}
                        className="bg-teal-500 hover:bg-teal-600 text-white px-6 py-3.5 rounded-xl font-semibold flex items-center gap-2 transition disabled:opacity-50 shadow-lg"
                    >
                        {loading ? <Loader size={16} className="animate-spin" /> : <Search size={16} />}
                        {loading ? "Searching..." : "Search"}
                    </button>
                </form>
            </div>

            <div className="max-w-5xl mx-auto px-6 py-8">

                {/* AI Message */}
                {aiMessage && (
                    <div className="bg-teal-50 border border-teal-200 text-teal-700 rounded-xl px-5 py-4 mb-6 text-sm font-medium flex items-center justify-between">
                        <span>🤖 {aiMessage}</span>
                        <button onClick={clearSearch} className="text-teal-400 hover:text-teal-600 ml-4">
                            <X size={16} />
                        </button>
                    </div>
                )}

                {/* Load error */}
                {loadError && (
                    <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-5 py-4 mb-6 text-sm">
                        Error loading cafeteria data: {loadError}
                    </div>
                )}

                {/* Stats Bar */}
                {searchResults === null && loaded && (
                    <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-1.5">
                                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                                <span className="text-sm text-gray-500 font-medium">{stalls.length} Stalls</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-sm text-gray-400">
                                <Clock size={14} />
                                <span>Updated just now</span>
                            </div>
                        </div>
                    </div>
                )}

                {/* Cuisine Filters — only show when not searching */}
                {searchResults === null && loaded && (
                    <div className="flex gap-2 flex-wrap mb-6">
                        {cuisineFilters.map((f) => (
                            <button
                                key={f}
                                onClick={() => setActiveFilter(f)}
                                className={`px-4 py-2 rounded-full text-sm font-medium border transition ${activeFilter === f
                                    ? "bg-[#0A1628] text-white border-[#0A1628]"
                                    : "bg-white text-gray-500 border-gray-200 hover:border-teal-400 hover:text-teal-600"
                                    }`}
                            >
                                {f}
                            </button>
                        ))}
                    </div>
                )}

                {/* Search result heading */}
                {searchResults !== null && (
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="font-bold text-[#0A1628]">
                            {searchResults.length > 0
                                ? `${searchResults.length} stall${searchResults.length > 1 ? "s" : ""} found`
                                : "No stalls found"}
                        </h2>
                        <button
                            onClick={clearSearch}
                            className="text-sm text-teal-500 hover:underline flex items-center gap-1"
                        >
                            <X size={14} /> Clear search
                        </button>
                    </div>
                )}

                {/* Loading state */}
                {!loaded && (
                    <div className="text-center py-16">
                        <Loader size={32} className="animate-spin text-teal-400 mx-auto" />
                    </div>
                )}

                {/* No results */}
                {loaded && searchResults !== null && searchResults.length === 0 && (
                    <div className="text-center py-16 bg-white rounded-2xl border border-gray-100 shadow-sm">
                        <UtensilsCrossed size={48} className="text-gray-200 mx-auto mb-4" />
                        <p className="text-gray-400 font-medium">No stalls match your search</p>
                        <button onClick={clearSearch} className="bg-teal-500 text-white text-sm px-5 py-2 rounded-xl hover:bg-teal-600 transition mt-4">
                            Show All Stalls
                        </button>
                    </div>
                )}

                {/* No stalls at all yet */}
                {loaded && searchResults === null && stalls.length === 0 && (
                    <div className="text-center py-16 bg-white rounded-2xl border border-gray-100 shadow-sm">
                        <UtensilsCrossed size={48} className="text-gray-200 mx-auto mb-4" />
                        <p className="text-gray-400 font-medium">No stalls approved yet</p>
                    </div>
                )}

                {/* Stall Cards */}
                {loaded && (
                    <div className="space-y-4">
                        {displayStalls.map((stall) => {
                            const isExpanded = expandedStalls[stall.id];
                            return (
                                <div key={stall.id} className={`bg-white rounded-2xl shadow-sm border border-gray-100 border-l-4 ${stall.borderColor} overflow-hidden transition-all`}>

                                    {/* Stall Header */}
                                    <div
                                        className="p-5 cursor-pointer hover:bg-gray-50 transition"
                                        onClick={() => toggleStall(stall.id)}
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 bg-gray-50 rounded-xl flex items-center justify-center text-2xl border border-gray-100">
                                                    {stall.emoji}
                                                </div>
                                                <div>
                                                    <h3 className="font-bold text-[#0A1628] text-lg mb-0.5">{stall.name}</h3>
                                                    <div className="flex items-center gap-3 text-sm text-gray-400">
                                                        <span className="bg-gray-100 text-gray-500 text-xs px-2 py-0.5 rounded-full">{stall.cuisine}</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2 text-gray-400">
                                                <span className="text-xs hidden sm:block">{isExpanded ? "Hide menu" : "View menu"}</span>
                                                {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Menu — Expandable */}
                                    {isExpanded && (
                                        <div className="border-t border-gray-50 px-5 pb-5 pt-4">
                                            {stall.menu.length === 0 ? (
                                                <p className="text-sm text-gray-400">No menu items yet.</p>
                                            ) : (
                                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                                    {stall.menu.map((cat) => (
                                                        <div key={cat.category}>
                                                            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">{cat.category}</h4>
                                                            <div className="space-y-1.5">
                                                                {cat.items.map((item, idx) => (
                                                                    <div key={idx} className="flex items-center justify-between py-1.5 border-b border-gray-50 last:border-0">
                                                                        <span className="text-sm text-gray-700">{item.item}</span>
                                                                        <span className="text-sm font-semibold text-teal-600 ml-2 shrink-0">{item.price}</span>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}