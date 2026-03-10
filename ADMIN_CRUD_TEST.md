# Admin CRUD Test Guide

## Test Branch Admin CRUD Operations

### 1. Create Branch (Super Admin)
```bash
POST /api/branches
Headers: Authorization: Bearer <super_admin_token>
Body: {
  "name": "MA Cake - Chennai",
  "branchCode": "BR001",
  "location": "Anna Nagar, Chennai",
  "address": {
    "line1": "14, 3rd Street",
    "city": "Chennai",
    "state": "Tamil Nadu",
    "pincode": "600040"
  },
  "phone": "+91 98765 43210",
  "email": "chennai@macake.com",
  "adminEmail": "chennai@macake.com",
  "adminPassword": "branch123",
  "adminName": "Arjun Kumar"
}
```

### 2. Login as Branch Admin
```bash
POST /api/auth/login
Body: {
  "email": "chennai@macake.com",
  "password": "branch123"
}
```

### 3. Create Product (Branch Admin)
```bash
POST /api/products
Headers: Authorization: Bearer <branch_admin_token>
Body: {
  "name": "Chocolate Cake",
  "description": "Rich chocolate cake",
  "price": 500,
  "category": "<category_id>",
  "flavour": "chocolate",
  "type": "veg",
  "weight": "500g"
}
```

### 4. Create Inventory (Branch Admin)
```bash
POST /api/inventory
Headers: Authorization: Bearer <branch_admin_token>
Body: {
  "itemName": "Flour",
  "unit": "kg",
  "currentQuantity": 50,
  "minQuantity": 10,
  "unitPrice": 40,
  "category": "ingredients"
}
```

### 5. Create Employee (Branch Admin)
```bash
POST /api/employees
Headers: Authorization: Bearer <branch_admin_token>
Body: {
  "name": "Ravi Kumar",
  "email": "ravi@macake.com",
  "password": "test123",
  "role": "baker",
  "phone": "+91 98765 00001"
}
```

### 6. Update Product (Branch Admin)
```bash
PUT /api/products/:id
Headers: Authorization: Bearer <branch_admin_token>
Body: {
  "price": 550
}
```

### 7. Delete Product (Branch Admin)
```bash
DELETE /api/products/:id
Headers: Authorization: Bearer <branch_admin_token>
```

## Expected Results
✅ Branch Admin can CREATE products, inventory, employees for their branch
✅ Branch Admin can UPDATE products, inventory, employees from their branch
✅ Branch Admin can DELETE products, inventory, employees from their branch
❌ Branch Admin CANNOT access other branch resources
