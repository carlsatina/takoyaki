import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router'
import Home from '@/views/LandingPage/Home.vue'

import store from '@/store'

// Auth 
import Login from '@/views/LandingPage/Login.vue'
import Register from '@/views/LandingPage/Register.vue'

// Accounts
import Account from '@/views/LandingPage/Account.vue'
import AccountDetails from '@/views/LandingPage/AccountDetails.vue'
import Guest from '@/views/LandingPage/Guest.vue'
import ListAccounts from '@/views/LandingPage/ListAccounts.vue'

// Sales
import Sales from '@/views/LandingPage/Sales.vue'
import SalesByItem from '@/views/LandingPage/SalesByItem.vue'
import ListSaleItems from '@/views/LandingPage/ListSaleItems.vue'

// Product
import AddProduct from '@/views/LandingPage/AddProduct.vue'
import ListProduct from '@/views/LandingPage/ListProduct.vue'

// Ingredient & Recipe
import AddRecipe from '@/views/LandingPage/AddRecipe.vue'
import AddIngredient from '@/views/web/Ingredients/AddIngredient.vue'

// Packaging
import AddPackaging from '@/views/web/Packaging/AddPackaging.vue'

// Purchase
import AddPurchase from '@/views/LandingPage/AddPurchase.vue'

// Supplier
import AddSupplier from '@/views/LandingPage/AddSupplier.vue'

// Inventory
import ListInventory from '@/views/LandingPage/ListInventory.vue'

// Expense
import AddExpense from '@/views/LandingPage/AddExpense.vue'


const routes: Array<RouteRecordRaw> = [
  {
    path: '/',
    name: 'home',
    component: Sales
  },
  {
    path: '/admin',
    name: 'admin',
    component: Home
  },
  {
    path: '/login',
    name: 'login',
    component: Login
  },
  {
    path: '/register',
    name: 'register',
    component: Register
  },

  // Account
  {
    path: '/account',
    name: 'account',
    component: Account
  },

  {
    path: '/accountDetails',
    name: 'accountDetails',
    component: AccountDetails
  },
  {
    path: '/guest',
    name: 'guest',
    component: Guest
  },
  {
    path: '/listAccounts',
    name: 'listAccounts',
    component: ListAccounts
  },


  // Product
  {
    path: '/addProduct',
    name: 'addProduct',
    component: AddProduct
  },
  {
    path: '/listProduct',
    name: 'listProduct',
    component: ListProduct
  },

  // Sales
  {
    path: '/sales',
    name: 'sales',
    component: Sales
  },
  {
    path: '/salesByItem',
    name: 'salesByItem',
    component: SalesByItem
  },

  // Ingredient & Recipe
  {
    path: '/addIngredient',
    name: 'addIngredient',
    component: AddIngredient
  },
  {
    path: '/addRecipe',
    name: 'addRecipe',
    component: AddRecipe
  },

  // Packaing
  {
    path: '/addPackaging',
    name: 'addPackaging',
    component: AddPackaging
  },
  
  // Purchse
  // Packaing
  {
    path: '/addPurchase',
    name: 'addPurchase',
    component: AddPurchase
  },

  // Supplier
  {
    path: '/addSupplier',
    name: 'addSupplier',
    component: AddSupplier
  },

  // Inventory
  {
    path: '/listInventory',
    name: 'listInventory',
    component: ListInventory
  },

  // Expense
  {
    path: '/addExpense',
    name: 'addExpense',
    component: AddExpense
  },

  // Sale Items
  {
    path: '/listSaleItems',
    name: 'listSaleItems',
    component: ListSaleItems
  },

]

const router = createRouter({
  history: createWebHistory(process.env.BASE_URL),
  routes
})

router.beforeEach((to: any, from: any, next: any) => {
  const isLoggedIn = store.state.isUserLoggedIn

  if (to.meta.requiresAuth && !store.state.isUserLoggedIn) {
    next('/login')
  } else if (to.meta.requiresAuth && !store.state.isUserAdmin && store.state.isUserLoggedIn) {
    next('/')
  } else if (to.meta.requiresAuth && store.state.isUserAdmin && store.state.isUserLoggedIn) {
    next('/admin')
  } else {
    next()
  }
})

export default router
