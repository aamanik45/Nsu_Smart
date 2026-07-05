import { useState } from "react";
import { UtensilsCrossed, Search, Loader, Star, Clock, ChevronDown, ChevronUp, X } from "lucide-react";

const stalls = [
    {
        id: 1,
        name: "Mama's Kitchen",
        cuisine: "Malay",
        rating: 4.8,
        hours: "7:30 AM – 4:00 PM",
        status: "open",
        tag: "Most Popular",
        tagColor: "bg-amber-100 text-amber-700",
        borderColor: "border-amber-400",
        description: "Authentic Malay home-cooked meals made fresh every morning.",
        foods: ["nasi lemak", "fried rice", "rice", "chicken", "curry", "malay"],
        menu: [
            {
                category: "Rice Dishes", items: [
                    { item: "Nasi Lemak Special", price: "TK 6.50", popular: true },
                    { item: "Fried Rice with Chicken", price: "TK 7.00", popular: false },
                    { item: "Chicken Curry Rice", price: "TK 8.00", popular: true },
                    { item: "Nasi Campur", price: "TK 6.00", popular: false },
                ]
            },
            {
                category: "Sides", items: [
                    { item: "Sambal Sotong", price: "TK 4.00", popular: false },
                    { item: "Fried Egg", price: "TK 1.50", popular: false },
                ]
            },
            {
                category: "Drinks", items: [
                    { item: "Teh Tarik", price: "TK 2.00", popular: true },
                    { item: "Iced Milo", price: "TK 2.50", popular: false },
                    { item: "Air Sirap", price: "TK 1.50", popular: false },
                ]
            },
        ],
    },
    {
        id: 2,
        name: "Uncle Chin's",
        cuisine: "Chinese",
        rating: 4.6,
        hours: "8:00 AM – 5:00 PM",
        status: "open",
        tag: "Student Favourite",
        tagColor: "bg-blue-100 text-blue-700",
        borderColor: "border-blue-400",
        description: "Traditional Chinese comfort food — wonton, noodles, and more.",
        foods: ["noodles", "wonton", "fried noodles", "soup", "rice", "chinese"],
        menu: [
            {
                category: "Noodles", items: [
                    { item: "Wonton Noodle Soup", price: "TK 7.50", popular: true },
                    { item: "Fried Kuey Teow", price: "TK 6.00", popular: true },
                    { item: "Pan Mee", price: "TK 7.00", popular: false },
                    { item: "Dry Wonton Noodle", price: "TK 7.50", popular: false },
                ]
            },
            {
                category: "Rice", items: [
                    { item: "Chicken Rice", price: "TK 6.50", popular: true },
                    { item: "Roast Pork Rice", price: "TK 7.50", popular: false },
                ]
            },
            {
                category: "Drinks", items: [
                    { item: "Iced Milo", price: "TK 2.50", popular: false },
                    { item: "Chinese Tea", price: "TK 1.50", popular: false },
                    { item: "Soya Bean Milk", price: "TK 2.00", popular: true },
                ]
            },
        ],
    },
    {
        id: 3,
        name: "Spice Garden",
        cuisine: "Indian",
        rating: 4.7,
        hours: "7:00 AM – 4:30 PM",
        status: "open",
        tag: "Best Curry",
        tagColor: "bg-orange-100 text-orange-700",
        borderColor: "border-orange-400",
        description: "Authentic South Indian flavours — from roti to full briyani sets.",
        foods: ["roti", "curry", "rice", "briyani", "chapati", "dhal", "indian"],
        menu: [
            {
                category: "Bread", items: [
                    { item: "Roti Canai", price: "TK 2.00", popular: true },
                    { item: "Chapati with Dhal", price: "TK 4.50", popular: false },
                    { item: "Prata", price: "TK 2.50", popular: false },
                ]
            },
            {
                category: "Rice", items: [
                    { item: "Chicken Briyani", price: "TK 9.00", popular: true },
                    { item: "Mutton Briyani", price: "TK 11.00", popular: false },
                    { item: "Banana Leaf Rice", price: "TK 8.00", popular: true },
                ]
            },
            {
                category: "Drinks", items: [
                    { item: "Teh Tarik", price: "TK 2.00", popular: true },
                    { item: "Lassi", price: "TK 4.00", popular: false },
                    { item: "Mango Juice", price: "TK 3.50", popular: false },
                ]
            },
        ],
    },
    {
        id: 4,
        name: "Burger Bros",
        cuisine: "Western",
        rating: 4.5,
        hours: "10:00 AM – 8:00 PM",
        status: "open",
        tag: "Late Night",
        tagColor: "bg-red-100 text-red-700",
        borderColor: "border-red-400",
        description: "Juicy burgers and crispy fries — the campus comfort food.",
        foods: ["burger", "fries", "sandwich", "western", "beef", "chicken", "fast food"],
        menu: [
            {
                category: "Burgers", items: [
                    { item: "Double Beef Burger", price: "TK 10.00", popular: true },
                    { item: "Chicken Burger", price: "TK 8.50", popular: true },
                    { item: "Mushroom Swiss Burger", price: "TK 11.00", popular: false },
                    { item: "Veggie Burger", price: "TK 8.00", popular: false },
                ]
            },
            {
                category: "Sides", items: [
                    { item: "Fries (Large)", price: "TK 4.00", popular: true },
                    { item: "Onion Rings", price: "TK 4.50", popular: false },
                    { item: "Coleslaw", price: "TK 2.00", popular: false },
                ]
            },
            {
                category: "Drinks", items: [
                    { item: "Iced Lemon Tea", price: "TK 3.00", popular: false },
                    { item: "Milkshake", price: "TK 6.00", popular: true },
                    { item: "Mineral Water", price: "TK 1.50", popular: false },
                ]
            },
        ],
    },
    {
        id: 5,
        name: "Green Bowl",
        cuisine: "Healthy",
        rating: 4.4,
        hours: "8:00 AM – 5:00 PM",
        status: "open",
        tag: "Healthy Choice",
        tagColor: "bg-green-100 text-green-700",
        borderColor: "border-green-400",
        description: "Fresh, nutritious meals for health-conscious students.",
        foods: ["salad", "healthy", "vegetarian", "vegan", "wrap", "smoothie", "diet"],
        menu: [
            {
                category: "Bowls & Salads", items: [
                    { item: "Caesar Salad", price: "TK 9.00", popular: true },
                    { item: "Quinoa Power Bowl", price: "TK 11.00", popular: false },
                    { item: "Granola Yogurt Bowl", price: "TK 8.00", popular: true },
                ]
            },
            {
                category: "Wraps", items: [
                    { item: "Veggie Wrap", price: "TK 7.50", popular: true },
                    { item: "Grilled Chicken Wrap", price: "TK 9.00", popular: false },
                ]
            },
            {
                category: "Drinks", items: [
                    { item: "Fruit Smoothie", price: "TK 6.00", popular: true },
                    { item: "Green Detox Juice", price: "TK 7.00", popular: false },
                    { item: "Coconut Water", price: "TK 4.00", popular: false },
                ]
            },
        ],
    },
    {
        id: 6,
        name: "Tokyo Bites",
        cuisine: "Japanese",
        rating: 4.9,
        hours: "11:00 AM – 7:00 PM",
        status: "open",
        tag: "New & Trending",
        tagColor: "bg-purple-100 text-purple-700",
        borderColor: "border-purple-400",
        description: "Affordable Japanese street food — sushi, ramen, and more.",
        foods: ["sushi", "ramen", "japanese", "noodles", "rice", "bento"],
        menu: [
            {
                category: "Ramen", items: [
                    { item: "Tonkotsu Ramen", price: "TK 12.00", popular: true },
                    { item: "Shoyu Ramen", price: "TK 11.00", popular: false },
                    { item: "Spicy Miso Ramen", price: "TK 12.00", popular: true },
                ]
            },
            {
                category: "Rice", items: [
                    { item: "Chicken Bento Set", price: "TK 10.00", popular: true },
                    { item: "Salmon Onigiri", price: "TK 4.50", popular: false },
                    { item: "Teriyaki Chicken Rice", price: "TK 9.00", popular: true },
                ]
            },
            {
                category: "Drinks", items: [
                    { item: "Matcha Latte", price: "TK 6.00", popular: true },
                    { item: "Yuzu Lemonade", price: "TK 5.50", popular: false },
                    { item: "Green Tea", price: "TK 2.50", popular: false },
                ]
            },
        ],
    },
];

const cuisineFilters = ["All", "Malay", "Chinese", "Indian", "Western", "Healthy", "Japanese"];

export default function Cafeteria() {
    const [query, setQuery] = useState("");
    const [activeFilter, setActiveFilter] = useState("All");
    const [searchResults, setSearchResults] = useState(null);
    const [aiMessage, setAiMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [expandedStalls, setExpandedStalls] = useState({});

    const toggleStall = (id) => {
        setExpandedStalls((prev) => ({ ...prev, [id]: !prev[id] }));
    };

    const handleSearch = async (e) => {
        e.preventDefault();
        if (!query.trim()) return;
        setLoading(true);

        await new Promise((r) => setTimeout(r, 1000));

        const q = query.toLowerCase();
        const matched = stalls.filter((stall) =>
            stall.foods.some((food) => food.includes(q) || q.includes(food)) ||
            stall.cuisine.toLowerCase().includes(q) ||
            stall.name.toLowerCase().includes(q) ||
            stall.menu.some((cat) => cat.items.some((i) => i.item.toLowerCase().includes(q)))
        );

        const messages = {
            rice: "Great choice! Here are all stalls serving rice dishes today 🍚",
            burger: "Craving a burger? Here's where to get the best ones on campus! 🍔",
            noodles: "Noodle lover? These stalls have got you covered! 🍜",
            curry: "Spicy curry fans — you're in luck today! 🍛",
            healthy: "Great that you're eating healthy! Here are your best options 🥗",
            ramen: "Ramen time! Tokyo Bites has the best on campus 🍜",
            sushi: "Sushi cravings? Head to Tokyo Bites! 🍣",
            roti: "Fresh roti canai available right now! 🫓",
            chicken: "Chicken dishes available across multiple stalls today! 🍗",
        };

        const matchedMsg = Object.keys(messages).find((k) => q.includes(k));
        setAiMessage(
            matched.length > 0
                ? matchedMsg ? messages[matchedMsg] : `Found ${matched.length} stall${matched.length > 1 ? "s" : ""} serving "${query}" today! 🍽️`
                : `No stalls found for "${query}". Try: rice, burger, noodles, roti, sushi`
        );
        setSearchResults(matched);
        setLoading(false);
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
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder='Search food, cuisine, or stall name...'
                            className="w-full bg-white text-gray-700 rounded-xl pl-10 pr-4 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400 shadow-lg"
                        />
                        {query && (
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

                {/* Stats Bar */}
                {searchResults === null && (
                    <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-1.5">
                                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                                <span className="text-sm text-gray-500 font-medium">{stalls.length} Stalls Open Today</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-sm text-gray-400">
                                <Clock size={14} />
                                <span>Updated just now</span>
                            </div>
                        </div>
                    </div>
                )}

                {/* Cuisine Filters — only show when not searching */}
                {searchResults === null && (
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

                {/* No results */}
                {searchResults !== null && searchResults.length === 0 && (
                    <div className="text-center py-16 bg-white rounded-2xl border border-gray-100 shadow-sm">
                        <UtensilsCrossed size={48} className="text-gray-200 mx-auto mb-4" />
                        <p className="text-gray-400 font-medium">No stalls match your search</p>
                        <p className="text-gray-300 text-sm mt-1 mb-4">Try: rice, burger, noodles, roti, sushi, healthy</p>
                        <button onClick={clearSearch} className="bg-teal-500 text-white text-sm px-5 py-2 rounded-xl hover:bg-teal-600 transition">
                            Show All Stalls
                        </button>
                    </div>
                )}

                {/* Stall Cards */}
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
                                            {/* Cuisine Icon */}
                                            <div className="w-12 h-12 bg-gray-50 rounded-xl flex items-center justify-center text-2xl border border-gray-100">
                                                {stall.cuisine === "Malay" ? "🍛" :
                                                    stall.cuisine === "Chinese" ? "🥢" :
                                                        stall.cuisine === "Indian" ? "🫓" :
                                                            stall.cuisine === "Western" ? "🍔" :
                                                                stall.cuisine === "Healthy" ? "🥗" : "🍜"}
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2 mb-0.5">
                                                    <h3 className="font-bold text-[#0A1628] text-lg">{stall.name}</h3>
                                                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${stall.tagColor}`}>
                                                        {stall.tag}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-3 text-sm text-gray-400">
                                                    <span className="bg-gray-100 text-gray-500 text-xs px-2 py-0.5 rounded-full">{stall.cuisine}</span>
                                                    <span className="flex items-center gap-1">
                                                        <Star size={12} className="text-amber-400 fill-amber-400" />
                                                        {stall.rating}
                                                    </span>
                                                    <span className="flex items-center gap-1">
                                                        <Clock size={12} /> {stall.hours}
                                                    </span>
                                                    <span className="flex items-center gap-1 text-green-500 font-medium text-xs">
                                                        <div className="w-1.5 h-1.5 bg-green-400 rounded-full" /> Open
                                                    </span>
                                                </div>
                                                <p className="text-xs text-gray-400 mt-1">{stall.description}</p>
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
                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                            {stall.menu.map((cat) => (
                                                <div key={cat.category}>
                                                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">{cat.category}</h4>
                                                    <div className="space-y-1.5">
                                                        {cat.items.map((item) => (
                                                            <div key={item.item} className="flex items-center justify-between py-1.5 border-b border-gray-50 last:border-0">
                                                                <div className="flex items-center gap-2">
                                                                    {item.popular && (
                                                                        <span className="text-xs bg-amber-100 text-amber-600 px-1.5 py-0.5 rounded font-medium">★</span>
                                                                    )}
                                                                    <span className="text-sm text-gray-700">{item.item}</span>
                                                                </div>
                                                                <span className="text-sm font-semibold text-teal-600 ml-2 shrink-0">{item.price}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>

                {/* Popular Searches */}
                {searchResults === null && (
                    <div className="text-center mt-10">
                        <p className="text-gray-400 text-sm mb-3">🔍 Quick searches:</p>
                        <div className="flex flex-wrap justify-center gap-2">
                            {["Rice", "Burger", "Noodles", "Vegetarian", "Curry", "Ramen", "Healthy", "Roti"].map((tag) => (
                                <button
                                    key={tag}
                                    onClick={() => { setQuery(tag); }}
                                    className="bg-white border border-gray-200 text-gray-500 text-sm px-4 py-1.5 rounded-full hover:border-teal-400 hover:text-teal-600 transition shadow-sm"
                                >
                                    {tag}
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}