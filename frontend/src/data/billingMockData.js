// Mock data for Billing Module
export const BILL_STATUS = {
  DRAFT: 'draft',
  CONFIRMED: 'confirmed',
  PAID: 'paid',
  CANCELLED: 'cancelled'
};

export const PAYMENT_METHODS = {
  CASH: 'cash',
  ONLINE: 'online'
};

export const dashboardStats = {
  totalBillsToday: 156,
  totalSalesAmount: 45680,
  paidBills: 142,
  pendingBills: 14
};

export const products = [
  {
    id: 'CAKE-001',
    name: 'Black Forest Cake',
    category: 'Cakes',
    price: 650,
    stock: 10,
    sku: 'BFC-001',
    taxPercent: 5,
    status: 'active',
    image: '/api/placeholder/150/150'
  },
  {
    id: 'CAKE-002',
    name: 'Chocolate Truffle',
    category: 'Cakes',
    price: 750,
    stock: 8,
    sku: 'CT-002',
    taxPercent: 5,
    status: 'active',
    image: '/api/placeholder/150/150'
  },
  {
    id: 'CAKE-003',
    name: 'Red Velvet Cake',
    category: 'Cakes',
    price: 800,
    stock: 5,
    sku: 'RVC-003',
    taxPercent: 5,
    status: 'active',
    image: '/api/placeholder/150/150'
  },
  {
    id: 'PASTRY-001',
    name: 'Vanilla Pastry',
    category: 'Pastries',
    price: 120,
    stock: 15,
    sku: 'VP-001',
    taxPercent: 5,
    status: 'active',
    image: '/api/placeholder/150/150'
  }
];

export const generateBillNumber = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `BILL-${year}${month}${day}-${random}`;
};

export const generateTransactionId = () => {
  return 'TXN' + Date.now() + Math.floor(Math.random() * 1000);
};

export const companyInfo = {
  name: 'MA Cake Platform',
  branch: 'Chennai Main',
  address: '123 Baker Street, Chennai - 600001',
  gst: '33AAAAA0000A1Z5',
  phone: '+91 98765 43210'
};