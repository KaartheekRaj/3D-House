# Project NDC - API Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication
All endpoints (except login) require JWT token in Authorization header:
```
Authorization: Bearer <token>
```

## Error Response
```json
{
  "success": false,
  "message": "Error message",
  "error": "Detailed error"
}
```

## Endpoints

### Authentication

#### Login
```
POST /auth/login
```
**Request:**
```json
{
  "email": "admin@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "jwt_token",
    "admin": {
      "id": "admin_id",
      "email": "admin@example.com",
      "name": "Admin Name",
      "role": "admin"
    }
  }
}
```

#### Get Profile
```
GET /auth/profile
```
**Headers:** Authorization required

**Response:**
```json
{
  "success": true,
  "message": "Profile retrieved",
  "data": {
    "id": "admin_id",
    "email": "admin@example.com",
    "role": "admin"
  }
}
```

### Students

#### Create Student
```
POST /students
```
**Headers:** Authorization required

**Request:**
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "dateOfBirth": "2010-05-15",
  "gender": "Male",
  "joiningDate": "2024-01-01",
  "batchId": "batch_id",
  "fatherName": "Father Name",
  "motherName": "Mother Name",
  "email": "parent@example.com",
  "mobileNumber": "9876543210",
  "whatsappNumber": "9876543210",
  "address": "123 Street",
  "city": "City",
  "state": "State",
  "pincode": "123456"
}
```

#### Get Students
```
GET /students?page=1&limit=10&batchId=batch_id
```
**Headers:** Authorization required

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `batchId` (optional): Filter by batch

#### Get Student by ID
```
GET /students/{studentId}
```
**Headers:** Authorization required

#### Update Student
```
PUT /students/{studentId}
```
**Headers:** Authorization required

**Request:** Same as create, but all fields optional

#### Delete Student
```
DELETE /students/{studentId}
```
**Headers:** Authorization required

### Batches

#### Create Batch
```
POST /batches
```
**Headers:** Authorization required

**Request:**
```json
{
  "batchName": "B1",
  "description": "Beginner Level",
  "monthlyFee": 2000
}
```

#### Get All Batches
```
GET /batches
```
**Headers:** Authorization required

#### Get Batch Statistics
```
GET /batches/{batchId}/stats
```
**Headers:** Authorization required

**Response:**
```json
{
  "success": true,
  "message": "Batch statistics retrieved",
  "data": {
    "batchId": "batch_id",
    "batchName": "B1",
    "totalStudents": 25,
    "paidStudents": 20,
    "pendingStudents": 5,
    "monthlyCollection": 40000
  }
}
```

### Payments

#### Create Payment Order
```
POST /payments/create-order
```

**Request:**
```json
{
  "studentId": "student_id",
  "parentId": "parent_id",
  "amount": 2000,
  "month": "2024-01-01"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Payment order created",
  "data": {
    "payment": { "id": "payment_id", ... },
    "razorpayOrder": {
      "id": "order_id",
      "amount": 200000,
      "currency": "INR"
    },
    "razorpayKeyId": "key_id"
  }
}
```

#### Verify Payment
```
POST /payments/verify
```

**Request:**
```json
{
  "paymentId": "payment_id",
  "razorpayPaymentId": "razorpay_payment_id",
  "razorpayOrderId": "razorpay_order_id",
  "signature": "razorpay_signature"
}
```

#### Get Payment History
```
GET /payments/history?page=1&limit=10&studentId=student_id
```
**Headers:** Authorization required

### Dashboard

#### Get Dashboard Statistics
```
GET /dashboard/stats?month=2024-01-01
```
**Headers:** Authorization required

**Response:**
```json
{
  "success": true,
  "message": "Dashboard statistics retrieved",
  "data": {
    "totalStudents": 100,
    "activeStudents": 95,
    "totalRevenue": 250000,
    "pendingRevenue": 50000,
    "thisMonthCollection": 190000,
    "batchStats": [
      {
        "batchId": "batch_id",
        "batchName": "B1",
        "totalStudents": 20,
        "paidStudents": 18,
        "pendingStudents": 2,
        "monthlyCollection": 36000
      }
    ]
  }
}
```

#### Get Monthly Trends
```
GET /dashboard/trends?months=6
```
**Headers:** Authorization required

**Response:**
```json
{
  "success": true,
  "message": "Monthly trends retrieved",
  "data": [
    {
      "month": "Aug 2024",
      "collection": 190000
    },
    ...
  ]
}
```

### Receipts

#### Download Receipt
```
GET /receipts/{paymentId}/download
```
**Headers:** Authorization required

**Response:** PDF file

#### Get Receipt History
```
GET /receipts/student/{studentId}/history
```
**Headers:** Authorization required

## Status Codes

- `200`: Success
- `201`: Created
- `400`: Bad Request
- `401`: Unauthorized
- `403`: Forbidden
- `404`: Not Found
- `409`: Conflict
- `500`: Internal Server Error

## Rate Limiting

API is rate limited to 100 requests per 15 minutes per IP.

## Pagination

Paginated endpoints return:
```json
{
  "data": [...],
  "pagination": {
    "total": 100,
    "page": 1,
    "limit": 10,
    "pages": 10
  }
}
```
