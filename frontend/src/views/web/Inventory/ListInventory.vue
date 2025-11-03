<template>
    <AccountTop />
    <div class="card border-0 home-container">
        <!-- New UI starts here -->
        <div class="card-body home-inner">

            <div class="card-title">
                <div class="d-flex align-items-center mb-2">
                    <button class="btn btn-outline-secondary btn-sm me-3" @click="router.back()" style="display: flex; align-items: center;">
                        <mdicon name="arrow-left" size="20"/>
                    </button>
                    <h4 class="mb-0 fw-bold">Inventory Lists</h4>
                </div>
                <div class="row p-1">
                    <hr>
                    <div class="col-md-1"></div>
                    <div class="col-md-10">
                        
                        <div class="mb-2 d-flex justify-content-between">
                            <TableTopMenu
                            :itemsPerPage="itemsPerPage"
                            :searchQuery="searchQuery"
                            @update-search="searchQuery = $event"
                            @update-items="itemsPerPage = $event"
                            />
                        </div>
                        <table class="table tight-table">
                            <thead class="thead-dark">
                                <tr>
                                    <th style="width: 40%;">Inventory Item</th>
                                    <th class="text-center">Stock</th>
                                    <th class="text-center">Low Level</th>
                                </tr>
                            </thead>
                            <tbody >
                                <tr v-for="item in paginatedData" :key="item.id">

                                    <td>{{item.name}}</td>
                                    <td class="text-center">{{formatNumber(item.current_stock)}}</td>
                                    <td class="text-center">{{item.low_stock_level}}</td>
                                </tr>
                            </tbody>
                        </table>
                        
                        <!-- pagination part -->
                        <Pagination
                            :currentPage="currentPage"
                            :itemsPerPage="itemsPerPage"
                            :numberOfEntries="filteredInventory?.length || 0"
                            :totalPages="totalPages"
                            @update-page="currentPage = $event"
                        />
                    </div>
                    <div class="col-md-1"></div>
                </div>
            </div>
        </div>
        <!-- New UI ends here -->

        <!-- Loading Modal -->
        <Loading v-if="loading"/>
    </div>

    <!-- <div v-else>
        loading...
    </div> -->
</template>

<script>
import { ref, provide, onBeforeMount, watch, computed } from 'vue'
import { useRouter } from 'vue-router'
import Modal from '@/components/Modal.vue'
import Loading from '@/components/Loading.vue'
import getAllInventory from '@/composables/inventory/getAllInventory'
import store from '@/store'
import Pagination from '@/components/Table/Pagination.vue'
import TableTopMenu from '@/components/Table/TableTopMenu.vue'
import AccountTop from '@/components/Accounts/AccountTop.vue'

export default {
    name: "ListInventoryWeb",
    components: {
        Loading,
        Pagination,
        TableTopMenu,
        AccountTop
    },
    setup() {
        const router = useRouter()
        const loading = ref(false)
        const user = ref(null)
        const listInventory = ref();

        const userToken = localStorage.getItem('token')
        const searchQuery = ref('')
        const currentPage = ref(1)
        const itemsPerPage = ref(10)

        if (!userToken) {
            router.push('/login')
        }

        provide('store', store)

        onBeforeMount(async() => {
            if (!store.state.isUserLoggedIn) {
                router.push('/login')
            }

            loading.value = true
            const { response, error } = await getAllInventory(userToken)
            if (error.value === null) {
                listInventory.value = response.value
            }
            loading.value = false
        })

        const formatNumber = (value) => {
            if (parseInt(value) == 0) {
                return "-"
            } else {
                return parseFloat(value).toFixed(3)
            }
        }

        // Reset to first page when itemsPerPage changes
        watch(itemsPerPage, () => {
            currentPage.value = 1
        })
        const paginatedData = computed(() => {
            const start = (currentPage.value - 1) * itemsPerPage.value
            const end = start + itemsPerPage.value

            return filteredInventory.value?.slice(start, end) || []
        })

        const totalPages = computed(() => {
            return Math.ceil((listInventory.value?.length || 0) / itemsPerPage.value)
        })
        
        // Search Implementation
        const filteredInventory = computed(() => {
            
            if (!listInventory.value) return []
            if (!searchQuery.value) return listInventory.value

            const query = searchQuery.value.toLowerCase();
            return listInventory.value.filter(inventory =>
                (inventory.name || '').toLowerCase().includes(query)
            );
        })

        return {
            router,
            loading,
            user,
            listInventory,
            formatNumber,
            itemsPerPage,
            currentPage,
            totalPages,
            searchQuery,
            paginatedData,
            filteredInventory
        }
    }
}
</script>

<style scoped>

select,
select option {
  font-size: 13px;
}

@media (max-width: 768px) {
    select,
    select option {
    font-size: 13px;
    }
  .home-container {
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
.tight-table {
    font-size: 13px;
}

.tight-table th,
.tight-table td {
    padding: 0.3rem 0.5rem; /* reduce vertical and horizontal spacing */
    vertical-align: middle;
}

.tight-table ul {
    padding-left: 1rem;
    margin: 0;
}

.tight-table li {
    margin: 0;
    padding: 0;
}
:deep(.dataTable.table tbody tr) {
  height: 24px !important;
  line-height: 1 !important;
}

:deep(.dataTable.table td),
:deep(.dataTable.table th) {
  font-size: 13px !important;
}

.suggestions {
    padding: 3px;
    border-radius: 5px;
    cursor: pointer;
    transition: .2s all;
}

.suggestions:hover{
    transform: scale(1.2)
}

.service-info {
    font-size: 14px;
}
.contact-info {
    font-size: 14px
}
.service-label {
    font-size: 12px;
}

.service-value {
    font-size: 14px;
}
.addr {
    white-space: nowrap;
    width: calc(100% - 20px);
    overflow: hidden;
    text-overflow: ellipsis;
}.serv {
    white-space: nowrap;
    width: 300px;
    overflow: hidden;
    text-overflow: ellipsis;
}

.persons {
    display: grid;
    grid-template-columns: 100px 1fr 50px;
    justify-content: space-between;
    gap: 1rem;
    align-items: center;
}

.service-table:hover {
    background-color: #F1F0E8;
}

.home-container {
    height: 90vh;
    overflow: scroll;
}

.home-inner {
    height: 90vh;
    font-family: Arial, Helvetica, sans-serif;
}

.popular-services-container::-webkit-scrollbar {
    display: none;
}

.fade-enter-active,
.fade-leave-active {
    transition: all 0.6s ease;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}
</style>