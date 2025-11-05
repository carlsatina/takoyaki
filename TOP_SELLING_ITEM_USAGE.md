# Top Selling Item by Date Range - API Documentation

## Overview
This API endpoint returns the top selling item for a specific date range, along with all products sorted by quantity sold.

## Backend Implementation

### Controller: `reportsController.ts`
**Function:** `getTopSellingItemByDateRange`

**Parameters:**
- `startDate` (query param): Start date in YYYY-MM-DD format (e.g., "2024-11-01")
- `endDate` (query param): End date in YYYY-MM-DD format (e.g., "2024-11-30")

**Response:**
```json
{
  "startDate": "2024-11-01",
  "endDate": "2024-11-30",
  "dateRange": "Nov 01, 2024 - Nov 30, 2024",
  "totalDays": 30,
  "topSellingItem": {
    "productId": "uuid",
    "productName": "Takoyaki 4pcs",
    "totalQuantity": 150,
    "totalRevenue": 15000,
    "orderCount": 75,
    "category": "Takoyaki"
  },
  "allProducts": [
    {
      "productId": "uuid",
      "productName": "Takoyaki 4pcs",
      "totalQuantity": 150,
      "totalRevenue": 15000,
      "orderCount": 75,
      "category": "Takoyaki"
    },
    {
      "productId": "uuid",
      "productName": "Buko Juice",
      "totalQuantity": 120,
      "totalRevenue": 3600,
      "orderCount": 120,
      "category": "Buko"
    }
  ]
}
```

### Route: `reports.ts`
**Endpoint:** `GET /api/v1/reports/top-selling-item`

**Authentication:** Required (Bearer token)

**Query Parameters:**
- `startDate`: Required (YYYY-MM-DD format)
- `endDate`: Required (YYYY-MM-DD format)

**Example Request:**
```
GET /api/v1/reports/top-selling-item?startDate=2024-11-01&endDate=2024-11-30
Authorization: Bearer <token>
```

## Frontend Implementation

### Composable: `getTopSellingItemByDateRange.js`

**Location:** `/frontend/src/composables/reports/getTopSellingItemByDateRange.js`

**Usage:**
```javascript
import getTopSellingItemByDateRange from '@/composables/reports/getTopSellingItemByDateRange'

// In your component setup
const fetchTopSelling = async () => {
  const token = localStorage.getItem('token')
  const startDate = '2024-11-01'
  const endDate = '2024-11-30'
  
  const { response, error } = await getTopSellingItemByDateRange(startDate, endDate, token)
  
  if (error.value === null) {
    console.log('Date Range:', response.value.dateRange)
    console.log('Top Selling Item:', response.value.topSellingItem)
    console.log('All Products:', response.value.allProducts)
  } else {
    console.error('Error:', error.value)
  }
}
```

## Vue Component Example

```vue
<template>
  <div class="top-selling-container">
    <h3>Top Selling Item - {{ monthName }} {{ year }}</h3>
    
    <!-- Month/Year Selector -->
    <div class="date-selector">
      <select v-model="selectedMonth">
        <option v-for="m in 12" :key="m" :value="m">
          {{ getMonthName(m) }}
        </option>
      </select>
      <select v-model="selectedYear">
        <option v-for="y in years" :key="y" :value="y">
          {{ y }}
        </option>
      </select>
      <button @click="fetchData">Load</button>
    </div>

    <!-- Top Selling Item Card -->
    <div v-if="topSellingItem" class="top-item-card">
      <div class="trophy-icon">🏆</div>
      <h4>{{ topSellingItem.productName }}</h4>
      <div class="stats">
        <div class="stat">
          <span class="label">Quantity Sold</span>
          <span class="value">{{ topSellingItem.totalQuantity }}</span>
        </div>
        <div class="stat">
          <span class="label">Revenue</span>
          <span class="value">₱{{ topSellingItem.totalRevenue.toLocaleString() }}</span>
        </div>
        <div class="stat">
          <span class="label">Orders</span>
          <span class="value">{{ topSellingItem.orderCount }}</span>
        </div>
      </div>
    </div>

    <!-- All Products List -->
    <div class="products-list">
      <h5>All Products (Ranked)</h5>
      <div v-for="(product, index) in allProducts" :key="product.productId" 
           class="product-item">
        <span class="rank">#{{ index + 1 }}</span>
        <span class="name">{{ product.productName }}</span>
        <span class="quantity">{{ product.totalQuantity }} sold</span>
        <span class="revenue">₱{{ product.totalRevenue.toLocaleString() }}</span>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="loading">Loading...</div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import getTopSellingItemByDateRange from '@/composables/reports/getTopSellingItemByDateRange'

export default {
  name: 'TopSellingItem',
  setup() {
    const selectedMonth = ref(new Date().getMonth() + 1)
    const selectedYear = ref(new Date().getFullYear())
    const topSellingItem = ref(null)
    const allProducts = ref([])
    const loading = ref(false)
    const token = localStorage.getItem('token')

    const years = computed(() => {
      const currentYear = new Date().getFullYear()
      return Array.from({ length: 5 }, (_, i) => currentYear - i)
    })

    const monthName = computed(() => {
      return new Date(selectedYear.value, selectedMonth.value - 1).toLocaleString('default', { month: 'long' })
    })

    const getMonthName = (month) => {
      return new Date(2024, month - 1).toLocaleString('default', { month: 'long' })
    }

    const fetchData = async () => {
      loading.value = true
      
      // Convert month/year to date range
      const startDate = `${selectedYear.value}-${String(selectedMonth.value).padStart(2, '0')}-01`
      const lastDay = new Date(selectedYear.value, selectedMonth.value, 0).getDate()
      const endDate = `${selectedYear.value}-${String(selectedMonth.value).padStart(2, '0')}-${lastDay}`
      
      const { response, error } = await getTopSellingItemByDateRange(
        startDate,
        endDate,
        token
      )

      if (error.value === null) {
        topSellingItem.value = response.value.topSellingItem
        allProducts.value = response.value.allProducts
      } else {
        console.error('Error fetching top selling item:', error.value)
      }

      loading.value = false
    }

    onMounted(() => {
      fetchData()
    })

    return {
      selectedMonth,
      selectedYear,
      topSellingItem,
      allProducts,
      loading,
      years,
      monthName,
      getMonthName,
      fetchData
    }
  }
}
</script>

<style scoped>
.top-selling-container {
  padding: 20px;
}

.date-selector {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}

.date-selector select {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
}

.date-selector button {
  padding: 8px 20px;
  background: #007bff;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
}

.top-item-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 30px;
  border-radius: 16px;
  text-align: center;
  margin-bottom: 30px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
}

.trophy-icon {
  font-size: 60px;
  margin-bottom: 10px;
}

.top-item-card h4 {
  font-size: 28px;
  margin-bottom: 20px;
}

.stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  margin-top: 20px;
}

.stat {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.stat .label {
  font-size: 12px;
  opacity: 0.9;
  text-transform: uppercase;
}

.stat .value {
  font-size: 24px;
  font-weight: 700;
}

.products-list {
  background: white;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.products-list h5 {
  margin-bottom: 15px;
  color: #333;
}

.product-item {
  display: grid;
  grid-template-columns: 40px 1fr 120px 120px;
  gap: 10px;
  padding: 12px;
  border-bottom: 1px solid #eee;
  align-items: center;
}

.product-item:last-child {
  border-bottom: none;
}

.rank {
  font-weight: 700;
  color: #667eea;
}

.name {
  font-weight: 500;
}

.quantity {
  color: #666;
  font-size: 14px;
}

.revenue {
  font-weight: 600;
  color: #28a745;
  text-align: right;
}

.loading {
  text-align: center;
  padding: 40px;
  color: #666;
}

@media (max-width: 768px) {
  .stats {
    grid-template-columns: 1fr;
  }

  .product-item {
    grid-template-columns: 30px 1fr;
    gap: 8px;
  }

  .quantity,
  .revenue {
    grid-column: 2;
    text-align: left;
  }
}
</style>
```

## Use Cases

### 1. Dashboard Widget
Display the current month's top selling item on the admin dashboard.

### 2. Monthly Reports
Generate monthly sales reports showing top performers.

### 3. Inventory Planning
Use historical data to predict which items to stock more of.

### 4. Performance Tracking
Compare top selling items across different months.

### 5. Staff Incentives
Reward staff based on sales of specific items.

## API Features

✅ **Month-based filtering** - Get data for any specific month
✅ **Complete product ranking** - Returns all products sorted by sales
✅ **Multiple metrics** - Quantity, revenue, and order count
✅ **Category information** - Includes product category
✅ **Month name** - Returns human-readable month name
✅ **Error handling** - Validates month and year parameters

## Error Responses

**Missing Parameters:**
```json
{
  "error": "Month and year are required"
}
```

**Invalid Month:**
```json
{
  "error": "Month must be between 1 and 12"
}
```

**Server Error:**
```json
{
  "error": "Failed to fetch top selling item"
}
```

## Testing

### Test with cURL:
```bash
curl -X GET "http://localhost:5000/api/v1/reports/top-selling-item?month=11&year=2024" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Test in Browser Console:
```javascript
const token = localStorage.getItem('token')
const response = await fetch(
  'http://localhost:5000/api/v1/reports/top-selling-item?month=11&year=2024',
  {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  }
)
const data = await response.json()
console.log(data)
```

## Notes

- The endpoint requires authentication
- Month parameter is 1-indexed (1 = January, 12 = December)
- Returns `null` for `topSellingItem` if no sales in that month
- All products are sorted by `totalQuantity` in descending order
- Revenue is calculated as `quantity * unit_price`
- The pre-existing TypeScript error about `getSales.js` is unrelated to this implementation
