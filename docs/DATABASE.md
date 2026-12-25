# Haven Cafe database guide

[Project setup](../README.md) · [Mongoose models](../backend/models) · [API routes](../backend/routes)

## Choosing a database

One MongoDB database with six domain collections (plus an atomic `counters` collection for sequence generation) covers the current café workflows. A cluster hosts databases. Each database contains collections, and each collection contains documents. A collection name alone cannot tell the application which cluster or database to use.

For example, the local development URI `mongodb://127.0.0.1:27017/haven_cafe_dev` selects the database `haven_cafe_dev`. The backend reads the whole URI from `MONGODB_URI`. Keep the Atlas connection string private.

Before changing an existing deployment, check the database name after the host and before the query string in the URI. Compare it with the database containing the café records in Atlas Data Explorer. If the path is empty, check whether records went into `test`. **Changing the database name does not move existing data.** Use separate development and production databases and restrict each application user to the database it needs.

## Collections and indexes

These names and indexes were verified in an isolated MongoDB database initialized by the application. Every collection also has the standard unique `_id` index. Check Atlas separately for production data and index differences.

| Collection | One document represents | References and embedded data | Additional indexes |
| --- | --- | --- | --- |
| [users](../backend/models/User.js) | A customer, staff member or administrator | Profile, password hash, role and address | Unique email |
| [menuitems](../backend/models/MenuItem.js) | A dish or drink | Category, prices, availability, image, optional creator | Text search on name, description and category |
| [orders](../backend/models/Order.js) | One checkout | User reference, embedded line items with menu references, prices, quantities, totals and status | Unique order number |
| [reservations](../backend/models/Reservation.js) | A booking request | Optional user reference, guest contact details, date, time, party size and status | Unique confirmation number |
| [reviews](../backend/models/Review.js) | One user's review of an item | User and menu item references, rating and comment | Unique pair of menu item and user |
| [contacts](../backend/models/Contact.js) | A message from the contact form | Sender details, message, reply and status | None beyond the primary key |
| [counters](../backend/models/Counter.js) | Atomic sequence counters (`orderNumber`, `reservationConfirmation`) | Counter name (`_id`) and monotonic `seq` integer | Primary key `_id` |

### Relationships

```mermaid
erDiagram
    USERS ||--o{ ORDERS : places
    ORDERS ||--|{ ORDER_ITEMS : embeds
    MENUITEMS ||--o{ ORDER_ITEMS : identifies
    USERS o|--o{ RESERVATIONS : books
    USERS ||--o{ REVIEWS : writes
    MENUITEMS ||--o{ REVIEWS : receives
    USERS o|--o{ MENUITEMS : creates
```

`ORDER_ITEMS` represents the embedded `orders.orderItems` array. It requires no extra collection. Keep the purchased name and unit price on each line so future menu edits leave historical receipts intact. Contacts stand alone because guests can send messages without an account.

## How to check the selected database

In Atlas, compare the database and collection names with the table above. With a read-only connection to the intended database, these commands inspect metadata and counts without displaying customer details.

```javascript
db.getName()
db.getCollectionNames()
db.menuitems.countDocuments({})
db.menuitems.countDocuments({ isAvailable: true })
db.orders.getIndexes()
db.reservations.getIndexes()
db.reviews.getIndexes()
```

Compare the menu count with [GET /api/menu](https://haven-cafe.onrender.com/api/menu). On startup against a live database with an empty catalog, the API seeds the initial catalog idempotently from [menu.json](../backend/data/menu.json) via [importMenu.js](../backend/data/importMenu.js). The [Menu.jsx](../frontend/src/pages/Menu.jsx) page fetches items directly from the API and uses MongoDB ObjectIds throughout the cart and checkout.

## Integration findings and repair order

The following checks used revision [6c214e4](https://github.com/Yerosan-Girma/haven-cafe/commit/6c214e43575e6748ba17487fbf0f67f8766e6e7a), Node.js 24, the backend lockfile and a disposable MongoDB 7.0.14 instance. Email delivery was stubbed. No production writes were used.

### 1. Restore checkout

- [Checkout.jsx](../frontend/src/pages/Checkout.jsx) sends numeric sample IDs. The API expects MongoDB ObjectIds. Load the catalog from the API, use each item's actual ID throughout the cart, and reject malformed IDs with HTTP 400. Recalculate all amounts from stored prices.
- A signed-in request with a real test item still failed. [The order route](../backend/routes/orderRoutes.js) sends the request directly to the controller, which expects a populated user. Authenticate catalog orders before reading the user ID. Define the guest policy explicitly.
- The free-text order path creates records without the required user and menu item references. Model custom requests separately or use a validated order type with conditional fields. Keep guest contact information in structured fields.
- A valid direct order save failed in the [order model](../backend/models/Order.js) with `next is not a function`. Use promise-based save hooks consistently. In the user password hook, return early when the password has not changed.
- Verify a successful checkout returns HTTP 201, persists one order with the correct total, and appears in customer history and the staff queue. Verify that a failed checkout keeps the cart intact.

### 2. Preserve unique booking and order numbers

Both models generate numbers using the current document count plus one. In a fresh database, create two reservations, delete the first, then create a third. The third insertion attempted to reuse the second number and failed with duplicate key error E11000.

Use an ObjectId-derived reference or an atomic sequence if sequential numbers are required. Retain unique indexes and preserve historical numbers. Test concurrent submissions and cancellation. For capacity control, define available seats or tables per time slot and reserve capacity atomically. A duplicate-email check alone cannot enforce capacity.

### 3. Connect reviews to the menu

Both the standalone review submission and the documented nested menu route returned HTTP 404 with a valid test item. Mount the review router under the menu item path and use one consistent source for the ID. The review aggregation writes `averageRating` while the menu schema defines `rating` and `numReviews`. Recalculate both fields after creation, editing and deletion. A directly inserted five-star review left both displayed fields at zero in the test database.

## Growth and maintenance

- Consider compound indexes on orders by user and descending creation time, reservations by user and descending date, and active bookings by email, date, time and status. Measure representative queries before adding indexes.
- Store monetary values consistently in integer minor units or Decimal128. Specify currency and rounding rules before enabling payments.
- Add a payments collection when tracking provider transactions, retries and refunds. Add table or slot records when managing capacity. Separate collections for staff, admins and cart lines are unnecessary for the current design.
- Test backups and restores before migrations. Use synthetic data for automated tests and keep customer details out of reports.
