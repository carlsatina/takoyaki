import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router'
import Home from '@/views/LandingPage/Home.vue'

// Auth 
import Login from '@/views/LandingPage/Login.vue'
import Register from '@/views/LandingPage/Register.vue'
import AddProduct from '@/views/LandingPage/AddProduct.vue'
import Account from '@/views/LandingPage/Account.vue'
import ListProduct from '@/views/LandingPage/ListProduct.vue'
import Sales from '@/views/LandingPage/Sales.vue'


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
    path: '/addProduct',
    name: 'addProduct',
    component: AddProduct
  },
  {
    path: '/listProduct',
    name: 'listProduct',
    component: ListProduct
  },
  {
    path: '/account',
    name: 'account',
    component: Account
  },
  {
    path: '/sales',
    name: 'sales',
    component: Sales
  },


]

const router = createRouter({
  history: createWebHistory(process.env.BASE_URL),
  routes
})

export default router
