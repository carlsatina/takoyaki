# Top Selling Item API - Updated to Date Range

## Summary of Changes

The `getTopSellingItemByMonth` function has been **modified** to accept a **date range** instead of month/year parameters, making it more flexible for any time period.

## What Changed

### Backend (`reportsController.ts`)

**Before:**
```typescript
// Parameters: month (1-12) and year
GET /api/v1/reports/top-selling-item?month=11&year=2024
```

**After:**
```typescript
// Parameters: startDate and endDate (YYYY-MM-DD)
GET /api/v1/reports/top-selling-item?startDate=2024-11-01&endDate=2024-11-30
```

### Response Format

**Before:**
```json
{
  "month": 11,
  "year": 2024,
  "monthName": "November",
  "topSellingItem": {...},
  "allProducts": [...]
}
```

**After:**
```json
{
  "startDate": "2024-11-01",
  "endDate": "2024-11-30",
  "dateRange": "Nov 01, 2024 - Nov 30, 2024",
  "totalDays": 30,
  "topSellingItem": {...},
  "allProducts": [...]
}
```

### Frontend Composable

**Before:**
```javascript
// File: getTopSellingItemByMonth.js
const { response, error } = await getTopSellingItemByMonth(11, 2024, token)
```

**After:**
```javascript
// File: getTopSellingItemByDateRange.js
const { response, error } = await getTopSellingItemByDateRange('2024-11-01', '2024-11-30', token)
```

## Benefits

✅ **More Flexible** - Can query any date range, not just full months
✅ **Custom Periods** - Get top selling items for:
  - A single day
  - A week
  - A month
  - A quarter
  - A year
  - Any custom range

✅ **Better Analytics** - Compare different time periods easily
✅ **Consistent API** - Matches other report endpoints that use date ranges

### Usage Examples

### Get Top Selling Item for a Month
```javascript
import getTopSellingItemByDateRange from '@/composables/reports/getTopSellingItemByDateRange'

const startDate = '2024-11-01'
const endDate = '2024-11-30'
const { response, error } = await getTopSellingItemByDateRange(startDate, endDate, token)
```

### Get Top Selling Item for a Week
```javascript
const startDate = '2024-11-01'
const endDate = '2024-11-07'
const { response, error } = await getTopSellingItemByDateRange(startDate, endDate, token)
```

### Get Top Selling Item for Today
```javascript
const today = new Date().toISOString().split('T')[0]
const { response, error } = await getTopSellingItemByDateRange(today, today, token)
```

### Get Top Selling Item for a Quarter
```javascript
const startDate = '2024-10-01'
const endDate = '2024-12-31'
const { response, error } = await getTopSellingItemByDateRange(startDate, endDate, token)
```

### Get Top Selling Item for a Year
```javascript
const startDate = '2024-01-01'
const endDate = '2024-12-31'
const { response, error } = await getTopSellingItemByDateRange(startDate, endDate, token)
```

## Validation

The API now validates:
- ✅ Both `startDate` and `endDate` are required
- ✅ Dates are in valid format
- ✅ `startDate` is before `endDate`

## Error Responses

**Missing Parameters:**
```json
{
  "error": "Start date and end date are required"
}
```

**Invalid Date Format:**
```json
{
  "error": "Invalid date format"
}
```

**Invalid Date Range:**
```json
{
  "error": "Start date must be before end date"
}
```

## Testing

### cURL Example:
```bash
# Get top selling item for November 2024
curl -X GET "http://localhost:5000/api/v1/reports/top-selling-item?startDate=2024-11-01&endDate=2024-11-30" \
  -H "Authorization: Bearer YOUR_TOKEN"

# Get top selling item for today
TODAY=$(date +%Y-%m-%d)
curl -X GET "http://localhost:5000/api/v1/reports/top-selling-item?startDate=$TODAY&endDate=$TODAY" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Browser Console:
```javascript
const token = localStorage.getItem('token')
const startDate = '2024-11-01'
const endDate = '2024-11-30'

const response = await fetch(
  `http://localhost:5000/api/v1/reports/top-selling-item?startDate=${startDate}&endDate=${endDate}`,
  {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  }
)
const data = await response.json()
console.log(data)
```

## Migration Guide

If you were using the old month/year parameters, update your code:

**Old Code:**
```javascript
import getTopSellingItemByMonth from '@/composables/reports/getTopSellingItemByMonth'

const month = 11
const year = 2024
const { response, error } = await getTopSellingItemByMonth(month, year, token)
```

**New Code:**
```javascript
import getTopSellingItemByDateRange from '@/composables/reports/getTopSellingItemByDateRange'

// Convert month/year to date range
const startDate = `${year}-${String(month).padStart(2, '0')}-01`
const lastDay = new Date(year, month, 0).getDate()
const endDate = `${year}-${String(month).padStart(2, '0')}-${lastDay}`

const { response, error } = await getTopSellingItemByDateRange(startDate, endDate, token)
```

**Or use a helper function:**
```javascript
const getMonthDateRange = (month, year) => {
  const startDate = `${year}-${String(month).padStart(2, '0')}-01`
  const lastDay = new Date(year, month, 0).getDate()
  const endDate = `${year}-${String(month).padStart(2, '0')}-${lastDay}`
  return { startDate, endDate }
}

const { startDate, endDate } = getMonthDateRange(11, 2024)
const { response, error } = await getTopSellingItemByDateRange(startDate, endDate, token)
```

## Files Modified

1. ✅ `/backend/src/controller/reportsController.ts` - Renamed function to `getTopSellingItemByDateRange`
2. ✅ `/backend/src/routes/reports.ts` - Updated import and route handler
3. ✅ `/frontend/src/composables/reports/getTopSellingItemByMonth.js` → **Renamed to** `getTopSellingItemByDateRange.js`
4. ✅ `/TOP_SELLING_ITEM_USAGE.md` - Updated documentation
5. ✅ `/TOP_SELLING_ITEM_CHANGES.md` - Updated migration guide

## Notes

- Function and file have been renamed from `getTopSellingItemByMonth` to `getTopSellingItemByDateRange`
- Works with any date range, not just months
- No breaking changes if you update imports
- The route remains the same: `GET /api/v1/reports/top-selling-item`
- Date format must be YYYY-MM-DD (ISO 8601)
- Timezone handling is done server-side
- The response includes a human-readable `dateRange` field for display purposes
