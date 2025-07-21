import Vue from 'vue'
import Router from 'vue-router'
import login from '@/components/login'         // 导入 login 组件
import Index from '@/views/Index'         // 导入 index 组件  
import Detail from '@/views/Detail'    
import Register from '@/components/Register'     
import Bargain from '@/views/Bargain'
import Order from '@/views/Order'
import Energy from '@/views/Energy'
import Mine from '@/views/Mine'
Vue.use(Router)

export default new Router({
  routes: [
    {
      path: '/',
      redirect: '/login' //自动跳转到login
    },
    {
      path: '/index',     //访问http://localhost:8080/Index
      name: 'index',      //路由名称
      component: Index    //加载views/Index.vue
    },
    {
      path: '/login',     //访问http://localhost:8080/login
      name: 'login',      //路由名称
      component: login    //加载components/login.vue
    },
    {
      path: '/detail',    
      name: 'detail',
      component: Detail   
    },
    {
      path: '/register',    
      name: 'register',
      component:Register   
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
  ]
})