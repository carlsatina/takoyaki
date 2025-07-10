<template>
  <div class="p-3" style="height: 300px">
    <Bar v-if="chartData" :data="chartData" :options="chartOptions" />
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
  PointElement,
  BarElement
} from 'chart.js'
import { Line, Bar } from 'vue-chartjs'

// Register chart.js components
ChartJS.register(
  Title, Tooltip, Legend,
  LineElement, CategoryScale,
  LinearScale, PointElement,
  BarElement
)

// Props (extract to variable!)
const props = defineProps({
  salesData: {
    type: Array,
    required: true
  }
})

// List of 24 hour labels
const hourLabels = Array.from({ length: 24 }, (_, i) =>
  new Date(0, 0, 0, i)
  .toLocaleTimeString('en-US', { hour: 'numeric', hour12: true })
  .replace(/\s/g, '')
  .toLowerCase()
) // ['12am', '1am', ..., '11pm']

// Computed chart data
const chartData = computed(() => {
  if (!Array.isArray(props.salesData) || props.salesData.length === 0) return null

  // Map sales data to an object for quick lookup
  const salesMap = Object.fromEntries(
    props.salesData.map(entry => [entry.saleDate.toLowerCase(), entry.totalRevenue])
  )

  return {
    labels: hourLabels,
    datasets: [
      {
        label: 'Total Sales',
        backgroundColor: '#dc2525',
        borderColor: '#cb0404',
        data: hourLabels.map(hour => salesMap[hour] || 0),
        tension: 0.3,
        // fill: true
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
      text: 'Sales Per Hour'
    }
  }
}
</script>
