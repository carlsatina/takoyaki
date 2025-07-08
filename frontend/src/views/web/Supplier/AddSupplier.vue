<template>
    <form @submit.prevent="saveSupplier">
    <div class="card border-0 home-container">
        <!-- New UI starts here -->
        <div class="card-body home-inner">

            <div class="row">
                <div class="col-md-1"></div>
                <div class="col-md-10  d-flex flex-row justify-content-between align-items-center">
                    <div class="d-flex flex-row justify-content-start align-items-center">
                        <mdicon name="arrow-left" @click="router.go(-1)" size="30"/>
                        <span class="ms-3 fw-bold">Suppliers</span>
                    </div>
                </div>
                <div class="col-md-1"></div>
            </div>
            <hr>
            <div class="row mt-4">
                <div class="col-md-1"></div>
                <div class="col-md-10 d-flex flex-column justify-content-start">
                    <span style="font-size: 12px; text-align: left;">Supplier Name</span>
                    <input type="text" class="service-form form-control lh-1" placeholder="" v-model="supplierInfo.name" required/>
                </div>
                <div class="col-md-1"></div>
            </div>
            <div class="row mt-3">
                <div class="col-md-1"></div>
                <div class="col-md-10 d-flex flex-column justify-content-start">
                    <span style="font-size: 12px; text-align: left;">Contact Number</span>
                    <input type="tel" class="service-form form-control lh-1" placeholder="" v-model="supplierInfo.contact_no" @input="formattedContactNum(supplierInfo.contact_no)" maxlength="13" pattern="[0-9]{3}-[0-9]{3}-[0-9]{4}|[0-9]{4}-[0-9]{3}-[0-9]{4}" required/>
                </div>
                <div class="col-md-1"></div>
            </div>
            <div class="row mt-3">
                <div class="col-md-1"></div>
                <div class="col-md-10 d-flex flex-column justify-content-start">
                    <span style="font-size: 12px; text-align: left;">Address</span>
                    <input type="text" class="service-form form-control lh-1" placeholder="" v-model="supplierInfo.address" required/>
                </div>
                <div class="col-md-1"></div>
            </div>

            <!-- // Save button here -->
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
                    <!-- <table class="table table-striped">
                        <thead class=thead-dark>
                            <tr>
                                <th>Name</th>
                                <th>Contact#</th>
                                <th>Address</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody >
                            <tr v-for="item in listSupplier" :key="item.id">

                                <td>{{item.name}}</td>
                                <td>{{item.contact_info}}</td>
                                <td>{{item.address}}</td>
                                <td>Edit</td>
                            </tr>
                        </tbody>
                    </table> -->
                    
                    <DataTable 
                        :data="listSupplier"
                        :columns="columns"
                        :options="tableOptions"
                        class="table table-striped"/>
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
import addSupplier from '@/composables/supplier/addSupplier'
import getAllSupplier from '@/composables/supplier/getAllSupplier'
import store from '@/store'
import Datepicker from 'vuejs3-datepicker'
import DataTable from 'datatables.net-vue3'
import DataTablesLib from 'datatables.net-bs5'

export default {
    name: "AddPurchaseWeb",
    components: {
        Modal,
        Loading,
        Datepicker,
        DataTable
    },
    setup() {
        const modalActive = ref(false)
        const router = useRouter()
        const loading = ref(false)
        const user = ref(null)
        const isEdit = ref(false)
        const supplierInfo = ref({
            name: '',
            contact_no: '',
            address: '',
        })
        const listSupplier = ref()

        const userToken = localStorage.getItem('token')
        const toggleModal = () => {
            modalActive.value = !modalActive
        }

        // Required for the table functionality
        DataTable.use(DataTablesLib)
        provide('store', store)

        onBeforeMount(async() => {
            loading.value = true
            const { response, error } = await getProfile(userToken)
            loading.value = false
            if (error.value === null) {
                user.value = response.value.userInfo
            }

            const resp = await getAllSupplier(userToken)

            if (resp.error.value === null) {
                listSupplier.value = resp.response.value
            }
        })

        const saveSupplier = async() => {
            if (isEdit.value) {
                console.log("Editing product");
            } else {
                loading.value = true;
                const {response, error} = await addSupplier(supplierInfo.value, userToken)
                loading.value = false
                if (error.value === null) {
                    router.go(0)
                }
            }
        }

        const formattedContactNum = (num) => {
            // Automatically add - after 4th and 8th character.
            if (num.length === 4 || num.length === 8) {
                supplierInfo.value.contact_no += '-'
            }
        }
        const columns = [
            { title: 'Name', data: 'name' },
            { title: 'Contact#', data: 'contact_info' },
            { title: 'Address', data: 'address' },
            {
                title: 'Actions',
                data: null,
                render: function (data, type, row) {
                    return `<a href='#' disabled style='text-decoration:none;'>Edit</a>`
                }
            }
        ]
        const tableOptions = {
            dom: '<"top"t><"bottom d-flex justify-content-between align-items-center mt-3"lip><"clear">'
        }
        return {
            router,
            toggleModal,
            modalActive,
            loading,
            user,
            supplierInfo,
            saveSupplier,
            listSupplier,
            formattedContactNum,
            columns,
            tableOptions
        }
    }
}
</script>

<style scoped>
select,
select option {
  font-size: 13px;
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