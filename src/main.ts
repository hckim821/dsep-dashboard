import { createApp } from 'vue'
import Antd from 'ant-design-vue'
import 'ant-design-vue/dist/reset.css'
import 'ag-grid-community/styles/ag-grid.css'
import 'ag-grid-community/styles/ag-theme-alpine.css'
import './style.css'
import App from './App.vue'
import { router } from './router'

const app = createApp(App)
app.use(Antd)
app.use(router)
app.mount('#app')
