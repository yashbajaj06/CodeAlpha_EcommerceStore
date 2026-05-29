# CodeAlpha_EcommerceStore

A full-stack e-commerce web application built as part of the **CodeAlpha Full Stack Development Internship**.

## Features
- Product listings with search & category filter
- Product detail page
- Shopping cart (localStorage)
- User registration & login (JWT authentication)
- Order placement & order history
- Responsive design

## Tech Stack
| Layer     | Technology                  |
|-----------|-----------------------------|
| Frontend  | HTML5, CSS3, JavaScript     |
| Backend   | Node.js + Express.js        |
| Database  | SQLite (better-sqlite3)     |
| Auth      | JWT (jsonwebtoken + bcrypt) |

## Project Structure
```
CodeAlpha_EcommerceStore/
├── server/
│   ├── server.js
│   ├── db.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── products.js
│   │   └── orders.js
│   └── middleware/
│       └── auth.js
├── public/
│   ├── index.html
│   ├── product.html
│   ├── cart.html
│   ├── login.html
│   ├── css/style.css
│   └── js/
│       ├── main.js
│       ├── product.js
│       ├── cart.js
│       └── auth.js
├── .env
└── package.json
```

## Run Locally
```bash
npm install
npm start
```
Visit: http://localhost:3000

## API Endpoints
| Method | Route                  | Description            |
|--------|------------------------|------------------------|
| POST   | /api/auth/register     | Register new user      |
| POST   | /api/auth/login        | Login user             |
| GET    | /api/products          | Get all products       |
| GET    | /api/products/:id      | Get single product     |
| POST   | /api/orders            | Place order (auth)     |
| GET    | /api/orders            | Get order history      |

---
Made with ❤️ during CodeAlpha Internship
