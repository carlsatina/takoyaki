<template>
  <div style="height: 300px">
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

// console.log("sales data in : ", salesData.value)
// Computed chart data
const chartData = computed(() => {
  if (!Array.isArray(props.salesData) || props.salesData.length === 0) return null

  return {
    labels: props.salesData.map(entry => entry.saleDate),
    datasets: [
      {
        label: 'Total Sales',
        backgroundColor: '#dc2525',
        borderColor: '#cb0404',
        data: props.salesData.map(entry => entry.totalRevenue),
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
      text: 'Sales Per Hour'
    }
  }
}
</script>
