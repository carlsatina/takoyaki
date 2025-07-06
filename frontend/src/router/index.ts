import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router'
import Home from '@/views/LandingPage/Home.vue'

// Auth 
import Login from '@/views/LandingPage/Login.vue'
import Register from '@/views/LandingPage/Register.vue'
import Account from '@/views/LandingPage/Account.vue'

// Sales
import Sales from '@/views/LandingPage/Sales.vue'

// Product
import AddProduct from '@/views/LandingPage/AddProduct.vue'
import ListProduct from '@/views/LandingPage/ListProduct.vue'

// Ingredient
import AddIngredient from '@/views/web/Ingredients/AddIngredient.vue'

// Packaging
import AddPackaging from '@/views/web/Packaging/AddPackaging.vue'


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
  {
    path: '/account',
    name: 'account',
    component: Account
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

  // Ingredient
  {
    path: '/addIngredient',
    name: 'addIngredient',
    component: AddIngredient
  },

  // Packaing
  {
    path: '/addPackaging',
    name: 'addPackaging',
    component: AddPackaging
  },
  


]

const router = createRouter({
  history: createWebHistory(process.env.BASE_URL),
  routes
})

export default router
