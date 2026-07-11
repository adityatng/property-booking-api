Enum property_type {
  HOTEL
  APARTMENT
  VILLA
  HOMESTAY
}

Enum booking_status {
  PENDING
  PAID
  CANCELLED
}

Enum coupon_type {
  PERCENTAGE
  FIXED
}

Enum payment_status {
  PENDING
  SUCCESS
  FAILED
}

Table properties {
  id uuid [pk]
  name varchar
  city varchar
  address text
  type property_type
  rating decimal(2,1)

  created_at timestamp
  updated_at timestamp

  Indexes {
    city
    type
    rating
  }
}

Table rooms {
  id uuid [pk]
  property_id uuid [not null]

  name varchar
  capacity int
  price_per_night decimal(12,2)

  total_unit int
  available_unit int

  created_at timestamp
  updated_at timestamp

  Indexes {
    property_id
    capacity
    price_per_night
  }
}

Table coupons {
  id uuid [pk]

  code varchar [not null, unique]

  type coupon_type

  value decimal(12,2)

  max_discount decimal(12,2)

  minimum_transaction decimal(12,2)

  active boolean

  created_at timestamp
  updated_at timestamp

  Indexes {
    code
    active
  }
}

Table bookings {
  id uuid [pk]

  booking_code varchar [not null, unique]

  room_id uuid [not null]

  coupon_id uuid

  customer_name varchar
  customer_email varchar

  check_in_date date
  check_out_date date

  total_nights int

  subtotal decimal(12,2)

  automatic_discount decimal(12,2)

  coupon_code varchar
  coupon_discount decimal(12,2)

  final_price decimal(12,2)

  status booking_status

  created_at timestamp
  updated_at timestamp

  Indexes {
    booking_code
    room_id
    coupon_id
    status
    customer_email
    created_at
  }
}

Table payments {
  id uuid [pk]

  booking_id uuid [not null, unique]

  payment_status payment_status

  paid_at timestamp

  created_at timestamp
  updated_at timestamp

  Indexes {
    booking_id
    payment_status
  }
}

Ref: rooms.property_id > properties.id

Ref: bookings.room_id > rooms.id

Ref: bookings.coupon_id > coupons.id

Ref: payments.booking_id - bookings.id