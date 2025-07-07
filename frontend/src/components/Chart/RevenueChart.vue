<template>
  <div style="height: 300px">
    <Line v-if="chartData" :data="chartData" :options="chartOptions" />
  </div>
</template>

<script setup>
import { computed } from 'vue'
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement
} from 'chart.js'
import { Line } from 'vue-chartjs'

// Register chart.js components
ChartJS.register(
  Title, Tooltip, Legend,
  LineElement, CategoryScale,
  LinearScale, PointElement
)

// Props
defineProps({
  salesData: {
    type: Array,
    required: true
  }
})

// Computed chart data
const chartData = computed(() => {
  if (!Array.isArray(salesData) || salesData.length === 0) return null

  return {
    labels: salesData.map(entry => entry.saleDate),
    datasets: [
      {
        label: 'Total Revenue',
        backgroundColor: '#007bff88',
        borderColor: '#007bff',
        data: salesData.map(entry => entry.totalRevenue),
        tension: 0.3,
        fill: true
      }
    ]
  }
})

// Chart options
const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { position: 'top' },
    title: {
      display: true,
      text: 'Revenue Per Hour'
    }
  }
}
</script>
