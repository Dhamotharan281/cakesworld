# Branch Isolation Business Rules

## Overview
This document outlines the strict branch-wise data isolation rules implemented in the MA Cake Platform to ensure each branch operates independently with complete data segregation.

---

## Core Principles

### 1. Data Ownership
- **Branch Admin** can ONLY create, read, update, and delete data for their own branch
- **Super Admin** can access and manage data across all branches
- **Employees** (Baker, Counter, Packaging, Delivery) can only access data from their assigned branch
- **Customers** can order from any branch but orders are branch-specific

### 2. Branch-Specific Resources
Each of the following resources MUST be linked to a specific branch:
- Products (Cakes)
- Inventory Items
- Employees
- Orders

---

## Detailed Rules by Resource

### Products
**Schema Fields:**
- `branchId` (required) - Reference to the branch
- `createdBy` (optional) - Reference to the admin who created it

**Rules:**
1. Branch Admin can ONLY create products for their own branch
2. Branch Admin can ONLY update/delete products from their own branch
3. Products from one branch CANNOT appear in another branch's catalog
4. Super Admin can create products for any branch
5. Customers can only see and order products from the selected branch

**Validation:**
- ✅ Branch Admin A creates product → `branchId` = Branch A
- ❌ Branch Admin A tries to create product with `branchId` = Branch B → **403 Forbidden**
- ✅ Customer orders from Branch A → Only Branch A products shown

---

### Inventory
**Schema Fields:**
- `branchId` (required) - Reference to the branch
- `createdBy` (optional) - Reference to the admin who created it

**Rules:**
1. Branch Admin can ONLY create inventory items for their own branch
2. Branch Admin can ONLY update/restock inventory from their own branch
3. Inventory deduction happens only from the order's branch inventory
4. Low-stock alerts are branch-specific
5. Super Admin can manage inventory for any branch

**Validation:**
- ✅ Branch Admin A creates inventory item → `branchId` = Branch A
- ❌ Branch Admin A tries to update inventory from Branch B → **403 Forbidden**
- ✅ Order placed at Branch A → Deduct from Branch A inventory only

---

### Employees
**Schema Fields:**
- `branchId` (required) - Reference to the branch
- `createdBy` (optional) - Reference to the admin who created them
- `role` - baker, counter_staff, packaging_staff, delivery

**Rules:**
1. Branch Admin can ONLY create employees for their own branch
2. Branch Admin can ONLY manage (update/activate/deactivate) employees from their own branch
3. Employees can ONLY be assigned to orders from their branch
4. Baker assignment must be from the same branch as the order
5. Delivery partner assignment must be from the same branch as the order
6. Super Admin can manage employees across all branches

**Validation:**
- ✅ Branch Admin A creates employee → `branchId` = Branch A
- ❌ Branch Admin A tries to update employee from Branch B → **403 Forbidden**
- ❌ Assign Baker from Branch B to Order from Branch A → **400 Bad Request**

---

### Orders
**Schema Fields:**
- `branch` (required) - Reference to the branch where order was placed
- `items` - Array of products (must all belong to the same branch)
- `assignedBaker` - Must belong to the order's branch
- `assignedDelivery` - Must belong to the order's branch

**Rules:**
1. Every order MUST belong to exactly one branch
2. ALL products in an order MUST belong to the SAME branch
3. Cross-branch product ordering is **STRICTLY PROHIBITED**
4. Branch Admin can ONLY view/manage orders from their own branch
5. Assigned employees (baker, delivery) MUST belong to the order's branch
6. Order status updates can only be done by the branch admin of that branch
7. Super Admin can view/manage orders from all branches

**Validation:**
- ✅ Customer orders 3 cakes from Branch A → All products from Branch A
- ❌ Customer tries to order 2 cakes from Branch A + 1 from Branch B → **400 Bad Request**
- ❌ Branch Admin A tries to update order from Branch B → **403 Forbidden**
- ❌ Assign delivery partner from Branch B to order from Branch A → **400 Bad Request**

---

## Analytics Rules

### Branch-Level Analytics
When viewing analytics for a specific branch, the system MUST use ONLY that branch's data:

**Included Data:**
- ✅ Branch-specific products
- ✅ Branch-specific inventory
- ✅ Branch-specific employees
- ✅ Branch-specific orders
- ✅ Branch-specific revenue
- ✅ Branch-specific customers (who ordered from that branch)

**Excluded Data:**
- ❌ Products from other branches
- ❌ Orders from other branches
- ❌ Employees from other branches
- ❌ Inventory from other branches

**Metrics Calculated Per Branch:**
- Total revenue
- Total orders
- Best-selling cakes
- Average order value
- Customer growth
- Peak ordering times
- Employee performance
- Inventory turnover
- Stock levels

### Super Admin Analytics
- Can view aggregated data across all branches
- Can view individual branch analytics
- Can compare branch performance
- Cannot mix unrelated branch data in single reports

---

## API Endpoint Access Control

### Products
```
POST   /api/products              → Branch Admin: Own branch only
PUT    /api/products/:id          → Branch Admin: Own branch products only
DELETE /api/products/:id          → Branch Admin: Own branch products only
PATCH  /api/products/:id/toggle   → Branch Admin: Own branch products only
```

### Inventory
```
POST   /api/inventory             → Branch Admin: Own branch only
PUT    /api/inventory/:id         → Branch Admin: Own branch items only
PATCH  /api/inventory/:id/restock → Branch Admin: Own branch items only
DELETE /api/inventory/:id         → Branch Admin: Own branch items only
```

### Employees
```
POST   /api/employees             → Branch Admin: Own branch only
PUT    /api/employees/:id         → Branch Admin: Own branch employees only
PATCH  /api/employees/:id/toggle  → Branch Admin: Own branch employees only
```

### Orders
```
POST   /api/orders                → Customer: Products must be from same branch
GET    /api/orders/branch         → Branch Admin: Own branch orders only
PATCH  /api/orders/:id/status     → Branch Admin: Own branch orders only
PATCH  /api/orders/:id/cancel     → Branch Admin: Own branch orders only
```

---

## Error Messages

### 403 Forbidden Errors
- "Cannot create products for other branches"
- "Cannot create inventory for other branches"
- "Cannot create employees for other branches"
- "Not authorized to update this order"
- "Not authorized to cancel this order"
- "Cannot access [resource] from another branch"

### 400 Bad Request Errors
- "Product \"[name]\" does not belong to the selected branch"
- "Cross-branch ordering is not allowed"
- "Baker must belong to the same branch as the order"
- "Delivery partner must belong to the same branch as the order"
- "Branch ID is required"

---

## Implementation Details

### Middleware
**branchValidation.js** provides:
1. `validateBranchAccess(resourceType)` - Validates branch admin can only access their own branch resources
2. `validateOrderProducts` - Ensures all products in order belong to same branch
3. `validateOrderEmployees` - Ensures assigned employees belong to order's branch

### Database Indexes
```javascript
// Product
productSchema.index({ branchId: 1, isAvailable: 1 });

// Inventory
inventorySchema.index({ branchId: 1 });

// Order
orderSchema.index({ branch: 1, status: 1 });
```

### Query Patterns
```javascript
// Branch Admin - Always filter by their branchId
const branchId = req.user.branchId;
const products = await Product.find({ branchId });

// Super Admin - Can query any branch
const branchId = req.query.branchId || req.body.branchId;
const products = await Product.find({ branchId });
```

---

## Testing Checklist

### Product Isolation
- [ ] Branch Admin A cannot create product for Branch B
- [ ] Branch Admin A cannot update product from Branch B
- [ ] Branch Admin A cannot delete product from Branch B
- [ ] Branch Admin A cannot toggle availability of product from Branch B

### Inventory Isolation
- [ ] Branch Admin A cannot create inventory for Branch B
- [ ] Branch Admin A cannot update inventory from Branch B
- [ ] Branch Admin A cannot restock inventory from Branch B
- [ ] Branch Admin A cannot delete inventory from Branch B

### Employee Isolation
- [ ] Branch Admin A cannot create employee for Branch B
- [ ] Branch Admin A cannot update employee from Branch B
- [ ] Branch Admin A cannot toggle employee status from Branch B

### Order Isolation
- [ ] Customer cannot order products from multiple branches in single order
- [ ] Branch Admin A cannot view orders from Branch B
- [ ] Branch Admin A cannot update order status for orders from Branch B
- [ ] Cannot assign baker from Branch B to order from Branch A
- [ ] Cannot assign delivery partner from Branch B to order from Branch A

### Analytics Isolation
- [ ] Branch A analytics only show Branch A data
- [ ] Branch A best-selling cakes only from Branch A products
- [ ] Branch A revenue only from Branch A orders
- [ ] Branch A employee performance only for Branch A employees

---

## Summary

**Key Takeaway:** Each branch operates as an independent entity with complete data segregation. Branch Admins have full control over their branch but ZERO access to other branches. Only Super Admin can access cross-branch data.

This ensures:
- Data privacy between branches
- Accurate branch-level reporting
- Clear accountability
- Scalable multi-branch operations
- No data leakage between branches
