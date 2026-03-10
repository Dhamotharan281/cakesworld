// Run this in browser console while logged in as branch admin
const products = [
  {
    name: "Chocolate Truffle Cake",
    description: "Rich layered chocolate cake with silky truffle ganache and dark chocolate frosting",
    price: 799,
    offerPrice: 649,
    category: "675a1234567890abcdef1234",
    type: "veg",
    images: ["https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&q=80"]
  },
  {
    name: "Red Velvet Cake", 
    description: "Classic moist red velvet layers with creamy cheese frosting and subtle cocoa flavor",
    price: 849,
    offerPrice: 699,
    category: "675a1234567890abcdef1234",
    type: "veg",
    images: ["https://images.unsplash.com/photo-1616541823729-00fe0aacd32c?auto=format&fit=crop&q=80"]
  },
  {
    name: "Black Forest Cake",
    description: "Chocolate sponge with whipped cream, cherries and chocolate shavings – timeless classic", 
    price: 699,
    offerPrice: 579,
    category: "675a1234567890abcdef1234",
    type: "veg",
    images: ["https://images.unsplash.com/photo-1586985289906-8d2a31e3a8d4?auto=format&fit=crop&q=80"]
  }
];

// Add products one by one
async function addProducts() {
  for (const product of products) {
    try {
      const response = await fetch('/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${JSON.parse(localStorage.getItem('ma-cake-auth')).state.token}`
        },
        body: JSON.stringify({...product, flavour: 'other', weight: '500g'})
      });
      const result = await response.json();
      console.log('Added:', product.name, result);
    } catch (error) {
      console.error('Error adding', product.name, error);
    }
  }
}

addProducts();