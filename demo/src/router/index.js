import Vue from 'vue'
import Router from 'vue-router'
import UserLogin from '@/components/UserLogin'
import Index from '@/views/Index' // 导入 index 组件
import Address from '@/views/Address'
import UserRegister from '@/components/UserRegister'
import Bargain from '@/views/Bargain'
import Order from '@/views/Order'
import Energy from '@/views/Energy'
import Mine from '@/views/Mine'
import MerchantRegister from '@/components/MerchantRegister' // 可后续独立出商家注册页
import MerchantLogin from '@/components/MerchantLogin'
import AdminRegister from '@/components/AdminRegister' // 可后续独立出管理员注册页
import MerchantIndex from '@/views/MerchantIndex' // 新建商家首页
import AdminIndex from '@/views/AdminIndex' // 新建管理员首页
import AdminLogin from '@/components/AdminLogin'
// 导入新增的三个页面组件
import Invite from '@/views/Invite'
import Vip from '@/views/Vip'
import Subsidy from '@/views/Subsidy'
import MerchantBargainRequests from '@/views/MerchantBargainRequests'
Vue.use(Router)

export default new Router({
  routes: [
    {
      path: '/',
      redirect: '/login' // 自动跳转到login
    },
    {
      path: '/index', // 访问http://localhost:8000/Index
      name: 'index', // 路由名称
      component: Index // 加载views/Index.vue
    },
    {
      path: '/login', // 访问http://localhost:8000/login
      name: 'login', // 路由名称
      component: UserLogin // 加载components/login.vue
    },
    {
      path: '/address',
      name: 'address',
      component: Address
    },
    {
      path: '/register',
      name: 'register',
      component: UserRegister
    },
    {
      path: '/bargain',
      name: 'bargain',
      component: Bargain
    },
    {
      path: '/order',
      name: 'order',
      component: Order
    },
    {
      path: '/energy',
      name: 'energy',
      component: Energy
    },
    {
      path: '/mine',
      name: 'mine',
      component: Mine
    },
    {
      path: '/merchant-register',
      name: 'merchant-register',
      component: MerchantRegister
    },
    {
      path: '/merchant-login',
      name: 'merchant-login',
      component: MerchantLogin
    },
    {
      path: '/admin-register',
      name: 'admin-register',
      component: AdminRegister
    },
    {
      path: '/merchant-index',
      name: 'merchant-index',
      component: MerchantIndex
    },
    {
      path: '/admin-index',
      name: 'admin-index',
      component: AdminIndex
    },
    {
      path: '/admin-login',
      name: 'admin-login',
      component: AdminLogin
    },
    {
      path: '/admin-register',
      name: 'admin-register',
      component: AdminRegister
    },
    // 新增三个功能页面路由
    {
      path: '/invite',
      name: 'invite',
      component: Invite
    },
    {
      path: '/vip',
      name: 'vip',
      component: Vip
    },
    {
      path: '/subsidy',
      name: 'subsidy',
      component: Subsidy
    },
    {
      path: '/merchant-bargain-requests',
      name: 'merchant-bargain-requests',
      component: MerchantBargainRequests
    }
  ]
})