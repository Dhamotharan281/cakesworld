// Copy and paste this entire script in browser console while logged in as branch admin

const products = [
  {
    "productName": "Chocolate Truffle Cake",
    "description": "Rich layered chocolate cake with silky truffle ganache and dark chocolate frosting",
    "price": 799,
    "offerPrice": 649,
    "images": ["https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&q=80"]
  },
  {
    "productName": "Red Velvet Cake",
    "description": "Classic moist red velvet layers with creamy cheese frosting and subtle cocoa flavor",
    "price": 849,
    "offerPrice": 699,
    "images": ["https://images.unsplash.com/photo-1616541823729-00fe0aacd32c?auto=format&fit=crop&q=80"]
  },
  {
    "productName": "Black Forest Cake",
    "description": "Chocolate sponge with whipped cream, cherries and chocolate shavings – timeless classic",
    "price": 699,
    "offerPrice": 579,
    "images": ["https://images.unsplash.com/photo-1586985289906-8d2a31e3a8d4?auto=format&fit=crop&q=80"]
  },
  {
    "productName": "Vanilla Birthday Cake",
    "description": "Light and fluffy vanilla sponge with buttercream frosting and elegant decorations",
    "price": 649,
    "offerPrice": 549,
    "images": ["https://images.unsplash.com/photo-1562440499-64c9a111f713?auto=format&fit=crop&q=80"]
  },
  {
    "productName": "Pineapple Cake",
    "description": "Fresh pineapple chunks in moist vanilla cake with whipped cream frosting",
    "price": 599,
    "offerPrice": 499,
    "images": ["https://images.unsplash.com/photo-1550617931-eb3a88e84519?auto=format&fit=crop&q=80"]
  },
  {
    "productName": "Butterscotch Cake",
    "description": "Caramelized butterscotch flavor with crunchy praline and smooth buttercream",
    "price": 729,
    "offerPrice": 599,
    "images": ["https://images.unsplash.com/photo-1623130856760-6e6c4e0d8b0e?auto=format&fit=crop&q=80"]
  },
  {
    "productName": "Chocolate Fudge Cake",
    "description": "Dense, fudgy chocolate cake with rich ganache topping and chocolate curls",
    "price": 899,
    "offerPrice": 749,
    "images": ["https://images.unsplash.com/photo-1606890658317-7d14490dcd4d?auto=format&fit=crop&q=80"]
  },
  {
    "productName": "Strawberry Cream Cake",
    "description": "Fresh strawberries layered in vanilla sponge with light whipped cream",
    "price": 679,
    "offerPrice": 559,
    "images": ["https://images.unsplash.com/photo-1563208282-7d1d8a076f62?auto=format&fit=crop&q=80"]
  },
  {
    "productName": "Mango Mousse Cake",
    "description": "Tropical mango mousse on light sponge base – perfect summer birthday treat",
    "price": 749,
    "offerPrice": 619,
    "images": ["https://images.unsplash.com/photo-1560008588-0d0ec9a074e3?auto=format&fit=crop&q=80"]
  },
  {
    "productName": "Oreo Chocolate Cake",
    "description": "Cookies & cream delight with Oreo chunks in chocolate layers and frosting",
    "price": 829,
    "offerPrice": 679,
    "images": ["https://images.unsplash.com/photo-1622803966105-0a1046d6a2a8?auto=format&fit=crop&q=80"]
  }
];

async function addAllProducts() {
  const token = JSON.parse(localStorage.getItem('ma-cake-auth')).state.token;
  
  for (let i = 0; i < products.length; i++) {
    const product = products[i];
    try {
      const response = await fetch('/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name: product.productName,
          description: product.description,
          price: product.price,
          offerPrice: product.offerPrice,
          category: "675a1234567890abcdef1234",
          type: "veg",
          images: product.images,
          flavour: 'other',
          weight: '500g'
        })
      });
      const result = await response.json();
      console.log(`${i+1}/${products.length} Added:`, product.productName, result.success ? '✅' : '❌');
    } catch (error) {
      console.error(`Error adding ${product.productName}:`, error);
    }
    await new Promise(resolve => setTimeout(resolve, 200));
  }
  console.log('✅ All products added! Refresh the page to see them.');
}

addAllProducts();