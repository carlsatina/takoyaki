<template>
    <form @submit.prevent="saveProduct">
    <div class="card border-0 home-container" @scroll="onScroll">
        <!-- New UI starts here -->
        <div class="card-body home-inner" style="background-color: aliceblue;">

            <div class="row mt-4">
                <div class="col-md-2"></div>
                <div class="col-md-8 d-flex flex-column justify-content-start">
                    <span style="font-size: 12px; text-align: left;">Product Name</span>
                    <input type="text" class="service-form form-control lh-1" placeholder="" v-model="productInfo.product_name" required/>
                </div>
                <div class="col-md-2"></div>
            </div>
            <div class="row mt-3">
                <div class="col-md-2"></div>
                <div class="col-md-8 d-flex flex-column justify-content-start">
                    <span style="font-size: 12px; text-align: left;">Short Description</span>
                    <input type="text" class="service-form form-control lh-1" placeholder="" v-model="productInfo.short_description" required/>
                </div>
                <div class="col-md-2"></div>
            </div>
            <div class="row mt-3">
                <div class="col-md-2"></div>
                <div class="col-md-8 d-flex flex-column justify-content-start">
                    <span style="font-size: 12px; text-align: left;">Category</span>
                    <div class="input-group mt-1" >
                        <select class="form-select form-select service-form" v-model="productInfo.category">
                            <option value="Select" selected>Select Sub Category</option>
                            <option value="Buko">Buko</option>
                            <option value="Takoyaki">Takoyaki</option>
                        </select>
                    </div>
                </div>
                <div class="col-md-2"></div>
            </div>
            <!-- <div class="row mt-3">
                <div class="col-md-2"></div>
                <div class="col-md-8 d-flex flex-column justify-content-start">
                    <span style="font-size: 12px; text-align: left;">Upload Image</span>
                    <input type="text" class="service-form form-control lh-1" placeholder="" required/>
                </div>
                <div class="col-md-2"></div>
            </div> -->
            <div class="row mt-3">
                <div class="col-md-2"></div>
                <div class="col-md-8 d-flex flex-column justify-content-start">
                    <span style="font-size: 12px; text-align: left;">Selling price</span>
                    <input type="text" class="service-form form-control lh-1" placeholder="" v-model="productInfo.sell_price"/>
                </div>
                <div class="col-md-2"></div>
            </div>
            <div class="row mt-3">
                <div class="col-md-2"></div>
                <div class="col-md-8 d-flex flex-column justify-content-start">
                    <span style="font-size: 12px; text-align: left;">Cost</span>
                    <input type="text" class="service-form form-control lh-1" placeholder="" v-model="productInfo.cost"/>
                </div>
                <div class="col-md-2"></div>
            </div>
            <div class="row mt-4 mb-4">
                <div class="col-md-2"></div>
                <div class="col-md-8 d-flex flex-row justify-content-center">
                    <button type="submit" class="btn btn-secondary shadow-sm w-100">Save</button>
                </div>
                <div class="col-md-2"></div>
            </div>
        </div>
        <!-- New UI ends here -->

    </div>
    </form>
    <!-- Loading Modal -->
    <Loading v-if="loading"/>
</template>

<script>
import { ref, provide, onBeforeMount } from 'vue'
import { useRouter } from 'vue-router'
import Modal from '@/components/Modal.vue'
import Loading from '@/components/Loading.vue'
import getProfile from '@/composables/getProfile'
import addProduct from '@/composables/products/addProduct'
import store from '@/store'
import Datepicker from 'vuejs3-datepicker'

export default {
    name: "AddProductWeb",
    components: {
        Modal,
        Loading,
        Datepicker
    },
    setup() {
        const services = ref(null)
        const modalActive = ref(false)
        const serviceDetails = ref(null)
        const filteredData = ref({})
        const router = useRouter()
        const viewResults = ref(false)
        const loading = ref(false)
        const user = ref(null)
        const isEdit = ref(false)
        const productInfo = ref({
            product_name: '',
            short_description: '',
            sell_price: 0,
            cost: 0,
            category: ''
        })

        const userToken = localStorage.getItem('token')
        const toggleModal = () => {
            modalActive.value = !modalActive
            serviceDetails.value = null
        }

        provide('store', store)

        onBeforeMount(async() => {
            loading.value = true
            const { response, error } = await getProfile(userToken)
            loading.value = false
            if (error.value === null) {
                user.value = response.value.userInfo
            }
        })

        const onScroll = ({target: {scrollTop, clientHeight, scrollHeight}}) => {
            if (scrollTop > 60) {
                store.methods.setSearchIcon(true)
            } else {
                store.methods.setSearchIcon(false)
            }
        }

        const saveProduct = async() => {
            if (isEdit.value) {
                console.log("Editing product");
            } else {
                console.log("saveProduct")
                loading.value = true;
                const {response, error} = await addProduct(productInfo.value, userToken)
                loading.value = false
                console.log("error: ", error);
                if (error.value === null) {
                    console.log("response: ", response)
                    // route to where?
                    // router.push('//' + response.value.id)
                }
            }
        }
        return {
            router,
            services,
            toggleModal,
            modalActive,
            serviceDetails,
            filteredData,
            viewResults,
            loading,
            onScroll,
            user,
            productInfo,
            saveProduct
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

.home-container {
    height: 80vh;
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