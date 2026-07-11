# Property Booking API

Project ini dibuat untuk memenuhi technical test Backend Developer dengan fokus:

* OOP design
* Database relation
* Transaction flow
* Discount & coupon calculation
* Booking lifecycle
* Query scalability

---

# 1. Tech Stack

| Technology        | Version   |
| ----------------- | --------- |
| Node.js           | >= 20     |
| NestJS            | 11        |
| TypeScript        | 5         |
| PostgreSQL        | 15+       |
| TypeORM           | 0.3.x     |
| Swagger           | OpenAPI 3 |
| class-validator   | Latest    |
| class-transformer | Latest    |

---

# 2. Installation

Clone repository

```bash
git clone <repository-url>

cd property-booking-api
```

Install dependencies

```bash
npm install
```

---

# 3. Running Application

Development

```bash
npm run start:dev
```

Production

```bash
npm run build
npm run start:prod
```

---

# 4. Environment Configuration

Create file `.env`

Example:

```env
APP_PORT=3000

DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USERNAME=postgres
DATABASE_PASSWORD=postgres
DATABASE_NAME=property_booking

DATABASE_SYNCHRONIZE=true
DATABASE_LOGGING=false
```

Description

| Variable             | Description                                  |
| -------------------- | -------------------------------------------- |
| APP_PORT             | Application port                             |
| DATABASE_HOST        | PostgreSQL host                              |
| DATABASE_PORT        | PostgreSQL port                              |
| DATABASE_USERNAME    | PostgreSQL username                          |
| DATABASE_PASSWORD    | PostgreSQL password                          |
| DATABASE_NAME        | Database name                                |
| DATABASE_SYNCHRONIZE | Auto create/update schema (development only) |
| DATABASE_LOGGING     | Enable SQL query logging                     |

---

# 5. Database Setup

Create PostgreSQL database

```sql
CREATE DATABASE property_booking;
```

During development, TypeORM can automatically generate database tables from entity definitions.

```env
DATABASE_SYNCHRONIZE=true
```

For production, it is recommended to disable schema synchronization.

```env
DATABASE_SYNCHRONIZE=false
```

Migration dapat ditambahkan pada tahap selanjutnya agar perubahan skema database dapat dikelola secara lebih aman pada environment production.

---

# 6. Project Structure

```
src
├─ bookings/
│  ├─ dto/
│  │  ╰─ create-booking.dto.ts
│  ├─ entities/
│  │  ╰─ booking.entity.ts
│  ├─ strategies/
│  │  ╰─ pricing.strategy.ts
│  ├─ bookings.controller.ts
│  ├─ bookings.module.ts
│  ╰─ bookings.service.ts
├─ common/
│  ├─ enums/
│  │  ├─ booking-status.enum.ts
│  │  ├─ coupon-code.enum.ts
│  │  ├─ coupon-type.enum.ts
│  │  ├─ discount-type.enum.ts
│  │  ╰─ property-type.enum.ts
│  ├─ exceptions/
│  ╰─ utils/
├─ coupons/
│  ├─ dto/
│  │  ├─ create-coupon.dto.ts
│  │  ╰─ update-coupon.dto.ts
│  ├─ entities/
│  │  ╰─ coupon.entity.ts
│  ├─ coupons.controller.ts
│  ├─ coupons.module.ts
│  ╰─ coupons.service.ts
├─ database/
│  ╰─ database.module.ts
├─ payments/
│  ├─ dto/
│  │  ╰─ create-payment.dto.ts
│  ├─ entities/
│  │  ╰─ payment.entity.ts
│  ├─ payments.controller.ts
│  ├─ payments.module.ts
│  ╰─ payments.service.ts
├─ properties/
│  ├─ dto/
│  │  ├─ create-property.dto.ts
│  │  ╰─ property-filter.dto.ts
│  ├─ entities/
│  │  ╰─ property.entity.ts
│  ├─ properties.controller.ts
│  ├─ properties.module.ts
│  ╰─ properties.service.ts
├─ rooms/
│  ├─ dto/
│  │  ╰─ create-room.dto.ts
│  ├─ entities/
│  │  ╰─ room.entity.ts
│  ├─ rooms.controller.ts
│  ├─ rooms.module.ts
│  ╰─ rooms.service.ts
├─ app.controller.spec.ts
├─ app.controller.ts
├─ app.module.ts
├─ app.service.ts
╰─ main.ts

```

---

# 7. System Overview

Sistem terdiri dari lima domain utama.

## Property

Property merupakan entitas utama yang merepresentasikan hotel, villa, apartment, atau jenis properti lainnya.

Satu property dapat memiliki banyak room.

---

## Room

Room merupakan unit yang dapat dipesan oleh customer.

Room menyimpan informasi seperti:

* kapasitas
* harga per malam
* jumlah unit
* unit yang masih tersedia

Satu room hanya dimiliki oleh satu property.

---

## Booking

Booking merepresentasikan transaksi reservasi yang dilakukan customer.

Booking menyimpan snapshot transaksi sehingga perubahan harga room di masa mendatang tidak memengaruhi data booking yang sudah dibuat.

Selain itu booking juga menyimpan:

* customer
* periode menginap
* subtotal
* automatic discount
* coupon discount
* final price
* booking status

---

## Coupon

Coupon merupakan master promo yang dapat digunakan pada saat booking.

Coupon bersifat reusable sehingga satu coupon dapat digunakan oleh banyak booking.

---

## Payment

Payment dipisahkan dari Booking agar lifecycle pembayaran dapat berkembang secara independen tanpa mengubah data transaksi booking.

Contohnya:

* pending payment
* payment gateway
* webhook
* refund
* settlement

Dengan desain ini, Booking tetap menjadi sumber utama transaksi sedangkan Payment menjadi informasi proses pembayarannya.

---

# 8. Database Design

Project menggunakan lima tabel utama.

| Table      | Description         |
| ---------- | ------------------- |
| properties | Master property     |
| rooms      | Master room         |
| coupons    | Master coupon       |
| bookings   | Booking transaction |
| payments   | Payment transaction |

---

## properties

Master data seluruh properti.

| Column     | Type      |
| ---------- | --------- |
| id         | UUID      |
| name       | VARCHAR   |
| city       | VARCHAR   |
| address    | TEXT      |
| type       | ENUM      |
| rating     | DECIMAL   |
| created_at | TIMESTAMP |
| updated_at | TIMESTAMP |

Primary Key

```
id
```

---

## rooms

Master data kamar.

| Column          | Type      |
| --------------- | --------- |
| id              | UUID      |
| property_id     | UUID (FK) |
| name            | VARCHAR   |
| capacity        | INTEGER   |
| price_per_night | DECIMAL   |
| total_unit      | INTEGER   |
| available_unit  | INTEGER   |
| created_at      | TIMESTAMP |
| updated_at      | TIMESTAMP |

Primary Key

```
id
```

Foreign Key

```
property_id
→ properties.id
```

---

## coupons

Master data coupon.

| Column              | Type      |
| ------------------- | --------- |
| id                  | UUID      |
| code                | VARCHAR   |
| type                | ENUM      |
| value               | DECIMAL   |
| max_discount        | DECIMAL   |
| minimum_transaction | DECIMAL   |
| active              | BOOLEAN   |
| created_at          | TIMESTAMP |
| updated_at          | TIMESTAMP |

Primary Key

```
id
```

---

## bookings

Data transaksi booking.

| Column             | Type                |
| ------------------ | ------------------- |
| id                 | UUID                |
| booking_code       | VARCHAR             |
| customer_name      | VARCHAR             |
| customer_email     | VARCHAR             |
| room_id            | UUID (FK)           |
| coupon_id          | UUID (FK, Nullable) |
| check_in_date      | DATE                |
| check_out_date     | DATE                |
| total_nights       | INTEGER             |
| subtotal           | DECIMAL             |
| automatic_discount | DECIMAL             |
| coupon_discount    | DECIMAL             |
| final_price        | DECIMAL             |
| status             | ENUM                |
| created_at         | TIMESTAMP           |
| updated_at         | TIMESTAMP           |

Primary Key

```
id
```

Foreign Keys

```
room_id
→ rooms.id

coupon_id
→ coupons.id
```

---

## payments

Data pembayaran booking.

| Column         | Type      |
| -------------- | --------- |
| id             | UUID      |
| booking_id     | UUID (FK) |
| payment_status | ENUM      |
| paid_at        | TIMESTAMP |
| created_at     | TIMESTAMP |
| updated_at     | TIMESTAMP |

Primary Key

```
id
```

Foreign Key

```
booking_id
→ bookings.id
```

---

# 9. Entity Relationship Diagram (ERD)

![ERD Design](documents/erd_design.png)

## Relationship Summary

| Relationship      | Cardinality            |
| ----------------- | ---------------------- |
| Property → Room   | One-to-Many            |
| Room → Booking    | One-to-Many            |
| Coupon → Booking  | One-to-Many (Optional) |
| Booking → Payment | One-to-One             |

Struktur relasi tersebut menjaga setiap domain memiliki tanggung jawab yang jelas, menghindari duplikasi data, serta memudahkan pengembangan fitur baru seperti refund, multiple payment method, ataupun integrasi payment gateway di masa mendatang.

# 10. API Documentation

Swagger:

GET

```
http://localhost:3000/api

```

---

# Properties API

## Create Property

POST

```
/properties
```

Request:

```json
{
  "name": "Hotel Indonesia",
  "city": "Jakarta",
  "address": "Jl. Sudirman No. 1",
  "type": "HOTEL",
  "rating": 4.5
}
```

---

## Get Properties

GET

```
/properties
```

Response:

```json
{
  "data": [
    {
      "id": "d32b888e-0523-434f-bccf-9b1005439157",
      "name": "Hotel Indonesia",
      "city": "Jakarta",
      "address": "Jl. Sudirman No. 1",
      "type": "HOTEL",
      "rating": 4.5,
      "availableRoomCount": 1
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPages": 1
  }
}
```

GET

```
/properties/{id}
```

```json
{
  "id": "d32b888e-0523-434f-bccf-9b1005439157",
  "name": "Hotel Indonesia",
  "city": "Jakarta",
  "address": "Jl. Sudirman No. 1",
  "type": "HOTEL",
  "rating": 4.5,
  "rooms": [
    {
      "id": "46ec6130-7478-4a67-8d0e-ef9e26f5ed45",
      "name": "Deluxe Room",
      "capacity": 2,
      "pricePerNight": 750000,
      "totalUnit": 10,
      "availableUnit": 8,
      "createdAt": "2026-07-09T11:14:32.196Z",
      "updatedAt": "2026-07-10T09:32:10.606Z"
    }
  ],
  "createdAt": "2026-07-09T11:05:23.461Z",
  "updatedAt": "2026-07-09T11:05:23.461Z"
}
```

Filter:

```
- city
- type
- minRating
- maxPrice
- minCapacity
- page
- limit
```

---

# Rooms API

## Create Room

POST

```
/properties/:propertyId/rooms
```

Request:

```json
{
"name":"Deluxe Room",
"capacity":2,
"pricePerNight":750000,
"totalUnit":10
}
```

---

# Booking API

## Create Booking

POST

```
/bookings
```

Request:

```json
{
  "customerName": "aditya",
  "customerEmail": "aditya@example.com",
  "roomId": "46ec6130-7478-4a67-8d0e-ef9e26f5ed45",
  "checkInDate": "2026-07-10",
  "checkOutDate": "2026-07-12",
  "couponCode": "NEWUSER10"
}
```

Response:

```json
{
  "id": "c025ad8a-1e9e-4694-97f5-e80e1d7a80ea",
  "bookingCode": "BOOK-01130623-7AAB47C0",
  "customerName": "aditya",
  "customerEmail": "aditya@example.com",
  "roomId": "46ec6130-7478-4a67-8d0e-ef9e26f5ed45",
  "room": {
    "id": "46ec6130-7478-4a67-8d0e-ef9e26f5ed45",
    "name": "Deluxe Room",
    "capacity": 2,
    "pricePerNight": 750000,
    "totalUnit": 10,
    "availableUnit": 9,
    "property": {
      "id": "d32b888e-0523-434f-bccf-9b1005439157",
      "name": "Hotel Indonesia",
      "city": "Jakarta",
      "address": "Jl. Sudirman No. 1",
      "type": "HOTEL",
      "rating": 4.5,
      "createdAt": "2026-07-09T11:05:23.461Z",
      "updatedAt": "2026-07-09T11:05:23.461Z"
    },
    "createdAt": "2026-07-09T11:14:32.196Z",
    "updatedAt": "2026-07-10T09:00:15.484Z"
  },
  "checkInDate": "2026-07-10T00:00:00.000Z",
  "checkOutDate": "2026-07-12T00:00:00.000Z",
  "totalNights": 2,
  "subtotal": 1500000,
  "automaticDiscount": 0,
  "couponCode": "NEWUSER10",
  "couponDiscount": 100000,
  "finalPrice": 1400000,
  "status": "PENDING",
  "createdAt": "2026-07-10T09:32:10.606Z",
  "updatedAt": "2026-07-10T09:32:10.606Z"
}
```

---

## Get All Booking

GET

```
/bookings
```

Response:

```json
[
  {
    "id": "c025ad8a-1e9e-4694-97f5-e80e1d7a80ea",
    "bookingCode": "BOOK-01130623-7AAB47C0",
    "customerName": "aditya",
    "customerEmail": "aditya@example.com",
    "roomId": "46ec6130-7478-4a67-8d0e-ef9e26f5ed45",
    "room": {
      "id": "46ec6130-7478-4a67-8d0e-ef9e26f5ed45",
      "name": "Deluxe Room",
      "capacity": 2,
      "pricePerNight": 750000,
      "totalUnit": 10,
      "availableUnit": 8,
      "property": {
        "id": "d32b888e-0523-434f-bccf-9b1005439157",
        "name": "Hotel Indonesia",
        "city": "Jakarta",
        "address": "Jl. Sudirman No. 1",
        "type": "HOTEL",
        "rating": 4.5,
        "createdAt": "2026-07-09T11:05:23.461Z",
        "updatedAt": "2026-07-09T11:05:23.461Z"
      },
      "createdAt": "2026-07-09T11:14:32.196Z",
      "updatedAt": "2026-07-10T09:32:10.606Z"
    },
    "checkInDate": "2026-07-10",
    "checkOutDate": "2026-07-12",
    "totalNights": 2,
    "subtotal": 1500000,
    "automaticDiscount": 0,
    "couponCode": "NEWUSER10",
    "couponDiscount": 100000,
    "finalPrice": 1400000,
    "status": "PENDING",
    "createdAt": "2026-07-10T09:32:10.606Z",
    "updatedAt": "2026-07-10T09:32:10.606Z"
  },
  {
    "id": "1b0550e1-77fd-404b-8d4d-25341e09c4fb",
    "bookingCode": "BOOK-99215504-9524E46C",
    "customerName": "John Doe",
    "customerEmail": "john@example.com",
    "roomId": "46ec6130-7478-4a67-8d0e-ef9e26f5ed45",
    "room": {
      "id": "46ec6130-7478-4a67-8d0e-ef9e26f5ed45",
      "name": "Deluxe Room",
      "capacity": 2,
      "pricePerNight": 750000,
      "totalUnit": 10,
      "availableUnit": 8,
      "property": {
        "id": "d32b888e-0523-434f-bccf-9b1005439157",
        "name": "Hotel Indonesia",
        "city": "Jakarta",
        "address": "Jl. Sudirman No. 1",
        "type": "HOTEL",
        "rating": 4.5,
        "createdAt": "2026-07-09T11:05:23.461Z",
        "updatedAt": "2026-07-09T11:05:23.461Z"
      },
      "createdAt": "2026-07-09T11:14:32.196Z",
      "updatedAt": "2026-07-10T09:32:10.606Z"
    },
    "checkInDate": "2026-08-01",
    "checkOutDate": "2026-08-05",
    "totalNights": 4,
    "subtotal": 3000000,
    "automaticDiscount": 300000,
    "couponCode": "NEWUSER10",
    "couponDiscount": 100000,
    "finalPrice": 2600000,
    "status": "PAID",
    "createdAt": "2026-07-10T09:00:15.484Z",
    "updatedAt": "2026-07-10T09:06:16.299Z"
  }
]
```

---

## Get Booking Detail

GET

```
/bookings/:id
```

Response:

```json
{
  "id": "c025ad8a-1e9e-4694-97f5-e80e1d7a80ea",
  "bookingCode": "BOOK-01130623-7AAB47C0",
  "customerName": "aditya",
  "customerEmail": "aditya@example.com",
  "roomId": "46ec6130-7478-4a67-8d0e-ef9e26f5ed45",
  "room": {
    "id": "46ec6130-7478-4a67-8d0e-ef9e26f5ed45",
    "name": "Deluxe Room",
    "capacity": 2,
    "pricePerNight": 750000,
    "totalUnit": 10,
    "availableUnit": 8,
    "property": {
      "id": "d32b888e-0523-434f-bccf-9b1005439157",
      "name": "Hotel Indonesia",
      "city": "Jakarta",
      "address": "Jl. Sudirman No. 1",
      "type": "HOTEL",
      "rating": 4.5,
      "createdAt": "2026-07-09T11:05:23.461Z",
      "updatedAt": "2026-07-09T11:05:23.461Z"
    },
    "createdAt": "2026-07-09T11:14:32.196Z",
    "updatedAt": "2026-07-10T09:32:10.606Z"
  },
  "checkInDate": "2026-07-10",
  "checkOutDate": "2026-07-12",
  "totalNights": 2,
  "subtotal": 1500000,
  "automaticDiscount": 0,
  "couponCode": "NEWUSER10",
  "couponDiscount": 100000,
  "finalPrice": 1400000,
  "status": "PENDING",
  "createdAt": "2026-07-10T09:32:10.606Z",
  "updatedAt": "2026-07-10T09:32:10.606Z"
}
```

---

## Payment Booking

Reason:

Payment dipisahkan dari booking agar lifecycle transaksi pembayaran dapat dikembangkan tanpa mengubah data booking utama.

---

Bagian `Booking API` tambahkan:

## Get All Booking

GET

/bookings

Only:

```
PENDING -> PAID
```

---

## Cancel Booking

PATCH

```
/bookings/:id/cancel
```

Only:

```
PENDING -> CANCELLED
```

When cancelled:

```
available_unit + 1
```

---

# Coupon API

## Create Coupon

POST

```
/coupons
```

Example:

```json
{
"code":"NEWUSER10",
"type":"PERCENTAGE",
"value":10,
"maxDiscount":100000,
"minimumTransaction":500000
}
```

---

## List Coupon

GET

```
/coupons
```
Response:
```json
[
  {
    "id": "d3218293-f71d-4f55-b4fc-b87aa7f011ed",
    "code": "STAYCATION50",
    "type": "FIXED",
    "value": 50000,
    "maxDiscount": 50000,
    "minimumTransaction": 300000,
    "active": true,
    "createdAt": "2026-07-11T08:12:15.536Z",
    "updatedAt": "2026-07-11T08:12:15.536Z"
  },
  {
    "id": "3a7887e2-a0a0-4eb2-9b91-1f9ccc05aeec",
    "code": "NEWUSER10",
    "type": "PERCENTAGE",
    "value": 10,
    "maxDiscount": 100000,
    "minimumTransaction": 500000,
    "active": true,
    "createdAt": "2026-07-10T09:00:05.670Z",
    "updatedAt": "2026-07-10T09:00:05.670Z"
  }
]
```
---

## Update Coupon

PATCH

```
/coupons/:id
```

---

## Delete Coupon

DELETE

```
/coupons/:id
```

Delete menggunakan soft delete:

```
active=false
```

---

# Payment API

## Create Payment

POST

```
/payments
```

---

## Detail Payment

GET

```
/payments/:id
```

---

# 11. Transaction Safety

Booking menggunakan database transaction:

```typescript
dataSource.transaction()
```

Saat booking:

1. Lock room row

```typescript
pessimistic_write
```

1. Validate availability

2. Reduce available_unit

3. Save booking

Hal ini mencegah:

```
available_unit menjadi negatif
```

ketika banyak user melakukan booking bersamaan.

---

# 12. Validation

Request validation menggunakan:

```
class-validator
class-transformer
```

Example:

Invalid UUID:

```json
{
"message":"roomId must be a valid UUID",
"statusCode":400
}
```

Invalid coupon:

```json
{
"message":"Invalid coupon code",
"statusCode":400
}
```

---

# 13. Conclusion

| Requirement             | Status    | Catatan                                        |
| ----------------------- | --------- | ---------------------------------------------- |
| NestJS + TypeScript     | ✅ Done    | Sudah sesuai                                   |
| OOP design              | ✅ Done    | Module, service, strategy pattern sudah ada    |
| Database relation       | ✅ Done    | Property → Room → Booking → Payment + Coupon   |
| Property CRUD / listing | ✅ Done    | Create, list, filter                           |
| Room management         | ✅ Done    | Create room dan availability                   |
| Booking creation flow   | ✅ Done    | Validate room, date, pricing, discount, coupon |
| Transaction safety      | ✅ Done    | TypeORM transaction + pessimistic locking      |
| Prevent overbooking     | ✅ Done    | Lock row + reduce available unit               |
| Booking lifecycle       | ✅ Done    | PENDING → PAID, PENDING → CANCELLED            |
| Discount calculation    | ✅ Done    | Automatic discount                             |
| Coupon calculation      | ✅ Done    | Percentage + fixed + max discount              |
| Coupon management       | ✅ Done    | CRUD + soft delete                             |
| Payment flow            | ✅ Done    | Create payment + update booking status         |
| Validation              | ✅ Done    | class-validator + transformer                  |
| Swagger documentation   | ✅ Done    | Ada endpoint documentation                     |
| Query optimization      | ✅ Done    | Query builder + relation loading               |
| Pagination              | ✅ Done    | Offset pagination menggunakan page dan limit   |
| Custom response DTO     | ⚠️ Partial | Baru Property                                  |

## Implemented Features

Fitur yang sudah selesai diimplementasikan:

> **Property Management**

* Create property
* Get property list
* Property filtering berdasarkan city, type, rating, price, dan capacity
* Relasi Property dengan Room menggunakan TypeORM

> **Room Management**

* Create room berdasarkan property
* Pengelolaan kapasitas kamar
* Tracking total unit dan available unit

> **Booking Management**

* Create booking
* Get booking list
* Get booking detail
* Validasi availability kamar
* Perhitungan total malam menginap
* Penyimpanan snapshot harga saat transaksi dibuat

> **Pricing & Discount Calculation**

* Perhitungan subtotal berdasarkan harga kamar dan jumlah malam
* Automatic discount untuk booking dengan durasi menginap tertentu
* Support coupon discount dengan tipe:
  * Percentage discount
  * Fixed discount
* Validasi minimum transaksi dan maximum discount limit

> **Booking Lifecycle**

* Status booking:
  * PENDING
  * PAID
  * CANCELLED
* Update status berdasarkan proses transaksi
* Cancel booking dengan pengembalian available unit

> **Coupon Management**

* Create coupon
* List coupon
* Update coupon
* Soft delete coupon menggunakan status active

> **Payment Management**

* Create payment
* Payment detail
* Relasi payment dengan booking

> **Database Transaction & Concurrency Handling**

* Implementasi database transaction menggunakan TypeORM transaction
* Pessimistic locking pada room saat proses booking
* Mencegah race condition dan available unit menjadi negatif saat concurrent booking

> **Validation & API Documentation**

* Request validation menggunakan:
  * class-validator
  * class-transformer
* Swagger OpenAPI documentation untuk API exploration dan testing

> **Query Optimization**

* UUID indexing
* Unique index pada booking code
* Relation loading menggunakan TypeORM
* Menghindari N+1 query menggunakan query builder / relation strategy
* Implementasi offset pagination menggunakan:
  * page parameter
  * limit parameter
  * skip dan take TypeORM query builder
  * pagination metadata:
    * current page
    * total data
    * total pages

---

## Not Implemented / Future Improvement

Fitur yang belum diimplementasikan:

> **Custom Response DTO Standardization**

* Saat ini custom response DTO untuk membedakan response GET All dan GET Detail baru diterapkan pada module Property.
* Module lainnya masih mengembalikan entity secara langsung.
* Perlu dilakukan standardisasi response DTO pada seluruh module agar:
  * GET All menggunakan response summary yang lebih ringan.
  * GET Detail memberikan informasi lengkap sesuai kebutuhan.

> **Cursor Based Pagination**

* Saat ini sistem menggunakan offset pagination dengan page dan limit.
* Implementasi tersebut sudah memenuhi kebutuhan mandatory technical test.
* Cursor pagination dapat ditambahkan untuk menangani dataset dengan jumlah sangat besar dan meningkatkan performa query pada halaman berikutnya.

> **Payment Gateway Integration**

* Payment saat ini masih berupa internal transaction flow.
* Integrasi payment provider seperti webhook, callback, dan settlement belum tersedia.

> **Refund Process**

* Belum terdapat flow refund untuk booking yang sudah PAID kemudian dibatalkan.

> **Expired Booking Scheduler**

* Belum terdapat scheduler untuk otomatis membatalkan booking PENDING yang melewati batas waktu pembayaran.
