<template>
    <div class="dashboard-container">
      <!-- View Selector -->
      <div class="view-selector">
        <label v-for="option in viewOptions" :key="option.value">
          <input class="form-check-input"
            type="radio"
            :value="option.value"
            v-model="viewMode"
          />
          {{ option.label }}
        </label>
      </div>
  
      <!-- Date Navigation -->
      <div class="date-nav">
        <!-- <button @click="prevPeriod">◀ Back</button> -->
        <button type="submit" class="btn shadow-sm" @click="prevPeriod"><mdicon name="chevron-double-left"></mdicon></button>

        <span class="date-label">{{ formattedRange }}</span>
        <button type="submit" class="btn shadow-sm" @click="nextPeriod"><mdicon name="chevron-double-right"></mdicon></button>
        <!-- <button @click="nextPeriod">Forward ▶</button> -->
      </div>
  
      <!-- Sales Cards -->
      <div class="dashboard">
        <div
          v-for="(card, index) in aggregatedCards"
          :key="index"
          class="card"
          :style="{ borderLeft: `6px solid ${card.color}` }"
        >
          <div class="icon" :style="{ color: card.color }">
            <mdicon :name="card.icon" size="40"></mdicon>
          </div>
          <div class="info">
            <div class="label">{{ card.label }}</div>
            <div class="value">{{ card.value.toLocaleString() }}</div>
          </div>
        </div>
      </div>
    </div>
  </template>
  
  <script setup>
  import { ref, computed } from 'vue'
  
  // Sample data
  const salesData = [
    // 5 days of data
    { date: '2025-06-14', label: 'Revenue', value: 120000, icon: 'currency-usd', color: '#28a745' },
    { date: '2025-06-14', label: 'Profit', value: 30000, icon: 'finance', color: '#007bff' },
    { date: '2025-06-14', label: 'Receipts', value: 1200, icon: 'receipt-text', color: '#ffc107' },
    { date: '2025-06-15', label: 'Revenue', value: 125000, icon: 'currency-usd', color: '#28a745' },
    { date: '2025-06-15', label: 'Profit', value: 32000, icon: 'finance', color: '#007bff' },
    { date: '2025-06-15', label: 'Receipts', value: 1250, icon: 'receipt-text', color: '#ffc107' },
    { date: '2025-06-16', label: 'Revenue', value: 130000, icon: 'currency-usd', color: '#28a745' },
    { date: '2025-06-16', label: 'Profit', value: 35000, icon: 'finance', color: '#007bff' },
    { date: '2025-06-16', label: 'Receipts', value: 1300, icon: 'receipt-text', color: '#ffc107' },
    { date: '2025-06-17', label: 'Revenue', value: 140000, icon: 'currency-usd', color: '#28a745' },
    { date: '2025-06-17', label: 'Profit', value: 37000, icon: 'finance', color: '#007bff' },
    { date: '2025-06-17', label: 'Receipts', value: 1400, icon: 'receipt-text', color: '#ffc107' },
    { date: '2025-06-18', label: 'Revenue', value: 150000, icon: 'currency-usd', color: '#28a745' },
    { date: '2025-06-18', label: 'Profit', value: 40000, icon: 'finance', color: '#007bff' },
    { date: '2025-06-18', label: 'Receipts', value: 1500, icon: 'receipt-text', color: '#ffc107' },
  ]
  
  const viewOptions = [
    { label: 'Daily', value: 'daily' },
    { label: 'Weekly', value: 'weekly' },
    { label: 'Monthly', value: 'monthly' },
  ]
  
  const currentDate = ref(new Date())
  const viewMode = ref('daily')
  
  function formatDate(date) {
    return date.toISOString().split('T')[0]
  }
  
  function prevPeriod() {
    const d = new Date(currentDate.value)
    if (viewMode.value === 'daily') d.setDate(d.getDate() - 1)
    if (viewMode.value === 'weekly') d.setDate(d.getDate() - 7)
    if (viewMode.value === 'monthly') d.setMonth(d.getMonth() - 1)
    currentDate.value = new Date(d)
  }
  
  function nextPeriod() {
    const d = new Date(currentDate.value)
    if (viewMode.value === 'daily') d.setDate(d.getDate() + 1)
    if (viewMode.value === 'weekly') d.setDate(d.getDate() + 7)
    if (viewMode.value === 'monthly') d.setMonth(d.getMonth() + 1)
    currentDate.value = new Date(d)
  }
  
  const formattedRange = computed(() => {
    const d = new Date(currentDate.value)
  
    if (viewMode.value === 'daily') {
      return d.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' })
    }
  
    if (viewMode.value === 'weekly') {
      const start = new Date(d)
      const end = new Date(d)
      start.setDate(d.getDate() - d.getDay()) // Sunday
      end.setDate(start.getDate() + 6) // Saturday
      return `${start.toLocaleDateString()} – ${end.toLocaleDateString()}`
    }
  
    if (viewMode.value === 'monthly') {
      return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long' })
    }
  })
  
  const aggregatedCards = computed(() => {
    const d = new Date(currentDate.value)
    let start, end
  
    if (viewMode.value === 'daily') {
      const target = formatDate(d)
      return salesData.filter(e => e.date === target)
    }
  
    if (viewMode.value === 'weekly') {
      start = new Date(d)
      start.setDate(d.getDate() - d.getDay()) // Sunday
      end = new Date(start)
      end.setDate(start.getDate() + 6)
    }
  
    if (viewMode.value === 'monthly') {
      start = new Date(d.getFullYear(), d.getMonth(), 1)
      end = new Date(d.getFullYear(), d.getMonth() + 1, 0)
    }
  
    // Aggregate values by label
    const resultMap = new Map()
    for (const entry of salesData) {
      const entryDate = new Date(entry.date)
      if (entryDate >= start && entryDate <= end) {
        const key = entry.label
        if (!resultMap.has(key)) {
          resultMap.set(key, { ...entry, value: 0 })
        }
        resultMap.get(key).value += entry.value
      }
    }
    return Array.from(resultMap.values())
  })
  </script>
  
  <style scoped>
  
  .dashboard-container {
    padding: 20px;
    font-family: Arial, sans-serif;
  }
  
  .view-selector {
    display: flex;
    gap: 12px;
    margin-bottom: 16px;
    justify-content: center;
  }
  
  .view-selector label {
    font-size: 14px;
    cursor: pointer;
  }
  
  .date-nav {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 16px;
    margin-bottom: 20px;
  }
  
  .date-nav button {
    padding: 8px 12px;
    font-size: 14px;
    cursor: pointer;
  }
  
  .date-label {
    font-weight: bold;
    font-size: 16px;
  }
  
  .dashboard {
    display: flex;
    gap: 16px;
    flex-wrap: wrap;
    justify-content: center;
  }
  
  .card {
    display: flex;
    align-items: center;
    background: #fff;
    padding: 16px;
    border-radius: 8px;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
    min-width: 220px;
    flex: 1;
    max-width: 300px;
  }
  
  .icon {
    font-size: 32px;
    margin-right: 16px;
  }
  
  .info .label {
    font-size: 14px;
    color: #666;
  }
  
  .info .value {
    font-size: 20px;
    font-weight: bold;
    color: #333;
  }
  </style>
  