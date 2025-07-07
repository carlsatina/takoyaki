<template>
    <form @submit.prevent="savePackaging">
    <div class="card border-0 home-container">
        <!-- New UI starts here -->
        <div class="card-body home-inner">

            <div class="row">
                <div class="col-md-1"></div>
                <div class="col-md-10  d-flex flex-row justify-content-between align-items-center">
                    <div class="d-flex flex-row justify-content-start align-items-center">
                        <mdicon name="arrow-left" @click="router.go(-1)" size="30"/>
                        <span class="ms-3 fw-bold">Packaging</span>
                    </div>
                </div>
                <div class="col-md-1"></div>
            </div>
            <hr>
            <div class="row mt-4">
                <div class="col-md-1"></div>
                <div class="col-md-10 d-flex flex-column justify-content-start">
                    <span style="font-size: 12px; text-align: left;">Packaging Name</span>
                    <input type="text" class="service-form form-control lh-1" placeholder="" v-model="packagingInfo.name" required/>
                </div>
                <div class="col-md-1"></div>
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
                <div class="col-md-1"></div>
                <div class="col-md-10 d-flex flex-column justify-content-start">
                    <span style="font-size: 12px; text-align: left;">Quantity per Product</span>
                    <input type="number" class="service-form form-control lh-1" placeholder="" v-model="packagingInfo.quantity" required/>
                </div>
                <div class="col-md-1"></div>
            </div>
            <div class="row mt-4 mb-4">
                <div class="col-md-1"></div>
                <div class="col-md-10 d-flex flex-row justify-content-center">
                    <button type="submit" class="btn btn-secondary shadow-sm w-100">Save</button>
                </div>
                <div class="col-md-1"></div>
            </div>

            <div class="row mt-4">
                <div class="col-md-1"></div>
                <div class="col-md-10">
                    <table class="table table-striped">
                        <thead class=thead-dark>
                            <tr>
                                <th>Name</th>
                                <th>Quantity Per Product</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody >
                            <tr v-for="item in listPackaging" :key="item.id">

                                <td>{{item.name}}</td>
                                <td>{{item.quantity}}</td>
                                <td>Edit</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <div class="col-md-1"></div>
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
import addPackaging from '@/composables/packaging/addPackaging'
import getAllPackaging from '@/composables/packaging/getAllPackaging'
import store from '@/store'
import Datepicker from 'vuejs3-datepicker'

export default {
    name: "AddPackagingWeb",
    components: {
        Modal,
        Loading,
        Datepicker
    },
    setup() {
        const modalActive = ref(false)
        const router = useRouter()
        const loading = ref(false)
        const user = ref(null)
        const isEdit = ref(false)
        const packagingInfo = ref({
            name: '',
            quantity: 0
        })
        const listPackaging = ref()

        const userToken = localStorage.getItem('token')
        const toggleModal = () => {
            modalActive.value = !modalActive
        }

        provide('store', store)

        onBeforeMount(async() => {
            loading.value = true
            const { response, error } = await getProfile(userToken)
            loading.value = false
            if (error.value === null) {
                user.value = response.value.userInfo
            }

            const resp = await getAllPackaging(userToken)

            if (resp.error.value === null) {
                listPackaging.value = resp.response.value
            }
        })

        const savePackaging = async() => {
            if (isEdit.value) {
                console.log("Editing product");
            } else {
                loading.value = true;
                const {response, error} = await addPackaging(packagingInfo.value, userToken)
                loading.value = false
                if (error.value === null) {
                    router.go(0)
                }
            }
        }
        return {
            router,
            toggleModal,
            modalActive,
            loading,
            user,
            packagingInfo,
            savePackaging,
            listPackaging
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