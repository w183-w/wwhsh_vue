// The Vue build version to load with the `import` command
// (runtime-only or standalone) has been set in webpack.base.conf with an alias.
import Vue from 'vue'
import axios from 'axios'
import App from './App'
import router from './router'
import VueAwesomeSwiper from 'vue-awesome-swiper'
import 'swiper/swiper-bundle.css'

// 配置axios基础路径
axios.defaults.baseURL = 'http://localhost:8000'
// 允许跨域请求携带凭证
axios.defaults.withCredentials = true
// 挂载到Vue原型
Vue.prototype.$axios = axios

axios.interceptors.request.use(config => {
  const token = localStorage.getItem('jwtToken')
  if (token) {
    config.headers['Authorization'] = 'Bearer ' + token
  }
  return config
})

Vue.config.productionTip = false

Vue.use(VueAwesomeSwiper)

/* eslint-disable no-new */
new Vue({
  el: '#app',
  router,
  components: { App },
  template: '<App/>'
})
