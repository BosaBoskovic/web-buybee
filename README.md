# BuyBee

A full-stack marketplace application where users can buy and sell products through fixed-price listings or auctions. The platform supports user roles, purchase workflows, reporting, and email notifications.

---

## Tech Stack

### Backend

| Layer | Technology |
|-------|-----------|
| Runtime | Node.js |
| Framework | Express 5 |
| File uploads | Multer |
| Email | Nodemailer (Gmail) |
| Data storage | JSON files (no database) |

### Frontend

| Layer | Technology |
|-------|-----------|
| Framework | React 19, Vite 7 |
| Routing | React Router DOM 6 |
| HTTP | Axios |
| Maps | OpenLayers (ol) |
| Icons | react-icons |

---

## Features

### User roles

There are three roles: Buyer (Kupac), Seller (Prodavac), and Admin. Role is set at registration and determines what actions a user can perform throughout the platform.

### Authentication

Registration and login are handled client-side, with the logged-in user stored in `localStorage`. The backend reads the user identity from a `user-id` request header that the frontend attaches to each call. Blocked accounts cannot log in.

### Products

Sellers can create listings with a name, description, category, price, images, and an optional map-picked location. Two sale types are supported:

- **Fixed price** — a buyer purchases immediately; the seller then approves or rejects the transaction.
- **Auction** — buyers place bids; the seller manually closes the auction, which awards the item to the highest bidder.

Sellers can edit a product as long as it has no bids, and can soft-delete their own listings at any time.

### Purchase workflow

The status of a product moves through the following states:

`InProgress` → `Obrada` (processing) → `Sold` or `Declined`

A buyer can cancel while the product is in `Obrada`, which returns it to `InProgress`. Each cancellation is recorded. The seller approves or rejects from their sales page.

### Ratings and reviews

After a sale is completed, both sides can leave a rating. Sellers rate buyers and buyers rate sellers, each tied to a specific product so duplicate ratings for the same transaction are prevented. Average grades are recalculated and stored on each user record.

### Reports

Buyers can report sellers and sellers can report buyers, each tied to a specific product. Admins review pending reports and either accept them (which blocks the reported user and soft-deletes their products) or decline them with a written reason. Email notifications are sent to both parties in either case.

### Suspicious users

A background check flags buyers who cancel more than five purchases within a rolling 30-day window. Admins see these users on a dedicated page and can block them, which also cancels all their pending purchases.

### Email notifications

Nodemailer sends transactional emails for the following events: purchase confirmed, purchase approved, purchase rejected, auction won, auction ended (seller and losing bidders), user blocked or unblocked, report accepted or declined, and suspicious user blocked.

### Admin panel

Admins have access to user management (block/unblock any non-admin account), a reports queue, a reviews overview, and the suspicious users list.

### Map

When adding a product, sellers can pick a location on an OpenLayers map. The coordinates, street, city, and postal code are stored with the listing. Buyers can filter the product list by city or street.

---

## Project Structure

```
buybee/
├── Backend/
│   ├── data/               # JSON flat-file storage
│   │   ├── users.json
│   │   ├── products.json
│   │   ├── categories.json
│   │   ├── reports.json
│   │   └── cancellations.json
│   ├── uploads/            # Uploaded product images
│   └── src/
│       ├── app.js
│       ├── controllers/    # Business logic
│       ├── routes/         # Express routers
│       ├── middlewares/    # Auth middleware
│       └── utils/          # fileHelper, idHelper, emailHelper
│
└── Frontend/
    └── buybee-app/
        └── src/
            ├── App.jsx
            ├── hooks/
            └── pages/
                ├── headerPages/   # Header, purchases, sales, admin pages
                ├── productsPage/  # Product listing, details, form, map picker
                └── userPage/      # Login/register, profile, update profile
```

---

## API Overview

### Users — `/users`

| Method | Path | Auth | Description |
|--------|------|:----:|-------------|
| POST | `/register` | | Register a new user |
| POST | `/login` | | Login |
| PUT | `/:id` | User | Update own profile |
| GET | `/:id` | User | View another user's public profile |
| GET | `/reviews/:userId` | | Get all reviews given by a buyer |
| POST | `/:buyerId/rate` | User | Seller rates a buyer after sale |
| GET | `/` | Admin | List all users |
| PUT | `/:id/block` | Admin | Block or unblock a user |

### Products — `/products`

| Method | Path | Auth | Description |
|--------|------|:----:|-------------|
| GET | `/` | | List all active products |
| GET | `/search` | | Filter by name, price, type, category, location |
| GET | `/:id` | | Get single product |
| POST | `/` | Seller | Add a product |
| PUT | `/:id` | Seller | Edit own product (no bids) |
| DELETE | `/:id` | Seller | Soft-delete own product |
| POST | `/:id/buy` | | Buy at fixed price or place auction bid |
| POST | `/:id/end-auction` | Seller | Close auction and pick winner |
| POST | `/:id/approve` | Seller | Approve purchase |
| POST | `/:id/reject` | Seller | Reject purchase |
| POST | `/:id/cancel` | Buyer | Cancel own purchase |
| GET | `/purchases/:userId` | | Buyer's completed purchases |
| GET | `/sales/:sellerId` | | Seller's completed sales |

### Categories — `/categories`

| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | List all categories |

### Reports — `/reports`

| Method | Path | Auth | Description |
|--------|------|:----:|-------------|
| POST | `/` | User | Submit a report |
| GET | `/` | Admin | List all reports |
| POST | `/:id/accept` | Admin | Accept report and block user |
| POST | `/:id/decline` | Admin | Decline report with reason |

### Suspicious users — `/suspicious-users`

| Method | Path | Auth | Description |
|--------|------|:----:|-------------|
| GET | `/` | Admin | List suspicious buyers |
| POST | `/:userId/block` | Admin | Block a suspicious buyer |

### File upload — `/api/upload`

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/upload` | Upload one or more product images |

---

## Configuration

The Gmail credentials used for email sending are in `Backend/src/utils/emailHelper.js`. Before committing or sharing the project, move them to an environment variable:

```js
// emailHelper.js
auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
}
```

Then create a `.env` file in the `Backend/` directory:

```
EMAIL_USER=buybee.info@gmail.com
EMAIL_PASS=your_app_password
```

Add `.env` to `.gitignore` so credentials are not pushed to version control.

---

## Running Locally

**Backend:**

```bash
cd Backend
npm install
node src/app.js
```

The server starts at `http://localhost:5000`.

**Frontend:**

```bash
cd Frontend/buybee-app
npm install
npm run dev
```

The app is available at `http://localhost:5173`.

---

## Notes

- All data is stored in JSON files under `Backend/data/`. There is no database. This works fine for development but is not suitable for concurrent production use.
- Passwords are stored in plain text in `users.json`. Adding bcrypt hashing before any real deployment is strongly recommended.
- Authentication is based on a `user-id` header, not a signed token. Anyone can impersonate another user by changing the header value. Replacing this with JWT is recommended before deploying.
- The Gmail app password in `emailHelper.js` should be treated as a secret and not committed to version control.
