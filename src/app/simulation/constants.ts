import { Sun, CloudRain, CloudLightning, Cloud, Terminal, Globe, Zap, Sparkles } from "lucide-react";

export const API_BASE = (typeof window !== 'undefined' ? localStorage.getItem("API_BASE_URL") : null) || process.env.NEXT_PUBLIC_BACKEND_URL || "http://127.0.0.1:8000";

export const getImageUrl = (url?: string) => {
    if (!url || url === "") return undefined;
    if (url.startsWith("http") || url.startsWith("data:")) return url;

    // If it starts with / or is a known local public directory, treat as frontend-relative
    if (url.startsWith("/") || url.startsWith("generated_images/") || url.startsWith("kendra/")) {
        return url.startsWith("/") ? url : `/${url}`;
    }

    // Otherwise, assume it's a backend-hosted asset
    return `${API_BASE}${url.startsWith("/") ? "" : "/"}${url}`;
};

export const sameId = (a: any, b: any) => String(a) === String(b);

export const TimeOfDayGradient: Record<string, string> = {
    morning: "from-amber-900/15 via-transparent",
    afternoon: "from-sky-900/15 via-transparent",
    evening: "from-orange-900/15 via-transparent",
    night: "from-indigo-900/15 via-transparent",
};

export const WeatherConfig = {
    Sunny: {
        icon: Sun,
        color: "text-amber-400",
        active: "bg-amber-400/10 border-amber-400/30",
    },
    Rainy: {
        icon: CloudRain,
        color: "text-sky-400",
        active: "bg-sky-400/10 border-sky-400/30",
    },
    Stormy: {
        icon: CloudLightning,
        color: "text-violet-400",
        active: "bg-violet-400/10 border-violet-400/30",
    },
    Cloudy: {
        icon: Cloud,
        color: "text-slate-400",
        active: "bg-slate-400/10 border-slate-400/25",
    },
};

export const ProviderOptions = [
    {
        id: "ollama",
        label: "Ollama",
        sub: "Local · Llama 3",
        icon: Terminal,
    },
    {
        id: "remote",
        label: "Remote",
        sub: "Free API",
        icon: Globe,
    },
    {
        id: "openrouter",
        label: "OpenRouter",
        sub: "Gemini Flash",
        icon: Zap,
    },
    {
        id: "perchance",
        label: "Perchance",
        sub: "Browser · AI Text",
        icon: Sparkles,
    },
];

export const ArtStyleOptions = [
    { id: "Painted Anime Plus", label: "Painted Anime Plus", sub: "Painted anime style" },
    { id: "Painted Anime", label: "Painted Anime", sub: "Painted anime style" },
    { id: "No style", label: "No Style", sub: "Default generation" },

    { id: "NSFW - Realistic", label: "NSFW - Realistic", sub: "Unfiltered photo" },
    { id: "NSFW - Realistic (Stronger)", label: "NSFW - Realistic", sub: "Unfiltered photo" },

    { id: "Realistic images", label: "Realistic Images", sub: "High fidelity" },
    { id: "Professional Photo", label: "Professional Photo", sub: "Studio lighting" },
    { id: "Casual Photo", label: "Casual Photo", sub: "Natural lighting" },
    { id: "Realistic Humans", label: "Realistic Humans", sub: "Human realism" },
    { id: "Realistic Human Generated", label: "Realistic Human Generated", sub: "AI generated humans" },

    { id: "Cinematic", label: "Cinematic", sub: "Movie style" },

    { id: "Anime", label: "Anime", sub: "Stylized animation" },
    { id: "NSFW Anime", label: "NSFW Anime", sub: "Stylized animation" },
    { id: "NSFW Anime (Stronger)", label: "NSFW Anime", sub: "Stylized animation" },
    { id: "NSFW Painted Anime", label: "NSFW Painted Anime", sub: "Painterly anime NSFW" },

    { id: "Drawn Anime", label: "Drawn Anime", sub: "Hand-drawn anime" },
    { id: "Cute Anime", label: "Cute Anime", sub: "Cute anime aesthetic" },
    { id: "Soft Anime", label: "Soft Anime", sub: "Soft anime rendering" },
    { id: "Mix Anime", label: "Mix Anime", sub: "Mixed anime styles" },
    { id: "Vintage Anime", label: "Vintage Anime", sub: "Retro anime style" },
    { id: "Neon Vintage Anime", label: "Neon Vintage Anime", sub: "Retro neon anime" },
    { id: "50s Informacial Anime", label: "50s Informacial Anime", sub: "1950s anime commercial style" },

    { id: "Studio Gibli", label: "Studio Gibli", sub: "Ghibli-inspired art" },
    { id: "Waifu", label: "Waifu", sub: "Anime waifu art" },
    { id: "Neko (Catgirl)", label: "Neko (Catgirl)", sub: "Anime catgirl style" },
    { id: "Dragonball", label: "Dragonball", sub: "Dragonball inspired style" },
    { id: "YuGiOh Art", label: "YuGiOh Art", sub: "YuGiOh inspired style" },

    { id: "Digital Painting", label: "Digital Painting", sub: "Modern illustration" },
    { id: "Painterly", label: "Painterly", sub: "Painterly artwork" },
    { id: "Concept Art", label: "Concept Art", sub: "Game/Movie concept" },
    { id: "Concept Sketch", label: "Concept Sketch", sub: "Rough concept sketch" },

    { id: "Oil Painting", label: "Oil Painting", sub: "Traditional oil paint" },
    { id: "Oil Painting - Realistic", label: "Oil Painting - Realistic", sub: "Realistic oil painting" },
    { id: "Oil Painting - Old", label: "Oil Painting - Old", sub: "Old master oil painting" },

    { id: "Fantasy Painting", label: "Fantasy Painting", sub: "Fantasy artwork" },
    { id: "Fantasy Landscape", label: "Fantasy Landscape", sub: "Fantasy scenery" },
    { id: "Fantasy Potrait", label: "Fantasy Potrait", sub: "Fantasy character art" },

    { id: "Fantasy World Map", label: "Fantasy World Map", sub: "Fantasy cartography" },
    { id: "Fantasy City Map", label: "Fantasy City Map", sub: "Fantasy city layout" },
    { id: "Old World Map", label: "Old World Map", sub: "Ancient map design" },

    { id: "League Of Legends", label: "League Of Legends", sub: "LoL inspired splash art" },
    { id: "Final Fantasy", label: "Final Fantasy", sub: "Final Fantasy style" },
    { id: "Terraria", label: "Terraria", sub: "Terraria inspired art" },
    { id: "Undertale", label: "Undertale", sub: "Undertale inspired style" },
    { id: "ENA", label: "ENA", sub: "ENA surreal style" },

    { id: "Star Wars Character", label: "Star Wars Character", sub: "Star Wars inspired character" },
    { id: "Star Wars Battle", label: "Star Wars Battle", sub: "Epic sci-fi battle" },

    { id: "3D Disney Character", label: "3D Disney Character", sub: "Disney 3D style" },
    { id: "2D Disney Character", label: "2D Disney Character", sub: "Disney 2D style" },
    { id: "Disney Sketch", label: "Disney Sketch", sub: "Disney sketch art" },

    { id: "3D Pokemon", label: "3D Pokemon", sub: "3D Pokemon style" },
    { id: "Painted Pokemon", label: "Painted Pokemon", sub: "Painted Pokemon art" },
    { id: "2D Pokemon", label: "2D Pokemon", sub: "Classic Pokemon art" },

    { id: "90s Comic", label: "90s Comic", sub: "Bold outlines, vibrant colors" },
    { id: "90s Superhero Comic", label: "90s Superhero Comic", sub: "90s superhero comic style" },
    { id: "Franco Belgian Comic", label: "Franco Belgian Comic", sub: "French comic style" },
    { id: "Tintin Comic", label: "Tintin Comic", sub: "Tintin inspired comic" },
    { id: "Vintage Comic", label: "Vintage Comic", sub: "Old comic style" },

    { id: "Manga", label: "Manga", sub: "Japanese comic style" },
    { id: "Vintage Manga", label: "Vintage Manga", sub: "Retro manga style" },

    { id: "Pixel Art", label: "Pixel Art", sub: "Retro pixel graphics" },
    { id: "Crayon Drawing", label: "Crayon Drawing", sub: "Childlike crayon art" },
    { id: "Pencil", label: "Pencil", sub: "Pencil sketch style" },
    { id: "Watercolor", label: "Watercolor", sub: "Soft watercolor art" },

    { id: "Illustration", label: "Illustration", sub: "Illustrated artwork" },
    { id: "Flat Illustration", label: "Flat Illustration", sub: "Minimal flat design" },

    { id: "Tattoo Design", label: "Tattoo Design", sub: "Tattoo artwork" },
    { id: "Traditional Japanese", label: "Traditional Japanese", sub: "Japanese traditional art" },
    { id: "Nihonga Painting", label: "Nihonga Painting", sub: "Japanese Nihonga painting" },

    { id: "Claymation", label: "Claymation", sub: "Clay stop-motion style" },
    { id: "Cartoon", label: "Cartoon", sub: "Cartoon illustration" },
    { id: "Cute Figurine", label: "Cute Figurine", sub: "Mini collectible style" },
    { id: "3D Emoji", label: "3D Emoji", sub: "3D emoji render" },

    { id: "50s Enamel Sign", label: "50s Enamel Sign", sub: "Vintage enamel advertising" },
    { id: "Vintage Pulp Art", label: "Vintage Pulp Art", sub: "Retro pulp illustration" },

    { id: "1990s Photo", label: "1990s Photo", sub: "1990s photography" },
    { id: "1980s Photo", label: "1980s Photo", sub: "1980s photography" },
    { id: "1970s Photo", label: "1970s Photo", sub: "1970s photography" },
    { id: "1960s Photo", label: "1960s Photo", sub: "1960s photography" },
    { id: "1950s Photo", label: "1950s Photo", sub: "1950s photography" },
    { id: "1940s Photo", label: "1940s Photo", sub: "1940s photography" },
    { id: "1930s Photo", label: "1930s Photo", sub: "1930s photography" },
    { id: "1920s Photo", label: "1920s Photo", sub: "1920s photography" },

    { id: "Medieval", label: "Medieval", sub: "Medieval era art" },
    { id: "MTG Card", label: "MTG Card", sub: "Magic the Gathering card art" },

    { id: "Jester", label: "Jester", sub: "Jester inspired character" },
    { id: "Ninja", label: "Ninja", sub: "Stealth ninja style" },
    { id: "American Girl", label: "American Girl", sub: "American portrait style" },

    { id: "Random Girl 1", label: "Random Girl 1", sub: "Randomized female portrait" },
    { id: "Random Girl 2", label: "Random Girl 2", sub: "Randomized female portrait" },

    { id: "Webcore", label: "Webcore", sub: "Internet-core aesthetic" },
    { id: "Cursed Photo", label: "Cursed Photo", sub: "Disturbing cursed image" },

    { id: "Developed by 9gin", label: "Developed by 9gin", sub: "Signature style" },

    { id: "Anti-NSFW", label: "Anti-NSFW", sub: "Safe filtered generation" },
];