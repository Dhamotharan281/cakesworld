# ✅ Branch Code Feature - Implementation Guide

## 🎯 Feature Added: Branch Code System

Your MA Cake Platform now supports **unique branch codes** for better branch identification and management.

---

## ✨ What's New

### Branch Model Updates
- ✅ **Branch Code** field added (required, unique, uppercase)
- ✅ Full address structure (line1, city, state, pincode)
- ✅ All fields properly validated

### Branch Creation Form Updates
- ✅ Branch Code input field (e.g., BR001, BR002)
- ✅ Complete address fields (street, city, state, pincode)
- ✅ Delivery radius configuration
- ✅ Auto-uppercase for branch codes
- ✅ Duplicate code validation

### Backend Updates
- ✅ Branch code uniqueness validation
- ✅ Uppercase transformation
- ✅ Enhanced error messages
- ✅ Migration script for existing branches

---

## 📋 Branch Fields (Complete List)

| Field | Type | Required | Example |
|-------|------|----------|---------|
| Branch Name | String | ✅ | MA Cake - Chennai |
| Branch Code | String | ✅ | BR001 |
| Location | String | ✅ | Anna Nagar, Chennai |
| Address Line 1 | String | ✅ | 14, 3rd Street |
| City | String | ✅ | Chennai |
| State | String | ✅ | Tamil Nadu |
| Pincode | String | ✅ | 600040 |
| Contact Number | String | ✅ | +91 98765 43210 |
| Email | String | ✅ | chennai@macake.com |
| Opening Time | Time | ✅ | 08:00 |
| Closing Time | Time | ✅ | 22:00 |
| Delivery Radius | Number | ✅ | 15 km |
| Branch Status | Boolean | ✅ | Active/Inactive |
| Branch Admin | Reference | ✅ | Auto-created |

---

## 🚀 How to Use

### For New Installations

1. **Run Seed Script:**
```bash
cd backend
npm run seed
```

This creates sample branches with codes:
- BR001 – Chennai
- BR002 – Bangalore

### For Existing Installations

1. **Run Migration Script:**
```bash
cd backend
npm run migrate:branch-codes
```

This automatically assigns codes to existing branches:
- First branch → BR001
- Second branch → BR002
- Third branch → BR003
- And so on...

2. **Restart Backend:**
```bash
npm run dev
```

---

## 🎨 Creating a New Branch

### Step 1: Login as Super Admin
```
Email: admin@macake.com
Password: admin123
```

### Step 2: Navigate to Branch Management
```
URL: /super-admin/branches
```

### Step 3: Click "Add New Branch"

### Step 4: Fill Branch Details (Step 1 of 2)

**Branch Information:**
- Branch Name: `MA Cake - Pondicherry`
- Branch Code: `BR003` (auto-uppercase)
- Location: `White Town, Pondicherry`
- Contact Number: `+91 98765 43212`
- Branch Email: `pondicherry@macake.com`

**Address:**
- Street Address: `25, Beach Road`
- City: `Pondicherry`
- State: `Puducherry`
- Pincode: `605001`

**Timings:**
- Opening Time: `08:00`
- Closing Time: `22:00`

**Delivery:**
- Delivery Radius: `12 km`

### Step 5: Fill Admin Details (Step 2 of 2)

- Admin Full Name: `Ravi Kumar`
- Admin Email: `ravi.pondicherry@macake.com`
- Admin Password: `branch123`

### Step 6: Click "Create Branch"

---

## 📊 Branch Code Format

### Recommended Format
```
BR + 3-digit number
```

### Examples
- `BR001` – Chennai
- `BR002` – Bangalore
- `BR003` – Pondicherry
- `BR004` – Coimbatore
- `BR005` – Trichy
- `BR006` – Madurai

### Rules
- ✅ Unique across all branches
- ✅ Auto-converted to uppercase
- ✅ Maximum 10 characters
- ✅ Can include letters and numbers
- ✅ No special characters recommended

---

## 🔧 Technical Details

### Database Schema
```javascript
{
  name: String (required),
  branchCode: String (required, unique, uppercase),
  location: String (required),
  address: {
    line1: String,
    city: String,
    state: String,
    pincode: String
  },
  phone: String (required),
  email: String (required, unique),
  openingTime: String (default: '08:00'),
  closingTime: String (default: '22:00'),
  deliveryRadius: Number (default: 10),
  isActive: Boolean (default: true),
  adminId: ObjectId (ref: User)
}
```

### API Endpoint
```http
POST /api/branches
Authorization: Bearer <super_admin_token>

Body:
{
  "name": "MA Cake - Pondicherry",
  "branchCode": "BR003",
  "location": "White Town, Pondicherry",
  "address": {
    "line1": "25, Beach Road",
    "city": "Pondicherry",
    "state": "Puducherry",
    "pincode": "605001"
  },
  "phone": "+91 98765 43212",
  "email": "pondicherry@macake.com",
  "openingTime": "08:00",
  "closingTime": "22:00",
  "deliveryRadius": 12,
  "adminName": "Ravi Kumar",
  "adminEmail": "ravi.pondicherry@macake.com",
  "adminPassword": "branch123"
}
```

### Validation Rules
- ✅ Branch code must be unique
- ✅ Email must be unique
- ✅ All required fields must be provided
- ✅ Pincode must be 6 digits
- ✅ Delivery radius: 1-50 km
- ✅ Admin email must not exist

---

## 🛡️ Error Handling

### Duplicate Branch Code
```json
{
  "success": false,
  "message": "Branch code already exists"
}
```

### Duplicate Email
```json
{
  "success": false,
  "message": "Branch with this email already exists"
}
```

### Missing Required Fields
```json
{
  "success": false,
  "message": "Branch code is required"
}
```

---

## 📁 Files Modified

### Backend
- ✅ `backend/src/models/Branch.js` - Added branchCode field
- ✅ `backend/src/controllers/branchController.js` - Added validation
- ✅ `backend/src/utils/seed.js` - Added branch codes to seed data
- ✅ `backend/src/utils/migrateBranchCodes.js` - Migration script (NEW)
- ✅ `backend/package.json` - Added migration command

### Frontend
- ✅ `frontend/src/components/superadmin/BranchFormModal.jsx` - Enhanced form

---

## 🧪 Testing

### Test Branch Creation
1. Login as super admin
2. Go to Branch Management
3. Click "Add New Branch"
4. Fill all fields with test data
5. Use branch code: `BR999`
6. Submit form
7. Verify branch appears in list with code

### Test Duplicate Code
1. Try creating another branch with `BR999`
2. Should show error: "Branch code already exists"

### Test Migration
1. Create branches without codes (if any exist)
2. Run: `npm run migrate:branch-codes`
3. Check database - all branches should have codes

---

## 📊 Sample Data After Seed

| Branch Code | Branch Name | City | Email | Status |
|-------------|-------------|------|-------|--------|
| BR001 | MA Cake - Chennai | Chennai | chennai@macake.com | Active |
| BR002 | MA Cake - Bangalore | Bangalore | bangalore@macake.com | Active |

---

## 🎯 Benefits

1. **Unique Identification** - Each branch has a memorable code
2. **Easy Reference** - Use codes in reports, orders, invoices
3. **Better Organization** - Sort and filter by branch code
4. **Scalability** - Support for unlimited branches
5. **Professional** - Industry-standard branch management

---

## 🚀 Next Steps

1. Run migration if you have existing branches
2. Create new branches with proper codes
3. Use branch codes in reports and analytics
4. Update any external systems to use branch codes

---

## ✅ Verification Checklist

- [ ] Migration script executed successfully
- [ ] All existing branches have codes
- [ ] Can create new branch with code
- [ ] Duplicate code validation works
- [ ] Branch code appears in branch list
- [ ] Branch code is uppercase
- [ ] All address fields are captured
- [ ] Delivery radius is configurable

---

## 📞 Support

If you encounter any issues:
1. Check backend logs for errors
2. Verify MongoDB connection
3. Ensure all required fields are filled
4. Check for duplicate codes/emails
5. Run migration script if needed

**Everything is ready to use!** 🎉
