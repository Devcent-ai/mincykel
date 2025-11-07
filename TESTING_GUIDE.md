# MinCykel Testing Guide

## Prerequisites

Before testing, ensure you have:
- Node.js (v14 or higher)
- PostgreSQL database running
- npm or yarn installed
- Environment variables configured

## Setup Instructions

### 1. Database Setup
```bash
# Create PostgreSQL database
createdb mincykel_db

# Or using psql
psql -U postgres -c "CREATE DATABASE mincykel_db"
```

### 2. Backend Setup
```bash
cd server
npm install

# Create .env file with:
# DB_HOST=localhost
# DB_PORT=5432
# DB_NAME=mincykel_db
# DB_USER=postgres
# DB_PASSWORD=your_password
# JWT_SECRET=your_jwt_secret
# STRIPE_SECRET_KEY=your_stripe_key
# NEXT_PUBLIC_API_URL=http://localhost:5000

# Run migrations
npm run migration:run

# Start backend server
npm run dev
# Server runs on http://localhost:5000
```

### 3. Frontend Setup
```bash
cd frontend
npm install

# Create .env.local file with:
# NEXT_PUBLIC_API_URL=http://localhost:5000
# NEXT_PUBLIC_GOOGLE_WEB_CLIENT_ID=your_google_client_id

# Start frontend server
npm run dev
# Frontend runs on http://localhost:3000
```

---

## Testing Checklist

### ✅ 1. Home Page Features

#### 1.1 Search Bar Functionality
- [ ] **Location Search**
  - Click on location search bar
  - Type a location (e.g., "Stockholm")
  - Verify Google Places autocomplete shows suggestions
  - Select a location from dropdown
  - Verify location is selected

- [ ] **Date Selector**
  - Click on date field
  - Verify calendar opens showing current month
  - Try navigating to past months - should be disabled
  - Select start date (today or future)
  - Select end date (after start date)
  - Verify dates display correctly
  - Try selecting past dates - should be disabled

- [ ] **Number of Bikes**
  - Enter number of bikes
  - Verify input accepts only numbers
  - Test with invalid values (0, negative)

- [ ] **Search Button**
  - Click Search without filling fields
  - Verify error messages appear:
    - "Please select a location"
    - "Please select both start and end dates"
    - "Please enter a valid number of bikes (minimum 1)"
  - Verify fields highlight in red
  - Verify button shows pulse animation
  - Fill all fields and click Search
  - Verify redirects to /search page with correct query parameters

#### 1.2 Popular Cities Section
- [ ] Verify Swedish cities are displayed:
  - Stockholm, Göteborg, Malmö, Uppsala, Lund, Västerås, Örebro, Linköping, Helsingborg, Jönköping, Norrköping, Umeå, Gävle, Karlstad, Luleå
- [ ] Click on a city button
- [ ] Verify redirects to search page with city location pre-filled

#### 1.3 Frequently Booked Section
- [ ] Verify bike cards are displayed
- [ ] Verify carousel navigation works (left/right arrows)
- [ ] Click on a bike card
- [ ] Verify redirects to bike details page

---

### ✅ 2. User Registration & Authentication

#### 2.1 Registration
- [ ] Navigate to `/register`
- [ ] Fill in registration form:
  - Full Name
  - Email
  - Password
  - Confirm Password
- [ ] Submit form
- [ ] Verify successful registration
- [ ] Verify redirects to login or home page

#### 2.2 Login
- [ ] Navigate to `/login`
- [ ] Enter credentials
- [ ] Click Login
- [ ] Verify successful login
- [ ] Verify user session is created
- [ ] Verify redirects to home or dashboard

#### 2.3 Google OAuth Login
- [ ] Click "Sign in with Google"
- [ ] Complete Google authentication
- [ ] Verify successful login

---

### ✅ 3. Bike Listing (Lessor Flow)

#### 3.1 List a Bike
- [ ] Login as a user
- [ ] Navigate to `/list-bike`
- [ ] Complete all steps:

**Step 1: Category**
- [ ] Select bike category
- [ ] Select subcategory
- [ ] Select accessories
- [ ] Click Next

**Step 2: Details**
- [ ] Enter brand
- [ ] Enter model
- [ ] Enter serial number
- [ ] Enter purchase value
- [ ] Enter purchase receipt number
- [ ] Upload purchase receipt
- [ ] Select condition (excellent/good/needs_service)
- [ ] Enter description (min 100 characters)
- [ ] Select size
- [ ] Click Next

**Step 3: Pictures**
- [ ] Upload at least 2 bike images
- [ ] Upload receipt image
- [ ] Click Next

**Step 4: Location**
- [ ] Select or add address
- [ ] Select parking type (Parking Lot / Private Parking)
- [ ] Click Next

**Step 5: Pricing**
- [ ] Enter daily rate
- [ ] Set daily discount (%)
- [ ] Set weekly discount (%)
- [ ] Set monthly discount (%)
- [ ] Toggle deposit requirement
- [ ] Click Submit
- [ ] Verify bike is created successfully

---

### ✅ 4. Bike Search & Filtering (Lessee Flow)

#### 4.1 Search Functionality
- [ ] Navigate to `/search`
- [ ] Verify search filters are visible:
  - Date range selector
  - Number of bikes
  - Bike type
  - Brand
  - Sort options
  - Electric/Regular filter
  - Parking type filter
  - Instant booking filter

#### 4.2 Filter Testing
- [ ] **Location Filter**
  - Enter location in search bar
  - Verify bikes filtered by location

- [ ] **Date Filter**
  - Select date range
  - Verify only available bikes shown

- [ ] **Electric/Regular Filter**
  - Select "Electric"
  - Verify only electric bikes shown
  - Select "Regular"
  - Verify only regular bikes shown

- [ ] **Parking Type Filter**
  - Select "Parking Lot"
  - Verify filtered results
  - Select "Private Parking"
  - Verify filtered results

- [ ] **Instant Booking Filter**
  - Toggle "Instant Booking"
  - Verify only instant booking bikes shown

- [ ] **Price Sorting**
  - Select "Price: Low to High"
  - Verify bikes sorted correctly
  - Select "Price: High to Low"
  - Verify bikes sorted correctly

- [ ] **Nearest Sorting**
  - Select "Nearest"
  - Verify bikes sorted by distance

- [ ] **Bike Type Filter**
  - Select a bike type
  - Verify filtered results

- [ ] **Brand Filter**
  - Select a brand
  - Verify filtered results

---

### ✅ 5. Bike Booking Process (Lessee Information)

#### 5.1 View Bike Details
- [ ] Click on a bike from search results
- [ ] Verify bike details page loads:
  - Bike images
  - Brand and model
  - Location
  - Rating and reviews
  - Description
  - Features/accessories
  - Owner profile
  - Booking form

#### 5.2 Booking Form
- [ ] **Date Selection**
  - Select start date (today or future)
  - Select end date
  - Verify past dates are disabled
  - Verify calendar doesn't allow navigation to past months

- [ ] **Pickup/Return Time**
  - Select pickup time
  - Select return time
  - Verify time inputs work correctly

- [ ] **Price Calculation**
  - Verify daily rate displayed
  - Verify total calculation is correct
  - Verify discount applied correctly

- [ ] Click "Book Bike Now"
- [ ] Verify redirects to `/checkout`

#### 5.3 Checkout - Lessee Information
- [ ] **Contact Information**
  - Verify pre-filled from user profile
  - Update if needed:
    - First Name
    - Last Name
    - Email
    - Phone
    - Address (Street, Zip Code, City, Country)

- [ ] **Identification**
  - Enter Government ID (Driver's License/Passport)
  - Enter Personal Number (optional)
  - Verify validation works

- [ ] **Emergency Contact**
  - Enter Emergency Contact Name
  - Enter Emergency Contact Phone
  - Enter Emergency Contact Email
  - Select Relationship
  - Verify all fields required

- [ ] **Intended Use**
  - Enter description of how bike will be used
  - Verify textarea works
  - Verify validation

- [ ] **Terms Agreement**
  - Check "I agree to Terms and Conditions"
  - Verify checkbox works
  - Try submitting without checking - should show error

- [ ] Click "Proceed to Payment"
- [ ] Verify all validations pass
- [ ] Verify redirects to payment (Stripe)

---

### ✅ 6. Payment & Booking Confirmation

#### 6.1 Payment Process
- [ ] Complete Stripe payment form
- [ ] Use test card: `4242 4242 4242 4242`
- [ ] Enter any future expiry date
- [ ] Enter any CVC
- [ ] Complete payment
- [ ] Verify payment success

#### 6.2 Booking Confirmation
- [ ] Verify redirects to `/checkout_success`
- [ ] Verify booking details displayed:
  - Booking ID
  - Bike details
  - Dates
  - Total amount
  - Payment status
- [ ] Verify lease agreement PDF can be downloaded
- [ ] Verify invoice PDF can be downloaded

---

### ✅ 7. Lease Agreement Document

#### 7.1 Verify Lease Agreement Contains:
- [ ] **Title**: "Bicycle Lease Agreement"
- [ ] **Parties Involved**:
  - Lessor (Owner) information
  - Lessee (Renter) information
- [ ] **Bike Description**:
  - Make and Model
  - Serial Number
  - Condition
  - Accessories
- [ ] **Lease Term**:
  - Start date and time
  - End date and time
  - Duration in days
- [ ] **Lease Payment**:
  - Daily rate
  - Total amount
  - Discount applied
- [ ] **Deposit**: If applicable
- [ ] **Use of Bike**: Terms and restrictions
- [ ] **Maintenance and Repairs**: Responsibilities
- [ ] **Insurance and Liability**: Coverage details
- [ ] **Termination Conditions**
- [ ] **Signatures**:
  - Lessee signature
  - Lessor signature
  - Dates
- [ ] **Inspection Checklist**: Before rental

---

### ✅ 8. User Dashboard Features

#### 8.1 My Bookings (`/my-booking`)
- [ ] View all bookings
- [ ] Verify booking status displayed
- [ ] Verify booking details correct
- [ ] Download lease agreement
- [ ] Download invoice

#### 8.2 My Inventory (`/my-inventory`)
- [ ] View all listed bikes
- [ ] Edit bike details
- [ ] Delete bike
- [ ] View calendar (if implemented)

#### 8.3 Settings (`/settings`)
- [ ] Update profile information
- [ ] Update emergency contact
- [ ] Update government ID
- [ ] Manage addresses
- [ ] Change password

---

### ✅ 9. About Us Page

#### 9.1 Content Verification
- [ ] Navigate to `/about`
- [ ] Verify "Welcome to MinCykel" section
- [ ] Verify "Who We Are" section content
- [ ] Verify "Our Mission" section:
  - Adding Value
  - Creating Safety
  - Promoting Sustainability
  - Making Cycling Accessible
- [ ] Verify "What We Offer" section:
  - Flexible Leasing Plans
  - Convenient Rentals
  - Comprehensive Services
- [ ] Verify CTA buttons work:
  - "Browse Bikes" → `/search`
  - "List Your Bike" → `/list-bike`

---

### ✅ 10. Error Handling & Edge Cases

#### 10.1 Form Validation
- [ ] Test all required fields
- [ ] Test invalid email formats
- [ ] Test invalid phone numbers
- [ ] Test date validations
- [ ] Test number validations

#### 10.2 Network Errors
- [ ] Test with backend offline
- [ ] Verify error messages displayed
- [ ] Test timeout scenarios

#### 10.3 Authentication
- [ ] Test expired tokens
- [ ] Test invalid tokens
- [ ] Test protected routes without login

#### 10.4 Date Edge Cases
- [ ] Test selecting same start and end date
- [ ] Test selecting end date before start date
- [ ] Test date selection at midnight
- [ ] Test timezone handling

---

## API Testing (Optional)

### Using Postman or cURL

#### Test Authentication
```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","name":"Test User"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

#### Test Bike Search
```bash
curl -X GET "http://localhost:5000/api/bikes/search?latitude=59.3293&longitude=18.0686&numberOfBikes=1" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## Browser Testing

### Test on Multiple Browsers:
- [ ] Chrome/Chromium
- [ ] Firefox
- [ ] Safari
- [ ] Edge

### Test Responsive Design:
- [ ] Mobile (320px - 768px)
- [ ] Tablet (768px - 1024px)
- [ ] Desktop (1024px+)

---

## Performance Testing

- [ ] Test page load times
- [ ] Test image loading
- [ ] Test search response times
- [ ] Test form submission times

---

## Security Testing

- [ ] Verify HTTPS in production
- [ ] Test SQL injection prevention
- [ ] Test XSS prevention
- [ ] Test CSRF protection
- [ ] Verify sensitive data encryption

---

## Quick Test Script

Run this quick test sequence:

1. **Home Page** → Search with all fields → Verify errors if empty
2. **Register** → Create account → Login
3. **List Bike** → Complete all 5 steps → Submit
4. **Search** → Apply filters → Select bike
5. **Book Bike** → Fill lessee information → Complete payment
6. **Verify** → Check booking in "My Bookings" → Download lease agreement

---

## Common Issues & Solutions

### Issue: Date selector allows past dates
**Solution**: Verify `fromDate` and `fromMonth` props are set correctly

### Issue: Location autocomplete not showing
**Solution**: Check Google Places API key is configured

### Issue: Payment not working
**Solution**: Verify Stripe keys are set in environment variables

### Issue: Database connection error
**Solution**: Check PostgreSQL is running and credentials are correct

---

## Notes

- Use test Stripe cards for payment testing
- Database should be reset between major test runs
- Keep test data separate from production data
- Document any bugs found during testing

