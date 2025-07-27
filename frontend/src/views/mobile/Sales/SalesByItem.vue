<template>
    <div class="dashboard-container">
        <div class="row">
            <div class="col-md-1"></div>
            <div class="col-md-10  d-flex flex-row justify-content-between align-items-center">
                <div class="d-flex flex-row justify-content-start align-items-center">
                    <mdicon name="arrow-left" @click="router.go(-1)" size="30"/>
                    <span class="ms-3 fw-bold">Sold By Items</span>
                </div>
            </div>
            <div class="col-md-1"></div>
        </div>
        <hr>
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
        <button type="submit" class="btn shadow-sm" @click="prevPeriod"><mdicon name="chevron-left"></mdicon></button>

        <span class="date-label">{{ formattedRange }}</span>
        <button type="submit" class="btn shadow-sm" @click="nextPeriod"><mdicon name="chevron-right"></mdicon></button>
        <!-- <button @click="nextPeriod">Forward ▶</button> -->
      </div>

        <div class="shadow mt-3" v-if="salesReport && salesReport.products.length > 0"></div>
            <!-- Items sold  -->
            <div class="shadow" v-if="salesReport && salesReport.products.length > 0">
                <div class="" v-for="item in salesReport.products" :key="item.productId">
                    <div class="solid-line"></div>
                    <div class="items-container text-start">
                        <div v-if="item.category === 'Takoyaki'">
                            <img src="@/assets/takoyaki-circle.png" width="50">
                        </div>
                        <div v-else>
                            <img src="@/assets/Buko.png" width="50">
                        </div>
                        <div class="">
                            {{item.name}} 
                            <div class="text-muted" v-if="item.category === 'Takoyaki'">
                                <span class="me-1">₱{{item.price}}</span>x{{item.totalSold}} ({{item.totalSold * 4}})
                            </div>
                            <div class="text-muted" v-else>
                                <span class="me-1">₱{{item.price}}</span>x{{item.totalSold}}
                            </div>
                        </div>
                        <div class="d-flex align-items-center fw-bold">₱ {{item.price * item.totalSold}} </div>
                    </div>
                </div>
            </div>

        <br>
        <br>
        <br>
        <div class="mt-3" v-if="salesReport && salesReport.products.length <= 0">
            <div class="d-flex flex-column justify-content-center align-items-center">
            <img src="@/assets/no-data.png" width="80" />
            <br>
            <span class="text-muted">No Sales Data</span>
            </div>
        </div>
        <!-- Loading Modal -->
        <Loading v-if="loading"/>
    </div>
</template>
  
<script>
import { ref, computed, onBeforeMount, watchEffect } from 'vue'
import { useRouter } from 'vue-router'
import Loading from '@/components/Loading.vue'
import getSalesReport from '@/composables/reports/getSalesReport'
import store from '@/store'

export default {
    name: "SalesByItemMobile",
    components: {
        Loading
    },
    setup() {
        
        const viewOptions = [
            { label: 'Daily', value: 'daily' },
            { label: 'Weekly', value: 'weekly' },
            { label: 'Monthly', value: 'monthly' },
        ]
        
        const router = useRouter()
        const currentDate = ref(new Date())
        const viewMode = ref('daily')
        const salesReport = ref(null)
        const loading = ref(false)
        const userToken = localStorage.getItem('token')
        
        const stats = ref({
            "Buko": 0,
            "Takoyaki": 0
        })


        onBeforeMount(async() => {

            if (!store.state.isUserLoggedIn) {
                router.push('/login')
            }

            loading.value = true
            // const st = new Date(currentDate.value)
            // st.setDate(st.getDate() - 1)

            // const { response, error } = await getSalesReport(st, st, userToken)
            // if (error.value === null) {
            //     salesReport.value = response.value
            // }
            loading.value = false
        })

        watchEffect(async() => {
            const d = new Date(currentDate.value)
            if (viewMode.value === 'daily') {
                Object.keys(stats.value).forEach(key => {
                    stats.value[key] = 0;
                });
                const target = d.toISOString().split('T')[0]
                const { response, error } = await getSalesReport(target, target, userToken)
                if (error.value === null) {
                    salesReport.value = response.value
                }
            }

            let start, end

            if (viewMode.value === 'weekly') {
                start = new Date(d)
                start.setDate(d.getDate() - d.getDay()) // Sunday
                end = new Date(start)
                end.setDate(start.getDate() + 6)

                const { response, error } = await getSalesReport(start, end, userToken)
                if (error.value === null) {
                    salesReport.value = response.value

                }

            }

            if (viewMode.value === 'monthly') {
                start = new Date(d.getFullYear(), d.getMonth(), 1)
                end = new Date(d.getFullYear(), d.getMonth() + 1, 0)
                
                const { response, error } = await getSalesReport(start, end, userToken)
                if (error.value === null) {
                    salesReport.value = response.value

                }

            }

        })

        const formatDate = (date) => {
            return date.toISOString().split('T')[0]
        }
        
        const prevPeriod = () => {
            const d = new Date(currentDate.value)
            if (viewMode.value === 'daily') d.setDate(d.getDate() - 1)
            if (viewMode.value === 'weekly') d.setDate(d.getDate() - 7)
            if (viewMode.value === 'monthly') d.setMonth(d.getMonth() - 1)
            currentDate.value = new Date(d)
        }
        
        const nextPeriod = () => {
            const d = new Date(currentDate.value)
            if (viewMode.value === 'daily') d.setDate(d.getDate() + 1)
            if (viewMode.value === 'weekly') d.setDate(d.getDate() + 7)
            if (viewMode.value === 'monthly') d.setMonth(d.getMonth() + 1)
            currentDate.value = new Date(d)
        }
        
        const formattedRange = computed(() => {
            const d = new Date(currentDate.value)

            if (viewMode.value === 'daily') {
                const f = formatDate(d)
                return f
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
        

        return {
            formattedRange,
            nextPeriod,
            prevPeriod,
            viewOptions,
            viewMode,
            loading,
            salesReport,
            router

        }
    }
}
</script>
  
<style scoped>

@media (max-width: 768px) {
  .dashboard-container {
    font-family: 'Helvetica', sans-serif;
    font-size: 14px;
  }

  .view-selector label,
  .date-label,
  .card .value,
  .card .label,
  .items-container {
    font-family: 'Helvetica Neue', sans-serif;
    font-size: 13px;
  }

  .items-container {
    grid-template-columns: 25% 50% 25%;
  }

  .dashboard {
    flex-direction: column;
    gap: 10px;
  }
}
.sales-container {
    display: grid;
    grid-template-columns: 33% 33% 33%;
}
.items-container {
    display: grid;
    grid-template-columns: 20% 60% 20%;
    justify-content:start;
}

.dashboard-container {
    padding: 20px;
    height: 80vh;
    font-family: Arial, sans-serif;
}

.view-selector {
    display: flex;
    gap: 25px;
    margin-bottom: 6px;
    justify-content: center;
}

.view-selector label {
    font-size: 12px;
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
    gap: 5px;
    flex-wrap: wrap;
    justify-content: center;
}

.card {
    display: flex;
    align-items: center;
    background: #fff;
    padding: 5px;
    border-radius: 8px;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
    flex: 1;
}

.solid-line {
  border-top: 1px solid #e0e0e0; /* Adjust color as needed */
  margin: 2px 0; /* Adjust spacing as needed */
  width: 100%;
}

</style>
