<template>
  <pull-to 
    :top-load-method="refresh"
    :top-config="{
        pullText: 'Pull down to refresh',
        triggerText: 'Release to update',
        loadingText: 'Loading...',
        doneText: 'Done',
        failText: 'Failed to refresh',
    }"
  >
    <AccountTop />
    <div class="dashboard-container">
        <div class="report-view shadow">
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

            <!-- Sales Cards -->
            <div class="dashboard mt-3 d-flex flex-row p-3">
                <div class="card shadow" style="border-left: 6px solid #28a745; cursor: pointer;" @click="navigateToSaleItems">
                    <div class="d-flex flex-row mt-2 align-items-center">
                        <div><mdicon name="wallet-outline" size="23" style="color: #28a745;"></mdicon> </div>
                        <div class="value fs-6 ps-1 pe-2 fw-bold">{{netSales}}</div>
                    </div>
                    <div class="info pt-2">
                        <div class="label text-muted" style="font-size: 13px">Sales</div>
                    </div>
                </div>
                <div class="card shadow" style="border-left: 6px solid #6D2E0C">
                    <div class="d-flex flex-row mt-2 align-items-center">
                        <div> <mdicon name="human-cane" size="25" style="color: #6D2E0C"></mdicon></div>
                        <div class="value fs-6 ps-1 pe-2 fw-bold">{{ seniorDiscount }}</div>
                    </div>
                    <div class="info pt-2">
                        <div class="label text-muted" style="font-size: 13px">Senior%</div>
                    </div>
                </div>

                <div class="card shadow" style="border-left: 6px solid #ffc107">
                    <div class="d-flex flex-row mt-2 align-items-center">
                        <div><mdicon name="receipt-text" size="25" style="color: #ffc107;"></mdicon> </div>
                        <div class="value fs-6 ps-1 pe-2 fw-bold">{{ receipts }}</div>
                    </div>
                    <div class="info pt-2">
                        <div class="label text-muted" style="font-size: 13px">Receipts</div>
                    </div>
                </div>

                <div class="card shadow" style="border-left: 6px solid #007bff">
                    <div class="d-flex flex-row mt-2 align-items-center">
                        <div> <mdicon name="finance" size="25" style="color: #007bff"></mdicon></div>
                        <div class="value fs-6 ps-1 pe-2 fw-bold">{{ profit }}</div>
                    </div>
                    <div class="info pt-2">
                        <div class="label text-muted" style="font-size: 13px">Profit</div>
                    </div>
                </div>
            </div>
            <!-- -- Revenue Chart -- -->
            <RevenueChart :salesData="chartSalesData" v-if="chartSalesData != null && salesReport && salesReport.length > 0"/>
        </div>

        <!-- Items sold  -->
        <div class="shadow mt-3" v-if="salesReport && salesReport.length > 0">
        <h6 class="text-center fw-bold pt-1">Sold by Items</h6>
            <div class="" v-for="item in salesReport" :key="item.product_id">
                <div class="solid-line"></div>
                <div class="items-container text-start" @click="router.push('/salesByItem')">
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

        <!-- Sold by Category -->
        <div class="shadow" v-if="salesReport && salesReport.length > 0">
        <h6 class="text-center pt-2 fw-bold pt-1">Category</h6>
            <div class="">
                <div class="solid-line"></div>
                
                <div class="items-container text-start">
                    <div><img src="@/assets/takoyaki-circle.png" width="50"></div>
                    <div class="">
                        Takoyaki
                        <div class="text-muted">
                            x{{stats.Takoyaki.totalSold}} ({{stats.Takoyaki.totalSold * 4}})
                        </div>
                    </div>
                    <div class="d-flex align-items-center fw-bold">₱{{stats.Takoyaki.totalRevenue}} </div>
                </div>
            </div>
            <div class="pb-2">
                <div class="solid-line"></div>
                
                <div class="items-container text-start">
                    <div><img src="@/assets/Buko.png" width="50"></div>
                    <div class="">
                        Buko
                        <div class="text-muted">
                            x{{stats.Buko.totalSold}}
                        </div>
                    </div>
                    <div class="d-flex align-items-center fw-bold">₱{{stats.Buko.totalRevenue}} </div>
                </div>
            </div>
        </div>

        <!-- Sold by Payment Mode -->
        <div class="shadow mt-3" v-if="salesReport && salesReport.length > 0">
        <h6 class="text-center pt-2 fw-bold pt-1">Payment mode</h6>
            <div class="" v-for="item in paymentMode">
                <div class="solid-line"></div>
                <div class="items-container text-start">
                    <div class="ms-1" v-if="item.paymentMode === 'Cash'">
                        <img src="@/assets/cash-peso.png" width="40">
                    </div>
                    <div class="ms-2" v-else>
                        <img src="@/assets/g-cash.png" width="40" v-if="item.paymentMode === 'GCash'">
                        <img src="@/assets/foodpanda.png" width="40" v-else>
                    </div>
                    <div class="mb-2">
                        {{item.paymentMode}} 
                        <div class="text-muted">
                            <span class="me-1">x{{item.transactionCount}}</span>
                        </div>
                    </div>
                    <div class="d-flex align-items-center fw-bold">₱{{item.totalRevenue}} </div>
                </div>
            </div>
        </div>

        <!-- Sold by User -->
        <div class="shadow mt-3" v-if="salesReport && salesReport.length > 0">
        <h6 class="text-center pt-2 fw-bold pt-1">Employees</h6>
            <div class="" v-for="item in userSales">
                <div class="solid-line"></div>
                <div class="items-container text-start">
                    <div class="ms-2">
                        <img src="@/assets/avatar-takoyaki.png" width="30">
                    </div>
                    <div class="mb-2 d-flex align-items-center">
                        {{item.full_name}} 
                    </div>
                    <div class="d-flex align-items-center fw-bold">₱{{item.total_sales}} </div>
                </div>
            </div>
        </div>
        <br>
        <br>
        <br>
        <div class="mt-3" v-if="salesReport && salesReport.length <= 0">
            <div class="d-flex flex-column justify-content-center align-items-center">
            <img src="@/assets/no-data.png" width="80" />
            <br>
            <span class="text-muted">No Sales Data</span>
            </div>
        </div>

        <!-- Loading Modal -->
        <Loading v-if="loading"/>
    </div>
  </pull-to>
</template>
  
<script>
import { ref, computed, onBeforeMount, watchEffect } from 'vue'
import { useRouter } from 'vue-router'
import Loading from '@/components/Loading.vue'
import getSalesReport from '@/composables/reports/getSalesReport'
import getNumberOfReceipts from '@/composables/reports/getNumberOfReceipts'
import getSalesByPaymentMode from '@/composables/reports/getSalesByPaymentMode'
import getSalesByHour from '@/composables/reports/getSalesByhour'
import store from '@/store'
import RevenueChart from '@/components/Chart/RevenueChart.vue'
import getProfile from '@/composables/getProfile'
import {format} from 'date-fns'
import AccountTop from '@/components/Accounts/AccountTop.vue'

import PullTo from 'vue3-pull-to'

export default {
    name: "HomeMobile",
    components: {
        Loading,
        AccountTop,
        RevenueChart,
        PullTo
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
        const receipts = ref(0)
        const netSales = ref(0)
        const paymentMode = ref()
        const profit = ref(0)
        const chartSalesData = ref(null)
        const startDate = ref()
        const endDate = ref()
        const userSales = ref()
        const seniorDiscount = ref(0)
        
        const stats = ref({
            "Buko": 0,
            "Takoyaki": 0
        })

        onBeforeMount(async() => {

            loading.value = true
            const userToken = localStorage.getItem('token')
            if (userToken) {
                store.methods.loginUser(userToken)
                getProfile(userToken)
                .then((data) => {
                    if (data.error.value === null) {
                        store.methods.setUserAdmin(data.response.value.userInfo.is_admin)

                        if (data.response.value.userInfo.is_admin) {
                            router.push('/admin')
                        } else if (data.response.value.userInfo.role === "Guest"){
                            store.methods.setUserGuest(true)
                            router.push('/guest')
                        } else {
                            store.methods.setUserStaff(true)
                            router.push('/')
                        }
                    }
                })
            } else {
                router.push('/login')
            }

            loading.value = false
        })

        const refreshAllData = async () => {
            loading.value = true

            const { response, error } = await getSalesReport(startDate.value, endDate.value, userToken)
            if (error.value === null) {
                netSales.value = response.value.products.reduce((sum, item) => sum + item.totalRevenue, 0)
                profit.value = response.value.products.reduce((sum, item) => sum + item.totalProfit, 0)
                salesReport.value = response.value.products
                userSales.value = response.value.userSales
                seniorDiscount.value = netSales.value - (userSales.value.reduce((sum, item) => sum + item.total_sales, 0))

                if (salesReport.value.length > 0) {
                    updateSales()
                }

                salesReport.value = response.value.products.slice(0, 3)
                receipts.value = response.value.totalReceipts
            }

            // Hourly Sales
            const hourly = await getSalesByHour(startDate.value, endDate.value, userToken)
            if (hourly.error.value === null) {
                chartSalesData.value = hourly.response.value
            }

            const payment = await getSalesByPaymentMode(startDate.value, endDate.value, userToken)
            if (payment.error.value === null) {
                paymentMode.value = payment.response.value
            }

            loading.value = false
        }

        const updateSales = () => {
            salesReport.value.forEach(product => {
                if (!stats.value[product.category]) {
                    stats.value[product.category] = {
                        totalSold: 0,
                        totalRevenue: 0
                    };
                }
                
                stats.value[product.category].totalSold += product.totalSold;
                stats.value[product.category].totalRevenue += product.totalRevenue;
            });
        }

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
        
        watchEffect(async() => {
            startDate.value= currentDate.value
            if (viewMode.value === 'daily') {
                Object.keys(stats.value).forEach(key => {
                    stats.value[key] = 0;
                });
                if (startDate.value) {
                    startDate.value = startDate.value.toISOString().split('T')[0]
                    endDate.value = startDate.value
                }
                
                refreshAllData()
            }

            let start, end

            if (viewMode.value === 'weekly') {
                startDate.value = currentDate.value
                startDate.value.setDate(currentDate.value.getDate() - currentDate.value.getDay()) // Sunday
                endDate.value = new Date(startDate.value)
                endDate.value.setDate(startDate.value.getDate() + 6)

                refreshAllData()
            }

            if (viewMode.value === 'monthly') {
                startDate.value = new Date(currentDate.value.getFullYear(), currentDate.value.getMonth(), 1)
                endDate.value = new Date(currentDate.value.getFullYear(), currentDate.value.getMonth() + 1, 0)
                
                refreshAllData()

            }

        })

        const refresh = (loaded) => {
            setTimeout(() => {
                refreshAllData()
                loaded('done')
            }, 500)
        }

        const navigateToSaleItems = () => {
            // Format dates to ISO string format (YYYY-MM-DD)
            let start = startDate.value
            let end = endDate.value
            
            // Convert Date objects to string format if needed
            if (start instanceof Date) {
                start = start.toISOString().split('T')[0]
            }
            if (end instanceof Date) {
                end = end.toISOString().split('T')[0]
            }
            
            router.push({ 
                path: '/listSaleItems', 
                query: { 
                    startDate: start, 
                    endDate: end 
                } 
            })
        }

        return {
            formattedRange,
            nextPeriod,
            prevPeriod,
            viewOptions,
            viewMode,
            loading,
            salesReport,
            receipts,
            netSales,
            stats,
            paymentMode,
            profit,
            router,
            chartSalesData,
            refreshAllData,
            userSales,
            refresh,
            navigateToSaleItems,
            seniorDiscount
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
    gap: 30px;
    margin-bottom: 10px;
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
