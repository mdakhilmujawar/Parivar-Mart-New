// Parivar Mart - Mock Product Data Repository
const PRODUCTS = [
  {
    id: "prod-1",
    name: "Alphonso Mangoes (Premium)",
    image: "https://images.unsplash.com/photo-1553279768-865429fa0078?w=500&auto=format&fit=crop&q=60",
    category: "Fruits",
    price: 149,
    originalPrice: 199,
    rating: 4.8,
    stock: 12,
    description: "Sweet, juicy, and handpicked premium Alphonso mangoes direct from farms. Pack of 2."
  },
  {
    id: "prod-2",
    name: "Fresh Strawberries (Sweet)",
    image: "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=500&auto=format&fit=crop&q=60",
    category: "Fruits",
    price: 79,
    originalPrice: 99,
    rating: 4.5,
    stock: 25,
    description: "Plump and flavorful strawberries, perfect for desserts or snacking. Pack of 200g."
  },
  {
    id: "prod-3",
    name: "Shimla Red Apples",
    image: "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=500&auto=format&fit=crop&q=60",
    category: "Fruits",
    price: 120,
    originalPrice: 150,
    rating: 4.6,
    stock: 30,
    description: "Crispy and sweet red apples sourced from orchards of Shimla. Pack of 4 (approx. 500g)."
  },
  {
    id: "prod-4",
    name: "Fresh Organic Broccoli",
    image: "https://images.unsplash.com/photo-1584270354949-c26b0d5b4a0c?w=500&auto=format&fit=crop&q=60",
    category: "Vegetables",
    price: 49,
    originalPrice: 65,
    rating: 4.4,
    stock: 15,
    description: "Nutritious and clean organic broccoli heads, rich in vitamins. Pack of 1 (approx. 250g)."
  },
  {
    id: "prod-5",
    name: "Organic Hybrid Tomatoes",
    image: "https://images.unsplash.com/photo-1595855759920-86582396756a?w=500&auto=format&fit=crop&q=60",
    category: "Vegetables",
    price: 35,
    originalPrice: 50,
    rating: 4.3,
    stock: 40,
    description: "Firm, juicy, and pesticide-free hybrid red tomatoes. Pack of 500g."
  },
  {
    id: "prod-6",
    name: "Fresh Spinach (Palak)",
    image: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=500&auto=format&fit=crop&q=60",
    category: "Vegetables",
    price: 20,
    originalPrice: 30,
    rating: 4.2,
    stock: 20,
    description: "Freshly harvested green spinach leaves, washed and ready to cook. Bunch of 250g."
  },
  {
    id: "prod-7",
    name: "Amul Pasteurised Butter",
    image: "https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=500&auto=format&fit=crop&q=60",
    category: "Dairy",
    price: 56,
    originalPrice: 58,
    rating: 4.9,
    stock: 50,
    description: "Utterly butterly delicious pasteurized butter from Amul. Pack of 100g."
  },
  {
    id: "prod-8",
    name: "Amul Taaza Toned Milk",
    image: "https://images.unsplash.com/photo-1563636619-e9143da7973b?w=500&auto=format&fit=crop&q=60",
    category: "Dairy",
    price: 27,
    originalPrice: 28,
    rating: 4.7,
    stock: 60,
    description: "Fresh pasteurized toned milk, rich in nutrients. Tetrapack of 500ml."
  },
  {
    id: "prod-9",
    name: "Premium Fresh Paneer",
    image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=500&auto=format&fit=crop&q=60",
    category: "Dairy",
    price: 85,
    originalPrice: 100,
    rating: 4.7,
    stock: 18,
    description: "Soft and creamy fresh cottage cheese (Paneer), packed hygienically. Pack of 200g."
  },
  {
    id: "prod-10",
    name: "Classic Salted Potato Chips",
    image: "https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=500&auto=format&fit=crop&q=60",
    category: "Snacks",
    price: 20,
    originalPrice: 20,
    rating: 4.5,
    stock: 45,
    description: "Crispy and light classic salted potato chips. Perfect teatime snack. Pack of 50g."
  },
  {
    id: "prod-11",
    name: "Chocolate Chip Cookies",
    image: "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=500&auto=format&fit=crop&q=60",
    category: "Snacks",
    price: 40,
    originalPrice: 50,
    rating: 4.6,
    stock: 22,
    description: "Deliciously crunchy cookies loaded with rich chocolate chips. Pack of 120g."
  },
  {
    id: "prod-12",
    name: "Roasted Almonds (Badam)",
    image: "https://images.unsplash.com/photo-1508061253366-f7da158b6d46?w=500&auto=format&fit=crop&q=60",
    category: "Snacks",
    price: 189,
    originalPrice: 240,
    rating: 4.8,
    stock: 15,
    description: "Crunchy and healthy roasted almonds, source of dietary fiber. Pack of 200g."
  },
  {
    id: "prod-13",
    name: "Coca-Cola Soft Drink",
    image: "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=500&auto=format&fit=crop&q=60",
    category: "Drinks",
    price: 40,
    originalPrice: 45,
    rating: 4.4,
    stock: 80,
    description: "Refreshing carbonated soft drink, best served chilled. Bottle of 750ml."
  },
  {
    id: "prod-14",
    name: "Premium Coconut Water",
    image: "https://images.unsplash.com/photo-1525385133512-2f3bdd039054?w=500&auto=format&fit=crop&q=60",
    category: "Drinks",
    price: 49,
    originalPrice: 60,
    rating: 4.7,
    stock: 25,
    description: "100% natural, refreshing coconut water directly from coastal farms. Bottle of 200ml."
  },
  {
    id: "prod-15",
    name: "Fresh Orange Juice (No Sugar)",
    image: "https://images.unsplash.com/photo-1613478223719-2ab802602423?w=500&auto=format&fit=crop&q=60",
    category: "Drinks",
    price: 89,
    originalPrice: 110,
    rating: 4.5,
    stock: 14,
    description: "Freshly squeezed pulpy orange juice, zero preservatives. Bottle of 250ml."
  }
];

const CATEGORIES = [
  { name: "Fruits", icon: "fa-apple-whole" },
  { name: "Vegetables", icon: "fa-carrot" },
  { name: "Dairy", icon: "fa-cheese" },
  { name: "Snacks", icon: "fa-cookie" },
  { name: "Drinks", icon: "fa-wine-bottle" }
];
