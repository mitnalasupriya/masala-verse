export type Dish = {
  id: string; name: string; short: string; desc: string; ingredients: string[];
  colors: [string, string, string]; bg: string; accent: string; image: string; cutouts: string; cutoutCount: number;
  scene: string; sceneCopy: string;
};

export const DISHES: Dish[] = [
  { id: "hyderabadi-biryani", name: "Royal Hyderabadi Biryani", short: "Hyderabadi Biryani",
    desc: "Long-grain basmati sealed with saffron and slow-cooked until every grain carries the spice.",
    ingredients: ["Basmati rice", "Chicken", "Saffron", "Mint", "Fried onions", "Whole spices"],
    colors: ["#E6A23C", "#D9701C", "#C5A46D"], bg: "#2a1707", accent: "#E6A23C",
    image: "/dishes/hyderabadi-biryani.png", cutouts: "hyderabadi-biryani", cutoutCount: 12,
    scene: "The dum is sealed", sceneCopy: "Dough seals the handi. Steam does the rest." },
  { id: "butter-chicken", name: "Butter Chicken Royale", short: "Butter Chicken",
    desc: "Charred tandoori chicken folded into a silk tomato gravy, finished with cream and kasuri methi.",
    ingredients: ["Tandoori chicken", "Tomato gravy", "Butter", "Cream", "Kasuri methi"],
    colors: ["#D9531E", "#B3201F", "#FFF1DC"], bg: "#2b0d09", accent: "#E8692E",
    image: "/dishes/butter-chicken.png", cutouts: "butter-chicken", cutoutCount: 14,
    scene: "The gravy pour", sceneCopy: "A ladle of tomato silk, a swirl of cream." },
  { id: "tandoori-paneer", name: "Tandoori Paneer", short: "Tandoori Paneer",
    desc: "Marinated paneer, capsicum and onion blistered over live coals until the edges char.",
    ingredients: ["Paneer", "Yogurt", "Capsicum", "Onion", "Indian spices"],
    colors: ["#52634B", "#B3342B", "#C5A46D"], bg: "#14200f", accent: "#8FA882",
    image: "/dishes/tandoori-paneer.png", cutouts: "tandoori-paneer", cutoutCount: 12,
    scene: "Coals and skewers", sceneCopy: "Two minutes in the tandoor. Not one more." },
  { id: "masala-dosa", name: "Mysore Masala Dosa", short: "Masala Dosa",
    desc: "A paper-thin crisp dosa brushed with red chutney, filled with potato masala, served with coconut chutney and sambar.",
    ingredients: ["Crispy dosa", "Potato masala", "Coconut chutney", "Sambar"],
    colors: ["#E9B72E", "#FFF1DC", "#A9731F"], bg: "#2a2008", accent: "#F0C23F",
    image: "/dishes/masala-dosa.png", cutouts: "masala-dosa", cutoutCount: 12,
    scene: "Batter on the tawa", sceneCopy: "One circular sweep. Then it sings." },
  { id: "tandoori-tikka", name: "Smoky Tandoori Tikka", short: "Tandoori Tikka",
    desc: "Chicken tikka marinated overnight in yogurt, ginger, garlic and smoked chilli, charred at the edges.",
    ingredients: ["Chicken tikka", "Yogurt", "Ginger", "Garlic", "Smoky spices"],
    colors: ["#9E1B1B", "#E0561F", "#171310"], bg: "#1f0a0a", accent: "#E0561F",
    image: "/dishes/tandoori-tikka.png", cutouts: "tandoori-tikka", cutoutCount: 10,
    scene: "Skewers over fire", sceneCopy: "Overnight marinade, minutes of flame." },
  { id: "gulab-jamun", name: "Royal Gulab Jamun", short: "Gulab Jamun",
    desc: "Warm khoya dumplings soaked in saffron syrup, with cool rabri and crushed pistachios.",
    ingredients: ["Gulab jamun", "Saffron syrup", "Rabri", "Pistachios"],
    colors: ["#D9A08A", "#FFF1DC", "#5B3A29"], bg: "#2a1812", accent: "#E3AE96",
    image: "/dishes/gulab-jamun.png", cutouts: "gulab-jamun", cutoutCount: 14,
    scene: "The syrup dip", sceneCopy: "Still warm, then into the saffron syrup." },
];

export const cutout = (d: Dish, i: number) => `/cutouts/${d.cutouts}/${String(i % d.cutoutCount).padStart(2, "0")}.png`;
export const mod = (n: number, m: number) => ((n % m) + m) % m;
