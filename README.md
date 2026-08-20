# E-Commerce Backend API

, features a production-ready E-Commerce Backend API designed to power robust online marketplace ecosystems through secure RESTful endpoints. Engineered on a modern Node.js and Express architecture alongside MongoDB Atlas, the platform offers a sophisticated dual-panel operational framework that seamlessly separates client storefront interactions from administrative workflows. The backend incorporates JSON Web Token (JWT) authorization for role-based access control, integrated Stripe payment processing, automated Agenda background workers—handling dynamic promotional discounts, order cancellations, and abandoned cart retention—and Nodemailer transactional messaging. From persistent shopping cart management and product reviews to high-level administrative analytics and inventory controls, this comprehensive application delivers scalable, enterprise-grade infrastructure built for seamless web application deployment

## Stack

- **Node.js + Express** — HTTP server
- **MongoDB Atlas + Mongoose** — database
- **JWT** — authentication with `customer` and `admin` roles
- **Stripe** — payments
- **Agenda** — background jobs (promotions, abandoned cart, auto-cancel orders)
- **Nodemailer** — email notifications

## Quick Start

```bash
cp .env.example .env
# Fill in MONGO_URI, JWT_SECRET, STRIPE keys, SMTP credentials

npm install
npm run seed    # creates admin user + sample data
npm run dev     # start with --watch
```

Default admin (from seed): `admin@ecom.com` / `Admin123!`

## API Documentation

Base URL: `http://localhost:5000/api` (or your deployed URL)

### Authentication
All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

---

### Auth Endpoints

#### 1. Register Customer
**POST** `/api/auth/register`

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response (201):**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "customer",
    "addresses": [],
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

#### 2. Login
**POST** `/api/auth/login`

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "customer",
    "addresses": []
  }
}
```

#### 3. Get Current User
**GET** `/api/auth/me`
- **Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "success": true,
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "customer",
    "addresses": []
  }
}
```

#### 4. Update Profile
**PATCH** `/api/auth/profile`
- **Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "name": "John Smith",
  "email": "johnsmith@example.com"
}
```

**Response (200):**
```json
{
  "success": true,
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "John Smith",
    "email": "johnsmith@example.com",
    "role": "customer"
  }
}
```

---

### Catalog Endpoints (Public)

#### 5. List Products
**GET** `/api/products?page=1&limit=10&categoryId=<category_id>&search=<keyword>`

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `categoryId` (optional): Filter by category
- `search` (optional): Search in name and description

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439012",
      "name": "Wireless Headphones",
      "description": "High-quality wireless headphones",
      "actualPrice": 99.99,
      "stock": 50,
      "images": ["https://example.com/image1.jpg"],
      "categoryId": {
        "_id": "507f1f77bcf86cd799439013",
        "name": "Electronics"
      },
      "isActive": true,
      "pricing": {
        "finalPrice": 89.99,
        "discount": 10,
        "hasDiscount": true,
        "promotionName": "Summer Sale"
      },
      "createdAt": "2024-01-15T10:30:00.000Z"
    }
  ],
  "totalItems": 25,
  "totalPages": 3,
  "currentPage": 1
}
```

#### 6. Get Product Details
**GET** `/api/products/:id`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439012",
    "name": "Wireless Headphones",
    "description": "High-quality wireless headphones",
    "actualPrice": 99.99,
    "stock": 50,
    "images": ["https://example.com/image1.jpg"],
    "categoryId": {
      "_id": "507f1f77bcf86cd799439013",
      "name": "Electronics"
    },
    "isActive": true,
    "pricing": {
      "finalPrice": 89.99,
      "discount": 10,
      "hasDiscount": true,
      "promotionName": "Summer Sale"
    }
  }
}
```

#### 7. List Categories
**GET** `/api/categories?page=1&limit=10`

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439013",
      "name": "Electronics",
      "description": "Electronic devices and accessories",
      "createdAt": "2024-01-15T10:30:00.000Z"
    }
  ],
  "totalItems": 5,
  "totalPages": 1,
  "currentPage": 1
}
```

#### 8. Get Product Reviews
**GET** `/api/products/:productId/reviews?page=1&limit=10`

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439014",
      "userId": {
        "_id": "507f1f77bcf86cd799439011",
        "name": "John Doe"
      },
      "productId": "507f1f77bcf86cd799439012",
      "rating": 5,
      "comment": "Great product!",
      "createdAt": "2024-01-15T10:30:00.000Z"
    }
  ],
  "totalItems": 10,
  "totalPages": 1,
  "currentPage": 1
}
```

#### 9. Create Review
**POST** `/api/products/:productId/reviews`
- **Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "rating": 5,
  "comment": "Excellent product, highly recommended!"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439015",
    "userId": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Doe"
    },
    "productId": "507f1f77bcf86cd799439012",
    "rating": 5,
    "comment": "Excellent product, highly recommended!",
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
}
```

---

### Cart Endpoints (Auth Required)

#### 10. Get Cart
**GET** `/api/cart`
- **Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439016",
    "userId": "507f1f77bcf86cd799439011",
    "items": [
      {
        "productId": {
          "_id": "507f1f77bcf86cd799439012",
          "name": "Wireless Headphones",
          "actualPrice": 99.99
        },
        "quantity": 2,
        "priceAtAdd": 99.99,
        "discountApplied": 10,
        "priceChanged": false
      }
    ],
    "totalAmount": 179.98,
    "lastReminderSent": null
  }
}
```

#### 11. Add Item to Cart
**POST** `/api/cart/items`
- **Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "productId": "507f1f77bcf86cd799439012",
  "quantity": 2
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Item added to cart"
}
```

#### 12. Update Cart Item Quantity
**PATCH** `/api/cart/items/:productId`
- **Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "quantity": 3
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Cart item updated"
}
```

#### 13. Remove Item from Cart
**DELETE** `/api/cart/items/:productId`
- **Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "success": true,
  "message": "Item removed from cart"
}
```

---

### Wishlist Endpoints (Auth Required)

#### 14. Get Wishlist
**GET** `/api/wishlist`
- **Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439012",
      "name": "Wireless Headphones",
      "actualPrice": 99.99,
      "stock": 50,
      "categoryId": {
        "_id": "507f1f77bcf86cd799439013",
        "name": "Electronics"
      }
    }
  ]
}
```

#### 15. Add to Wishlist
**POST** `/api/wishlist/:productId`
- **Headers:** `Authorization: Bearer <token>`

**Response (201):**
```json
{
  "success": true,
  "message": "Product added to wishlist"
}
```

#### 16. Remove from Wishlist
**DELETE** `/api/wishlist/:productId`
- **Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "success": true,
  "message": "Product removed from wishlist"
}
```

---

### Address Endpoints (Auth Required)

#### 17. Get Addresses
**GET** `/api/users/addresses`
- **Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439017",
      "label": "Home",
      "street": "123 Main Street",
      "city": "New York",
      "state": "NY",
      "zip": "10001",
      "country": "USA",
      "isDefault": true
    }
  ]
}
```

#### 18. Add Address
**POST** `/api/users/addresses`
- **Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "label": "Office",
  "street": "456 Business Ave",
  "city": "New York",
  "state": "NY",
  "zip": "10002",
  "country": "USA",
  "isDefault": false
}
```

**Response (201):**
```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439017",
      "label": "Home",
      "street": "123 Main Street",
      "city": "New York",
      "state": "NY",
      "zip": "10001",
      "country": "USA",
      "isDefault": true
    },
    {
      "_id": "507f1f77bcf86cd799439018",
      "label": "Office",
      "street": "456 Business Ave",
      "city": "New York",
      "state": "NY",
      "zip": "10002",
      "country": "USA",
      "isDefault": false
    }
  ]
}
```

#### 19. Update Address
**PATCH** `/api/users/addresses/:addressId`
- **Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "label": "Work",
  "street": "789 Corporate Blvd"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439018",
      "label": "Work",
      "street": "789 Corporate Blvd",
      "city": "New York",
      "state": "NY",
      "zip": "10002",
      "country": "USA",
      "isDefault": false
    }
  ]
}
```

#### 20. Delete Address
**DELETE** `/api/users/addresses/:addressId`
- **Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "success": true,
  "data": []
}
```

---

### Order Endpoints (Auth Required)

#### 21. Checkout
**POST** `/api/orders/checkout`
- **Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "shippingAddress": {
    "label": "Home",
    "street": "123 Main Street",
    "city": "New York",
    "state": "NY",
    "zip": "10001",
    "country": "USA"
  }
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "orderId": "507f1f77bcf86cd799439019",
    "clientSecret": "pi_3abc123xyz_secret_xyz123",
    "amount": 179.98
  }
}
```

#### 22. Get My Orders
**GET** `/api/orders?page=1&limit=10`
- **Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439019",
      "userId": "507f1f77bcf86cd799439011",
      "items": [
        {
          "productId": "507f1f77bcf86cd799439012",
          "quantity": 2,
          "priceAtPurchase": 99.99,
          "discountApplied": 10
        }
      ],
      "totalAmount": 179.98,
      "status": "paid",
      "paymentId": "507f1f77bcf86cd799439020",
      "shippingAddress": {
        "label": "Home",
        "street": "123 Main Street",
        "city": "New York",
        "state": "NY",
        "zip": "10001",
        "country": "USA"
      },
      "createdAt": "2024-01-15T10:30:00.000Z"
    }
  ],
  "totalItems": 5,
  "totalPages": 1,
  "currentPage": 1
}
```

#### 23. Get Order Details
**GET** `/api/orders/:id`
- **Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439019",
    "userId": "507f1f77bcf86cd799439011",
    "items": [
      {
        "productId": "507f1f77bcf86cd799439012",
        "quantity": 2,
        "priceAtPurchase": 99.99,
        "discountApplied": 10
      }
    ],
    "totalAmount": 179.98,
    "status": "paid",
    "paymentId": "507f1f77bcf86cd799439020",
    "shippingAddress": {
      "label": "Home",
      "street": "123 Main Street",
      "city": "New York",
      "state": "NY",
      "zip": "10001",
      "country": "USA"
    },
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
}
```

---

### Admin Endpoints (Admin Role Required)

#### 24. List Categories (Admin)
**GET** `/api/admin/categories?page=1&limit=10`
- **Headers:** `Authorization: Bearer <admin_token>`

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439013",
      "name": "Electronics",
      "description": "Electronic devices and accessories",
      "createdAt": "2024-01-15T10:30:00.000Z"
    }
  ],
  "totalItems": 5,
  "totalPages": 1,
  "currentPage": 1
}
```

#### 25. Create Category (Admin)
**POST** `/api/admin/categories`
- **Headers:** `Authorization: Bearer <admin_token>`

**Request Body:**
```json
{
  "name": "Clothing",
  "description": "Apparel and fashion items"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439021",
    "name": "Clothing",
    "description": "Apparel and fashion items",
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

#### 26. Update Category (Admin)
**PATCH** `/api/admin/categories/:id`
- **Headers:** `Authorization: Bearer <admin_token>`

**Request Body:**
```json
{
  "name": "Fashion & Clothing",
  "description": "Updated description"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439021",
    "name": "Fashion & Clothing",
    "description": "Updated description",
    "updatedAt": "2024-01-15T11:00:00.000Z"
  }
}
```

#### 27. Delete Category (Admin)
**DELETE** `/api/admin/categories/:id`
- **Headers:** `Authorization: Bearer <admin_token>`

**Response (200):**
```json
{
  "success": true,
  "message": "Category deleted"
}
```

#### 28. List Products (Admin)
**GET** `/api/admin/products?page=1&limit=10&categoryId=<id>&isActive=true`
- **Headers:** `Authorization: Bearer <admin_token>`

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439012",
      "name": "Wireless Headphones",
      "description": "High-quality wireless headphones",
      "actualPrice": 99.99,
      "stock": 50,
      "images": ["https://example.com/image1.jpg"],
      "categoryId": {
        "_id": "507f1f77bcf86cd799439013",
        "name": "Electronics"
      },
      "isActive": true
    }
  ],
  "totalItems": 25,
  "totalPages": 3,
  "currentPage": 1
}
```

#### 29. Create Product (Admin)
**POST** `/api/admin/products`
- **Headers:** `Authorization: Bearer <admin_token>`

**Request Body:**
```json
{
  "name": "Bluetooth Speaker",
  "description": "Portable bluetooth speaker",
  "actualPrice": 49.99,
  "stock": 100,
  "images": ["https://example.com/speaker.jpg"],
  "categoryId": "507f1f77bcf86cd799439013"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439022",
    "name": "Bluetooth Speaker",
    "description": "Portable bluetooth speaker",
    "actualPrice": 49.99,
    "stock": 100,
    "images": ["https://example.com/speaker.jpg"],
    "categoryId": "507f1f77bcf86cd799439013",
    "isActive": true,
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
}
```

#### 30. Update Product (Admin)
**PATCH** `/api/admin/products/:id`
- **Headers:** `Authorization: Bearer <admin_token>`

**Request Body:**
```json
{
  "name": "Premium Bluetooth Speaker",
  "actualPrice": 59.99,
  "stock": 75
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439022",
    "name": "Premium Bluetooth Speaker",
    "actualPrice": 59.99,
    "stock": 75,
    "updatedAt": "2024-01-15T11:00:00.000Z"
  }
}
```

#### 31. Update Product Stock (Admin)
**PATCH** `/api/admin/products/:id/stock`
- **Headers:** `Authorization: Bearer <admin_token>`

**Request Body:**
```json
{
  "stock": 200
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439022",
    "stock": 200
  }
}
```

#### 32. Delete Product (Admin)
**DELETE** `/api/admin/products/:id`
- **Headers:** `Authorization: Bearer <admin_token>`

**Response (200):**
```json
{
  "success": true,
  "message": "Product deleted"
}
```

#### 33. List Promotions (Admin)
**GET** `/api/admin/promotions?page=1&limit=10`
- **Headers:** `Authorization: Bearer <admin_token>`

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439023",
      "name": "Summer Sale",
      "discountPercent": 20,
      "startDate": "2024-06-01T00:00:00.000Z",
      "endDate": "2024-08-31T23:59:59.000Z",
      "appliesTo": "all",
      "productIds": [],
      "categoryIds": [],
      "isActive": true
    }
  ],
  "totalItems": 3,
  "totalPages": 1,
  "currentPage": 1
}
```

#### 34. Create Promotion (Admin)
**POST** `/api/admin/promotions`
- **Headers:** `Authorization: Bearer <admin_token>`

**Request Body:**
```json
{
  "name": "Black Friday",
  "discountPercent": 30,
  "startDate": "2024-11-29T00:00:00.000Z",
  "endDate": "2024-12-02T23:59:59.000Z",
  "appliesTo": "category",
  "categoryIds": ["507f1f77bcf86cd799439013"]
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439024",
    "name": "Black Friday",
    "discountPercent": 30,
    "startDate": "2024-11-29T00:00:00.000Z",
    "endDate": "2024-12-02T23:59:59.000Z",
    "appliesTo": "category",
    "categoryIds": ["507f1f77bcf86cd799439013"],
    "isActive": false
  }
}
```

#### 35. Update Promotion (Admin)
**PATCH** `/api/admin/promotions/:id`
- **Headers:** `Authorization: Bearer <admin_token>`

**Request Body:**
```json
{
  "discountPercent": 35,
  "endDate": "2024-12-03T23:59:59.000Z"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439024",
    "discountPercent": 35,
    "endDate": "2024-12-03T23:59:59.000Z",
    "updatedAt": "2024-01-15T11:00:00.000Z"
  }
}
```

#### 36. Delete Promotion (Admin)
**DELETE** `/api/admin/promotions/:id`
- **Headers:** `Authorization: Bearer <admin_token>`

**Response (200):**
```json
{
  "success": true,
  "message": "Promotion deleted"
}
```

#### 37. List All Orders (Admin)
**GET** `/api/admin/orders?page=1&limit=10`
- **Headers:** `Authorization: Bearer <admin_token>`

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439019",
      "userId": "507f1f77bcf86cd799439011",
      "items": [
        {
          "productId": "507f1f77bcf86cd799439012",
          "quantity": 2,
          "priceAtPurchase": 99.99,
          "discountApplied": 10
        }
      ],
      "totalAmount": 179.98,
      "status": "paid",
      "shippingAddress": {
        "label": "Home",
        "street": "123 Main Street",
        "city": "New York",
        "state": "NY",
        "zip": "10001",
        "country": "USA"
      },
      "createdAt": "2024-01-15T10:30:00.000Z"
    }
  ],
  "totalItems": 50,
  "totalPages": 5,
  "currentPage": 1
}
```

#### 38. Update Order Status (Admin)
**PATCH** `/api/admin/orders/:id/status`
- **Headers:** `Authorization: Bearer <admin_token>`

**Request Body:**
```json
{
  "status": "shipped"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439019",
    "status": "shipped",
    "updatedAt": "2024-01-15T11:00:00.000Z"
  }
}
```

#### 39. List Users (Admin)
**GET** `/api/admin/users?page=1&limit=10`
- **Headers:** `Authorization: Bearer <admin_token>`

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "customer",
      "addresses": []
    }
  ],
  "totalItems": 15,
  "totalPages": 2,
  "currentPage": 1
}
```

#### 40. Get User Details (Admin)
**GET** `/api/admin/users/:id`
- **Headers:** `Authorization: Bearer <admin_token>`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "customer",
    "addresses": [
      {
        "_id": "507f1f77bcf86cd799439017",
        "label": "Home",
        "street": "123 Main Street",
        "city": "New York",
        "state": "NY",
        "zip": "10001",
        "country": "USA",
        "isDefault": true
      }
    ],
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
}
```

#### 41. Update User Role (Admin)
**PATCH** `/api/admin/users/:id/role`
- **Headers:** `Authorization: Bearer <admin_token>`

**Request Body:**
```json
{
  "role": "admin"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "admin"
  }
}
```

#### 42. Get Revenue Analytics (Admin)
**GET** `/api/admin/analytics/revenue?period=monthly`
- **Headers:** `Authorization: Bearer <admin_token>`

**Query Parameters:**
- `period`: `daily`, `weekly`, `monthly`, `yearly` (default: monthly)

**Response (200):**
```json
{
  "success": true,
  "data": {
    "period": "monthly",
    "totalRevenue": 15000.50,
    "orders": [
      {
        "date": "2024-01-01",
        "revenue": 500.00,
        "orders": 5
      }
    ]
  }
}
```

#### 43. Get Top Selling Products (Admin)
**GET** `/api/admin/analytics/products/top-selling?limit=10`
- **Headers:** `Authorization: Bearer <admin_token>`

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439012",
      "name": "Wireless Headphones",
      "totalSold": 150,
      "totalRevenue": 14998.50
    }
  ]
}
```

#### 44. Get Orders by Status (Admin)
**GET** `/api/admin/analytics/orders/by-status`
- **Headers:** `Authorization: Bearer <admin_token>`

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "status": "pending",
      "count": 5
    },
    {
      "status": "paid",
      "count": 25
    },
    {
      "status": "shipped",
      "count": 15
    },
    {
      "status": "delivered",
      "count": 50
    },
    {
      "status": "cancelled",
      "count": 3
    }
  ]
}
```

#### 45. Get Top Selling Categories (Admin)
**GET** `/api/admin/analytics/categories/top-selling?limit=10`
- **Headers:** `Authorization: Bearer <admin_token>`

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439013",
      "name": "Electronics",
      "totalSold": 500,
      "totalRevenue": 45000.00
    }
  ]
}
```

#### 46. Get Dashboard Summary (Admin)
**GET** `/api/admin/analytics/dashboard`
- **Headers:** `Authorization: Bearer <admin_token>`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "totalRevenue": 50000.00,
    "totalOrders": 200,
    "totalUsers": 150,
    "totalProducts": 50,
    "pendingOrders": 10,
    "recentOrders": [
      {
        "_id": "507f1f77bcf86cd799439019",
        "totalAmount": 179.98,
        "status": "paid",
        "createdAt": "2024-01-15T10:30:00.000Z"
      }
    ]
  }
}
```

---

### Payment Webhook

#### 47. Stripe Webhook
**POST** `/api/payments/webhook`
- **Content-Type:** `application/json`
- **Headers:** `Stripe-Signature` (from Stripe)

This endpoint handles Stripe webhook events for payment success/failure. Configure in your Stripe dashboard.

## Testing with Postman

### Quick Start Guide

1. **Import the API** - Create a new collection in Postman and add the endpoints below
2. **Set Base URL** - Use `http://localhost:5000/api` (or your deployed URL)
3. **Authentication** - For protected endpoints, add `Authorization: Bearer <token>` header

### Recommended Testing Flow

#### Step 1: Test Public Endpoints (No Auth)
- `GET /api/products` - List all products
- `GET /api/categories` - List all categories
- `GET /api/products/:id` - Get specific product details

#### Step 2: Register/Login
- `POST /api/auth/register` - Create a new customer account
- Copy the `token` from the response
- `POST /api/auth/login` - Login with credentials (or use seed admin: `admin@ecom.com` / `Admin123!`)

#### Step 3: Test Customer Endpoints (With Token)
Add the token as `Authorization: Bearer <your_token>` header:
- `GET /api/auth/me` - Get current user
- `POST /api/cart/items` - Add product to cart (use a valid productId from step 1)
- `GET /api/cart` - View cart
- `POST /api/users/addresses` - Add shipping address
- `POST /api/orders/checkout` - Create order (requires cart items and address)

#### Step 4: Test Admin Endpoints (With Admin Token)
Login as admin (`admin@ecom.com` / `Admin123!`) and use the admin token:
- `GET /api/admin/categories` - List categories
- `POST /api/admin/categories` - Create new category
- `POST /api/admin/products` - Create new product
- `GET /api/admin/analytics/dashboard` - View dashboard stats

### Postman Collection Structure

Create folders in your Postman collection:

**📁 Auth**
- Register Customer
- Login
- Get Current User
- Update Profile

**📁 Catalog (Public)**
- List Products
- Get Product Details
- List Categories
- Get Product Reviews
- Create Review

**📁 Cart**
- Get Cart
- Add Item to Cart
- Update Cart Item
- Remove Item from Cart

**📁 Wishlist**
- Get Wishlist
- Add to Wishlist
- Remove from Wishlist

**📁 Addresses**
- Get Addresses
- Add Address
- Update Address
- Delete Address

**📁 Orders**
- Checkout
- Get My Orders
- Get Order Details

**📁 Admin - Categories**
- List Categories
- Create Category
- Update Category
- Delete Category

**📁 Admin - Products**
- List Products
- Create Product
- Update Product
- Update Stock
- Delete Product

**📁 Admin - Promotions**
- List Promotions
- Create Promotion
- Update Promotion
- Delete Promotion

**📁 Admin - Orders**
- List All Orders
- Update Order Status

**📁 Admin - Users**
- List Users
- Get User Details
- Update User Role

**📁 Admin - Analytics**
- Get Revenue
- Get Top Products
- Get Orders by Status
- Get Top Categories
- Get Dashboard

### Environment Variables

Set these in Postman for easier testing:
- `base_url` - `http://localhost:5000/api`
- `customer_token` - JWT token from customer login
- `admin_token` - JWT token from admin login
- `product_id` - ID of a product to test with
- `category_id` - ID of a category to test with

### Sample Test Data

Use this data for testing:

**Register Customer:**
```json
{
  "name": "Test User",
  "email": "test@example.com",
  "password": "Test123!"
}
```

**Add to Cart:**
```json
{
  "productId": "<use_product_id_from_products_list>",
  "quantity": 2
}
```

**Add Address:**
```json
{
  "label": "Home",
  "street": "123 Test Street",
  "city": "Test City",
  "state": "TS",
  "zip": "12345",
  "country": "USA",
  "isDefault": true
}
```

**Create Category (Admin):**
```json
{
  "name": "Test Category",
  "description": "A test category for API testing"
}
```

**Create Product (Admin):**
```json
{
  "name": "Test Product",
  "description": "A test product for API testing",
  "actualPrice": 29.99,
  "stock": 50,
  "images": ["https://example.com/test.jpg"],
  "categoryId": "<use_category_id_from_categories_list>"
}
```

**Create Promotion (Admin):**
```json
{
  "name": "Test Sale",
  "discountPercent": 15,
  "startDate": "2024-01-01T00:00:00.000Z",
  "endDate": "2024-12-31T23:59:59.000Z",
  "appliesTo": "all"
}
```

### Health Check

Test if server is running:
- `GET http://localhost:5000/health`

Expected response:
```json
{
  "success": true,
  "message": "Ecom API is running"
}
```

## Price Snapshots

- **Cart**: `priceAtAdd` and `discountApplied` are frozen when items are added. GET `/cart` flags items where current price differs.
- **Orders**: `priceAtPurchase` and `discountApplied` are snapshotted at checkout and never change.

## Stripe Setup

1. Create a Stripe account and get test keys.
2. Set `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` in `.env`.
3. Add webhook endpoint: `https://your-app.onrender.com/api/payments/webhook`
4. Listen for: `payment_intent.succeeded`, `payment_intent.payment_failed`

## MongoDB Atlas Setup

1. Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas).
2. Create a database user and copy the connection string.
3. Network Access: allow `0.0.0.0/0` for Render deployment.
4. Set `MONGO_URI` in `.env`.

## Deploy to Render

1. Push repo to GitHub.
2. Create a new Web Service on Render (or use `render.yaml` blueprint).
3. Set all environment variables from `.env.example`.
4. Build: `npm install` | Start: `node src/server.js`

## Background Jobs (Agenda)

| Job | Schedule | Action |
|-----|----------|--------|
| `activatePromotion` | At promotion startDate | Activate sale, email customers |
| `deactivatePromotion` | At promotion endDate | Deactivate sale |
| `abandonedCartReminder` | Every 6 hours | Email users with stale carts |
| `cancelUnpaidOrders` | Every hour | Cancel pending orders after 24h, restore stock |

## Project Structure

```
src/
├── config/       db, stripe, agenda, email
├── models/       User, Product, Category, Cart, Order, Payment, Review, Promotion, Wishlist
├── middleware/   auth, roles, validation, errors
├── services/     business logic
├── controllers/  HTTP handlers
├── routes/       user + admin routes
├── jobs/         Agenda job definitions
├── utils/        pagination, JWT, helpers
├── scripts/      seed.js
├── app.js
└── server.js
```
