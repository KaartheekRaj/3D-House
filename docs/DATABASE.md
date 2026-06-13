# Project NDC - Database Schema

## Overview

Project NDC uses PostgreSQL with Prisma ORM for database management. The schema is normalized and follows best practices for data integrity and performance.

## Entity Relationship Diagram

```
┌─────────────────┐
│     Admins      │
├─────────────────┤
│ id (PK)         │
│ email (UNIQUE)  │
│ password        │
│ name            │
│ phone           │
│ role            │
│ active          │
│ lastLogin       │
│ createdAt       │
│ updatedAt       │
└────────┬────────┘
         │
         │ (creates)
         ├─────────────────────────┐
         │                         │
    ┌────▼───────────┐   ┌────────▼────┐
    │   AuditLogs    │   │ Batches     │
    ├────────────────┤   ├─────────────┤
    │ id (PK)        │   │ id (PK)     │
    │ action         │   │ batchName   │
    │ entity         │   │ monthlyFee  │
    │ entityId       │   │ active      │
    │ details        │   │ createdAt   │
    │ adminId (FK)   │   │ updatedAt   │
    │ createdAt      │   └────┬────────┘
    └────────────────┘        │
                              │ (has many)
                              │
                    ┌─────────▼──────────────┐
                    │    Students            │
                    ├────────────────────────┤
                    │ id (PK)                │
                    │ studentId (UNIQUE)     │
                    │ firstName              │
                    │ lastName               │
                    │ dateOfBirth            │
                    │ gender                 │
                    │ joiningDate            │
                    │ photoUrl               │
                    │ status                 │
                    │ batchId (FK)           │
                    │ parentId (FK)          │
                    │ createdAt              │
                    │ updatedAt              │
                    └──────┬──────────────┬──┘
                           │              │
                ┌──────────┼──────┐      └──────────────┐
                │          │      │                     │
         ┌──────▼──┐ ┌────▼─────▼──┐  ┌──────────────▼──┐
         │Payments │ │ MonthlyFees  │  │Parent           │
         ├─────────┤ ├──────────────┤  ├─────────────────┤
         │ id (PK) │ │ id (PK)      │  │ id (PK)         │
         │razorpay │ │ month        │  │ fatherName      │
         │fields   │ │ amount       │  │ motherName      │
         │amount   │ │ status       │  │ email (UNIQUE)  │
         │status   │ │ dueDate      │  │ mobileNumber    │
         │...      │ │ paidDate     │  │ whatsappNumber  │
         │         │ │ studentId(FK)│  │ address         │
         │         │ │ batchId (FK) │  │ city            │
         │         │ │ paymentId(FK)│  │ state           │
         │         │ │ createdAt    │  │ pincode         │
         │         │ │ updatedAt    │  │ createdAt       │
         │         │ └──────────────┘  │ updatedAt       │
         └────┬────┘                    └─────────────────┘
              │
              │ (generates)
              │
         ┌────▼──────────┐
         │ Receipts       │
         ├────────────────┤
         │ id (PK)        │
         │receiptNumber   │
         │ amount         │
         │ paymentDate    │
         │ downloadCount  │
         │ paymentId (FK) │
         │ studentId (FK) │
         │ createdAt      │
         │ updatedAt      │
         └────────────────┘
```

## Tables

### Admins
Stores admin user credentials and information.

**Columns:**
- `id` (String, Primary Key): Unique identifier (CUID)
- `email` (String, Unique): Admin email address
- `password` (String): Hashed password (bcrypt)
- `name` (String): Admin name
- `phone` (String, Optional): Phone number
- `role` (String): User role (default: 'admin')
- `active` (Boolean): Account status (default: true)
- `lastLogin` (DateTime, Optional): Last login timestamp
- `createdAt` (DateTime): Record creation time
- `updatedAt` (DateTime): Last update time

**Relationships:**
- One-to-Many with AuditLogs

### Batches
Stores batch/class information for dance academy.

**Columns:**
- `id` (String, Primary Key): Unique identifier
- `batchName` (String, Unique): Batch name (B1, B2, etc.)
- `description` (String, Optional): Batch description
- `monthlyFee` (Float): Monthly fee amount (default: 0)
- `active` (Boolean): Batch status (default: true)
- `createdAt` (DateTime): Record creation time
- `updatedAt` (DateTime): Last update time

**Relationships:**
- One-to-Many with Students
- One-to-Many with MonthlyFees

**Indexes:**
- `batchName` (unique)

### Students
Stores student information and enrollment details.

**Columns:**
- `id` (String, Primary Key): Unique identifier
- `studentId` (String, Unique): Auto-generated student ID (STU-YYYYMMDD-XXXX)
- `firstName` (String): First name
- `lastName` (String): Last name
- `dateOfBirth` (DateTime): Date of birth
- `gender` (String): Gender (default: 'Other')
- `joiningDate` (DateTime): Enrollment date (default: now)
- `photoUrl` (String, Optional): Student photo URL
- `status` (String): Status - Active/Inactive (default: 'Active')
- `batchId` (String, Foreign Key): Reference to Batch
- `parentId` (String, Foreign Key): Reference to Parent
- `createdAt` (DateTime): Record creation time
- `updatedAt` (DateTime): Last update time

**Relationships:**
- Many-to-One with Batch (required)
- Many-to-One with Parent (required)
- One-to-Many with Payments
- One-to-Many with Receipts
- One-to-Many with MonthlyFees

**Indexes:**
- `batchId`
- `parentId`

### Parents
Stores parent/guardian contact information.

**Columns:**
- `id` (String, Primary Key): Unique identifier
- `fatherName` (String): Father's name
- `motherName` (String): Mother's name
- `email` (String, Unique): Email address
- `mobileNumber` (String, Unique): Mobile number
- `whatsappNumber` (String): WhatsApp number
- `address` (String, Optional): Street address
- `city` (String, Optional): City
- `state` (String, Optional): State
- `pincode` (String, Optional): Postal code
- `createdAt` (DateTime): Record creation time
- `updatedAt` (DateTime): Last update time

**Relationships:**
- One-to-Many with Students
- One-to-Many with Payments
- One-to-Many with Notifications

### MonthlyFees
Tracks monthly fee status for each student.

**Columns:**
- `id` (String, Primary Key): Unique identifier
- `month` (DateTime): Month (stored as first day of month)
- `amount` (Float): Fee amount
- `status` (String): Status - Pending/Paid/Overdue (default: 'Pending')
- `dueDate` (DateTime, Optional): Payment due date
- `paidDate` (DateTime, Optional): Actual payment date
- `studentId` (String, Foreign Key): Reference to Student
- `batchId` (String, Foreign Key): Reference to Batch
- `paymentId` (String, Optional, Foreign Key): Reference to Payment
- `createdAt` (DateTime): Record creation time
- `updatedAt` (DateTime): Last update time

**Relationships:**
- Many-to-One with Student (required)
- Many-to-One with Batch (required)
- One-to-One with Payment (optional)

**Unique Constraint:**
- `(studentId, month)` - One fee per student per month

**Indexes:**
- `studentId`
- `batchId`
- `status`

### Payments
Records all payment transactions.

**Columns:**
- `id` (String, Primary Key): Unique identifier
- `razorpayPaymentId` (String, Unique, Optional): Razorpay payment ID
- `razorpayOrderId` (String, Optional): Razorpay order ID
- `amount` (Float): Payment amount
- `currency` (String): Currency code (default: 'INR')
- `status` (String): Status - Pending/Completed/Failed/Refunded (default: 'Pending')
- `paymentMethod` (String, Optional): Payment method used
- `utrNumber` (String, Unique, Optional): Bank transfer reference
- `transactionDate` (DateTime, Optional): Transaction timestamp
- `failureReason` (String, Optional): Reason for failure
- `studentId` (String, Foreign Key): Reference to Student
- `parentId` (String, Foreign Key): Reference to Parent
- `createdAt` (DateTime): Record creation time
- `updatedAt` (DateTime): Last update time

**Relationships:**
- Many-to-One with Student (required)
- Many-to-One with Parent (required)
- One-to-Many with MonthlyFees
- One-to-One with Receipt

**Indexes:**
- `studentId`
- `parentId`
- `status`
- `razorpayPaymentId`

### Receipts
Stores receipt information for payments.

**Columns:**
- `id` (String, Primary Key): Unique identifier
- `receiptNumber` (String, Unique): Receipt number (RCP-YYYY-XXXXX)
- `amount` (Float): Amount paid
- `paymentDate` (DateTime): Payment date
- `downloadCount` (Int): Number of downloads (default: 0)
- `generatedAt` (DateTime): Receipt generation time (default: now)
- `paymentId` (String, Unique, Foreign Key): Reference to Payment
- `studentId` (String, Foreign Key): Reference to Student
- `createdAt` (DateTime): Record creation time
- `updatedAt` (DateTime): Last update time

**Relationships:**
- One-to-One with Payment (required)
- Many-to-One with Student (required)

**Indexes:**
- `receiptNumber`
- `studentId`

### Notifications
Logs WhatsApp notifications sent to parents.

**Columns:**
- `id` (String, Primary Key): Unique identifier
- `type` (String): Notification type - Reminder/PaymentConfirmation/Other
- `messageContent` (String): Message text
- `status` (String): Status - Pending/Sent/Failed (default: 'Pending')
- `sentAt` (DateTime, Optional): Sent timestamp
- `failureReason` (String, Optional): Failure reason
- `scheduledFor` (DateTime, Optional): Scheduled send time
- `parentId` (String, Foreign Key): Reference to Parent
- `createdAt` (DateTime): Record creation time
- `updatedAt` (DateTime): Last update time

**Relationships:**
- Many-to-One with Parent (required)

**Indexes:**
- `parentId`
- `status`
- `type`

### NotificationSchedules
Stores notification schedule configuration.

**Columns:**
- `id` (String, Primary Key): Unique identifier
- `reminderDay` (Int): Day of month for reminder (20, 25)
- `reminderType` (String): Reminder type - Monthly/Weekly/Custom (default: 'Monthly')
- `active` (Boolean): Schedule status (default: true)
- `createdAt` (DateTime): Record creation time
- `updatedAt` (DateTime): Last update time

### AuditLogs
Records all admin actions for auditing.

**Columns:**
- `id` (String, Primary Key): Unique identifier
- `action` (String): Action type - Create/Update/Delete/Export
- `entity` (String): Entity type - Student/Payment/Batch
- `entityId` (String): ID of affected entity
- `details` (Text): JSON details of action
- `adminId` (String, Foreign Key): Reference to Admin
- `createdAt` (DateTime): Record creation time

**Relationships:**
- Many-to-One with Admin (required)

**Indexes:**
- `adminId`
- `entity`
- `createdAt`

## Performance Considerations

### Indexes
- Foreign keys are indexed for fast joins
- Status fields are indexed for filtering
- Timestamp fields are indexed for range queries
- Unique constraints create indexes automatically

### Query Optimization
- Use include/select in Prisma to control data loading
- Implement pagination for large result sets
- Use aggregations for statistical queries
- Archive old data periodically

### Backup Strategy
- Daily automated backups to cloud storage
- Point-in-time recovery capability
- Test restore procedures regularly

## Data Retention Policy

- Active records: Kept indefinitely
- Archived records: 7 years
- Audit logs: 3 years
- Notifications: 1 year

## Security

- All passwords hashed with bcrypt
- SQL injection prevention via Prisma ORM
- Foreign key constraints enforce referential integrity
- Audit logs track all modifications
