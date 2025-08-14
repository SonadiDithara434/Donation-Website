# Healthcare Donation Platform - Backend PRD

## Project Overview
A backend API for a healthcare donation platform that connects donors with hospitals in need of medical supplies, equipment, and funding.

## User Roles
1. **Donors** - Individuals who can browse and donate to hospital requests
2. **Hospitals** - Medical institutions that can create funding requests
3. **Admin** - Platform administrators who approve hospitals and monitor the system

## API Groups by Complexity & Priority

### Priority 1: Authentication & User Management (SIMPLE)
**Endpoints:**
- `POST /api/auth/register` - User registration (donors/hospitals)
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile

**Database Models:**
- User (base model)
- DonorProfile 
- HospitalProfile

---

### Priority 2: Hospital Management (MEDIUM)
**Endpoints:**
- `GET /api/admin/hospitals` - List all hospitals (Admin)
- `GET /api/admin/hospitals/pending` - List pending hospital approvals (Admin)
- `PUT /api/admin/hospitals/:id/approve` - Approve hospital (Admin)
- `PUT /api/admin/hospitals/:id/reject` - Reject hospital (Admin)
- `GET /api/hospitals` - List approved hospitals (Public)

**Database Models:**
- Hospital approval workflow

---

### Priority 3: Request Management (COMPLEX)
**Endpoints:**
- `GET /api/requests` - List all public requests (filtered, paginated)
- `GET /api/requests/:id` - Get request details
- `POST /api/requests` - Create new request (Hospital)
- `PUT /api/requests/:id` - Update request (Hospital)
- `DELETE /api/requests/:id` - Delete request (Hospital)
- `GET /api/hospital/requests` - Get hospital's own requests (Hospital)

**Database Models:**
- Request (with categories, urgency levels, target amounts)

---

### Priority 4: Donation System (COMPLEX)
**Endpoints:**
- `POST /api/donations` - Create donation
- `GET /api/donations` - List user's donations (Donor)
- `GET /api/hospital/donations` - List hospital's received donations (Hospital)
- `GET /api/requests/:id/donations` - List donations for specific request
- `PUT /api/donations/:id/status` - Update donation status (Hospital)

**Database Models:**
- Donation (with status tracking)

---

### Priority 5: Dashboard Analytics (MEDIUM)
**Endpoints:**
- `GET /api/donor/stats` - Donor dashboard statistics
- `GET /api/hospital/stats` - Hospital dashboard statistics  
- `GET /api/admin/stats` - Admin dashboard statistics

**Database Aggregations:**
- Donation totals, counts, trends
- Request completion rates
- User activity metrics

---

### Priority 6: Advanced Features (LOW PRIORITY)
**Endpoints:**
- `GET /api/search` - Advanced search with filters
- `POST /api/notifications` - Push notifications
- `GET /api/reports` - Generate reports (Admin)
- `POST /api/uploads` - File upload for request images

## Technical Stack
- **Runtime:** Node.js with Express.js
- **Database:** MongoDB with Mongoose ODM
- **Authentication:** JWT tokens with bcrypt password hashing
- **Security:** Helmet, CORS, Rate limiting, Input validation
- **Environment:** Environment variables with dotenv

## Database Schema Overview

### Users Collection
```javascript
{
  _id: ObjectId,
  email: String,
  password: String, // hashed
  role: 'donor' | 'hospital' | 'admin',
  profile: {
    name: String,
    phone: String,
    address: String
  },
  hospitalDetails: { // Only for hospital users
    hospitalName: String,
    licenseNumber: String,
    contactPerson: String,
    approvalStatus: 'pending' | 'approved' | 'rejected'
  },
  createdAt: Date,
  updatedAt: Date
}
```

### Requests Collection
```javascript
{
  _id: ObjectId,
  hospitalId: ObjectId,
  title: String,
  description: String,
  category: 'equipment' | 'medicine' | 'infrastructure' | 'emergency',
  urgency: 'low' | 'medium' | 'high',
  targetAmount: Number,
  currentAmount: Number,
  status: 'active' | 'completed' | 'cancelled',
  images: [String], // URLs
  createdAt: Date,
  updatedAt: Date
}
```

### Donations Collection
```javascript
{
  _id: ObjectId,
  donorId: ObjectId,
  requestId: ObjectId,
  hospitalId: ObjectId,
  amount: Number,
  status: 'pending' | 'confirmed' | 'completed',
  paymentDetails: {
    method: String,
    transactionId: String
  },
  createdAt: Date,
  updatedAt: Date
}
```

## Security Considerations
- JWT token-based authentication
- Role-based access control (RBAC)
- Input validation and sanitization
- Rate limiting for API endpoints
- Password hashing with bcrypt
- CORS configuration
- Helmet for security headers

## Environment Variables Required
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/healthcare_donation
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRE=7d
NODE_ENV=development
BCRYPT_SALT_ROUNDS=12
```

## Implementation Strategy
1. **Phase 1:** Setup project structure + Authentication APIs
2. **Phase 2:** Hospital management system
3. **Phase 3:** Request CRUD operations
4. **Phase 4:** Donation system
5. **Phase 5:** Dashboard analytics
6. **Phase 6:** Advanced features & optimization

## Success Criteria
- All API endpoints return consistent JSON responses
- Proper error handling and HTTP status codes
- Role-based access control working correctly
- Database relationships properly established
- Input validation for all POST/PUT endpoints
- Comprehensive logging and monitoring

## API Response Format
```javascript
// Success Response
{
  "success": true,
  "data": {}, // response data
  "message": "Operation successful"
}

// Error Response  
{
  "success": false,
  "error": {
    "message": "Error description",
    "code": "ERROR_CODE",
    "details": {} // optional additional error details
  }
}
```