<template>
    <div class="card border-0 view-container">
        <!-- New UI starts here -->
        <div>
            <div class="container">
                <div class="row p-2">
                    <div class="col-sm-2 card m-3 ripple" @click="handleClick(item)" v-for="item in productLists" :key="item.product_id" :class="item.category==='Buko' ? 'bg-light' : 'bg-danger'">
                        <div class="card-body">
                            <h5 class="card-title">{{item.product_name}}</h5>
                            <p class="text-muted">₱{{item.sell_price}}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <div>
            <div class="container">
                <div class="row p-2">
                    <div class="col-sm-11 bg-light m-3 border rounded">
                        <div class="card-body">
                            <h5 class="card-title">Items</h5>
                            <div class="row" v-for="sold in salesInfo" :key="sold.product_id">
                                <div class="col-sm-10">{{sold.product_name}} &ensp; x{{sold.sold}}</div>
                                <div class="col-sm-2 text-danger" @click="deleteItem(sold)"><mdicon name="trash-can-outline" size="20"/></div>
                            </div>
                            <hr>
                            <div class="fw-bold text-success">
                                <h2>Total: ₱{{total}}</h2>
                            </div>
                            <hr>
                            <div class="row">
                                <div class="col-sm-6">
                                    <span style="font-size: 12px; text-align: left;">Payment Mode</span>
                                    <div class="input-group mt-1" >
                                        <select class="form-select form-select service-form">
                                            <option value="Cash" selected>Cash</option>
                                            <option value="GCash">G-Cash</option>
                                            <option value="FoodPanda">Food Panda</option>
                                        </select>
                                    </div>
                                </div>
                                <div class="col-sm-6">
                                    <span style="font-size: 12px; text-align: left;">Cash Paid</span>
                                    <input type="number" class="form-control" placeholder="" v-model="cashPaid" @input="calculateChange"/>
                                </div>
                                <p></p>
                                <div class="col-sm-6 text-dark">
                                    <h3>Change: ₱{{change}}</h3>
                                </div>
                            </div>
                            <div class="row mt-5">
                                <button type="submit" class="btn btn-primary shadow-sm w-100">Submit</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <!-- New UI ends here -->

        <!-- Loading Modal -->
        <Loading v-if="loading"/>
    </div>

</template>

<script>
import { ref, provide, onBeforeMount } from 'vue'
import { useRouter } from 'vue-router'
import Modal from '@/components/Modal.vue'
import Loading from '@/components/Loading.vue'
import getProfile from '@/composables/getProfile'
import getAllProduct from '@/composables/products/getAllProduct'
import store from '@/store'

export default {
    name: "SalesWeb",
    components: {
        Loading
    },
    setup() {
        const router = useRouter()
        const loading = ref(false)
        const user = ref(null)
        const productLists = ref({});
        const userToken = localStorage.getItem('token')
        const salesInfo = ref({})
        const total = ref(0)
        const cashPaid = ref(0)
        const change = ref(0)

        onBeforeMount(async() => {
            if (!store.state.isUserLoggedIn) {
                router.push('/login')
            }

            loading.value = true
            const { response, error } = await getAllProduct(userToken)
            if (error.value === null) {
                productLists.value = response.value
            }
            loading.value = false
        })

        const deleteItem = (param) => {
            let id = param.product_id
            salesInfo.value[id].sold--
            total.value -= param.sell_price

            if (salesInfo.value[id].sold == 0) {
                const {[id]:_, ...rest} = salesInfo.value
                salesInfo.value = rest
            }
        }

        const handleClick = (param) => {
            let id = param.product_id
            // if (salesInfo.value.hasOwnProperty(param.product_id)) {
            //     alert("exist")
            // }
            
            if (param.product_id in salesInfo.value) {
                salesInfo.value[id].sold++
                total.value += salesInfo.value[id].sell_price
            } else {
                salesInfo.value[id] = param
                salesInfo.value[id].sold = 1
                total.value += salesInfo.value[id].sell_price
            }
            console.log("salesInfo: ", salesInfo.value[param.product_id])
        }

        const calculateChange = (event) => {
            let value = parseFloat(event.target.value)

            change.value = value - total.value
        }

        return {
            router,
            loading,
            user,
            handleClick,
            productLists,
            salesInfo,
            total,
            deleteItem,
            cashPaid,
            change,
            calculateChange
        }
    }
}
</script>

<style scoped>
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

.view-container {
    display: grid;
    grid-template-columns: 65% 35%;
    justify-content:start;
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