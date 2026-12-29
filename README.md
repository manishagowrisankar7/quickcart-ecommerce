# QuickCart — Full-stack E-Commerce Web Application

A responsive online store built with **HTML, CSS, JavaScript, Node.js, Express and MongoDB**.

## Features
- Product catalogue, search and category filters
- Shopping bag with quantity tracking
- User registration and login with hashed passwords
- JWT authentication and Admin/User role-based access
- Admin product creation, editing and deletion APIs
- Checkout with delivery details
- Order history for customers and order status management for admins
- Stock validation and stock deduction during checkout
- Responsive storefront UI

## Requirements
- Node.js 18+
- MongoDB Community Server running locally, or a MongoDB Atlas connection string

## Run locally
1. Extract the ZIP and open the `quickcart-ecommerce` folder in VS Code.
2. Open the VS Code terminal in that folder.
3. Install packages:
   ```bash
   npm install
   ```
4. Create your environment file:
   - Windows PowerShell: `Copy-Item .env.example .env`
   - Command Prompt: `copy .env.example .env`
5. Open `.env`. If MongoDB is installed locally, keep the default URI. For Atlas, replace `MONGODB_URI` with your connection string.
6. Change `JWT_SECRET` and the admin password in `.env`.
7. Start the app:
   ```bash
   npm run dev
   ```
   Or use `npm start`.
8. Open **http://localhost:5000**.

## Add sample products
After the server has connected to MongoDB, open a second terminal and run:
```bash
npm run seed
```
Refresh the storefront to see the sample catalogue.

## Admin login
The first server start creates an admin account using the `.env` values:
- Email: `admin@quickcart.com`
- Password: `Admin@12345`

Change these values in `.env` before using the app beyond a local demo. The admin can add products from the Admin desk and update order statuses. The API also supports product update and delete routes.

## API overview

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Create a user |
| POST | `/api/auth/login` | Public | Login |
| GET | `/api/auth/me` | Logged in | Current user |
| GET | `/api/products` | Public | List/search products |
| GET | `/api/products/categories` | Public | Product categories |
| POST | `/api/products` | Admin | Add product |
| PUT | `/api/products/:id` | Admin | Edit product |
| DELETE | `/api/products/:id` | Admin | Delete product |
| POST | `/api/orders` | User | Checkout/place order |
| GET | `/api/orders/mine` | User | View own orders |
| GET | `/api/orders` | Admin | View all orders |
| PATCH | `/api/orders/:id/status` | Admin | Update order status |

Protected endpoints require:
`Authorization: Bearer YOUR_JWT_TOKEN`

## Project structure
```text
quickcart-ecommerce/
├── public/
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── src/
│   ├── middleware/auth.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Product.js
│   │   └── Order.js
│   └── routes/
│       ├── auth.js
│       ├── products.js
│       └── orders.js
├── .env.example
├── .gitignore
├── package.json
├── server.js
└── README.md
```

## Notes
- This is a learning/demo project, not a production payment system. It does not collect card details or process real payments.
- MongoDB transactions require a replica set. MongoDB Atlas supports this; for local development, configure MongoDB as a single-node replica set before testing checkout transactions. Alternatively, remove the transaction wrapper for a simple standalone local MongoDB demo.
- Use HTTPS, stronger secret management, rate limiting, validation, logging and a real payment provider before production deployment.
