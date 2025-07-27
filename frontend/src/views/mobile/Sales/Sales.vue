<template>
    <AccountTop />
    <div class="card border-0 view-container">
        <!-- New UI starts here -->
        <div>
            <div class="container">
                <div class="row p-3" v-if="productLists != null" style="gap: 3px;">
                    <div class="col-sm-2 card ripple p-2 ms-2 mt-2" @click="handleClick(item)" v-for="item in productLists" :key="item.product_id" :class="item.category==='Buko' ? 'bg-light' : 'bg-danger text-light'">
                        <span class="card-title fw-bold" style="font-size: 14px;">{{item.product_name}}</span>
                            <!-- <p class="text-muted">₱{{item.sell_price}}</p> -->
                    </div>
                </div>
            </div>
        </div>
        <div>
            <div class="container">
                <div class="row p-2">
                    <div class="col-sm-11 bg-light m-3 border rounded shadow">
                        <div class="card-body">
                            <div class="row">
                                <div class="col-sm-5"><h6 class="card-title">Items</h6></div>
                                <div class="col-sm-7">
                                    <h6>{{currentDate}}</h6>
                                    <input id="startDate" type="date" hidden/>
                                </div>
                            </div>
                            <div class="row" v-for="item in cartItems" :key="item.product_id" style="font-size: 13px;">
                                <div class="col-sm-10">{{item.product_name}} &ensp; x{{item.quantity}} &ensp; ₱({{ item.quantity * item.price }})</div>
                                <div class="col-sm-2 text-danger" @click="deleteItem(item)"><mdicon name="trash-can-outline" size="20"/></div>
                            </div>
                            <div class="solid-line"></div>
                            <div class="fw-bold text-success mt-1">
                                <h3>Total: ₱{{total - seniorDiscountAmount}}</h3>
                            </div>
                            <div class="solid-line"></div>
                            <div class="row">
                                <div class="col-sm-12 d-flex flex-column justify-content-start mt-2 mb-2">
                                    <div class="form-check" for="discount">
                                        <input class="form-check-input" type="checkbox" id="discount" v-model="hasDiscount" @change="handleDiscount">
                                        <label class="form-check-label" for="discount">
                                            Senior Discount
                                        </label>
                                    </div>
                                </div>
                                <div class="col-sm-6">
                                    <span style="font-size: 12px; text-align: left;">Payment Mode</span>
                                    <div class="input-group mt-1" >
                                        <select class="form-select form-select service-form" v-model="payment_mode">
                                            <option value="Cash" selected>Cash</option>
                                            <option value="GCash">G-Cash</option>
                                            <option value="FoodPanda">Food Panda</option>
                                        </select>
                                    </div>
                                </div>
                                <div class="col-sm-6">
                                    <span style="font-size: 12px; text-align: left;">Dine Mode</span>
                                    <div class="input-group mt-1" >
                                        <select class="form-select form-select service-form" v-model="dine_mode">
                                            <option value="Dine-in" selected>Dine-in</option>
                                            <option value="Takeout">Takeout</option>
                                        </select>
                                    </div>
                                </div>
                                <!-- <div class="col-sm-6">
                                    <span style="font-size: 12px; text-align: left;">Cash Paid</span>
                                    <input type="number" class="form-control" placeholder="" v-model="cashPaid" @input="calculateChange"/>
                                </div>
                                <p></p>
                                <div class="col-sm-6 text-dark">
                                    <h3>Change: ₱{{change}}</h3>
                                </div> -->
                            </div>
                            <div class="row mt-2">
                                <button type="submit" class="btn btn-primary shadow-sm w-100" @click="handleSubmit">Submit</button>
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
import getLatestSalesId from '@/composables/sales/getLatestSalesId'
import addSales from '@/composables/sales/addSales'
import store from '@/store'
import AccountTop from '@/components/Accounts/AccountTop.vue'
import TableTopMenu from '@/components/Table/TableTopMenu.vue'

export default {
    name: "SalesMobile",
    components: {
        Loading,
        AccountTop
    },
    setup() {
        const router = useRouter()
        const loading = ref(false)
        const user = ref(null)
        const productLists = ref(null);
        const userToken = localStorage.getItem('token')
        const cartItems = ref([])
        const total = ref(0)
        const cashPaid = ref(0)
        const change = ref(0)
        const currentDate = ref(new Date().toLocaleDateString());
        const payment_mode = ref('Cash')
        const dine_mode = ref('Dine-in')
        const hasDiscount = ref(false)
        const seniorDiscountAmount = ref(0);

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

            const { response, error } = await getAllProduct(userToken)
            if (error.value === null) {
                productLists.value = response.value
            }

            loading.value = false
        })

        const deleteItem = (param) => {
            let id = param.product_id

            const product = productLists.value.find(item => item.product_id === id)

            const index = cartItems.value.findIndex(item => item.product_id === id)
            if (index !== -1) {
                total.value -= product.price
                cartItems.value[index].quantity--

                if (cartItems.value[index].quantity === 0) {
                    cartItems.value.splice(index, 1)
                }
            }

        }

        const handleClick = (param) => {
            let id = param.product_id

            const index = cartItems.value.findIndex(item => item.product_id === id)

            if (index !== -1) {
                cartItems.value[index].quantity++
                total.value += param.price
            } else {
                cartItems.value.push({
                    product_id: id,
                    product_name: param.product_name,
                    quantity: 1,
                    price: param.price
                })
                total.value += param.price
            }
        }

        // const calculateChange = (event) => {
        //     let value = parseFloat(event.target.value)

        //     change.value = value - total.value
        // }

        const handleSubmit = async () => {
            loading.value = true
            const { response, error } = await addSales(cartItems.value, (total.value - seniorDiscountAmount.value), payment_mode.value, dine_mode.value, userToken)
            if (error.value === null) {
                router.go(0)
            }
            loading.value = false
        }

        const handleDiscount = () => {
            if (hasDiscount.value === true) {
                // calculate 20% discount for senior citizen
                seniorDiscountAmount.value = total.value * 0.2
            } else {
                seniorDiscountAmount.value = 0
            }
        }

        return {
            router,
            loading,
            user,
            handleClick,
            productLists,
            cartItems,
            total,
            deleteItem,
            cashPaid,
            change,
            currentDate,
            handleSubmit,
            payment_mode,
            dine_mode,
            handleDiscount,
            hasDiscount,
            seniorDiscountAmount
        }
    }
}
</script>

<style scoped>

@media (max-width: 768px) {
  .view-container {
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

.solid-line {
  border-top: 1px solid #e0e0e0; /* Adjust color as needed */
  margin: 2px 0; /* Adjust spacing as needed */
  width: 100%;
}
</style>