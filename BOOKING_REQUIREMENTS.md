# Booking & Payment Process Requirements

## Date & Time Validation

### 1. Date Range Validation
- **Requirement**: Date range should not be in the past
- **Implementation**: Allow current date and future dates only
- **Current Status**: ✅ Already implemented (allows today and future)

### 2. Time Selection Dependency
- **Requirement**: Users cannot pick time before selecting pickup and return dates (Inspiration: Gomore)
- **Implementation**: 
  - Disable time inputs until both dates are selected
  - Show placeholder/hint text when disabled
- **Current Status**: ❌ Time inputs are always enabled

### 3. 15-Minute Minimum Time Buffer
- **Requirement**: Time can count 15 minutes from the real time booking
- **Implementation**:
  - If booking for today, pickup time must be at least 15 minutes from current time
  - If booking for future dates, any time is allowed
- **Current Status**: ❌ Not implemented

## Pricing Model

### 4. Hourly-Based Pricing
- **Requirement**: Pricing model based on time and value, calculated in hours
- **Current System**: 
  - Daily rate: `dailyRate`
  - Hourly rate: `dailyRate / 6` (already calculated in `hourlyRate` field)
- **Implementation**:
  - Calculate total hours between pickup and return times
  - Price = hours × hourlyRate
  - Minimum booking: 1 hour
- **Current Status**: ❌ Currently calculates by days, not hours

## Technical Details

### Hourly Rate Calculation
- Formula: `hourlyRate = dailyRate / 6`
- This assumes a 6-hour active rental day
- Stored in `bike.hourlyRate` field

### Time Calculation
- Calculate difference in hours between:
  - Pickup: `startDate + pickupTime`
  - Return: `endDate + returnTime`
- Round up to nearest hour (minimum 1 hour)

### Validation Flow
1. User selects pickup date → Enable pickup time (with 15-min validation if today)
2. User selects return date → Enable return time
3. User selects pickup time → Validate 15-min buffer if today
4. User selects return time → Validate return > pickup
5. Calculate hours and price
6. Allow booking

