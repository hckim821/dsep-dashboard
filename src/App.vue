<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Global Nav -->
    <nav class="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-200 px-6 h-11 flex items-center justify-between shadow-sm">
      <span class="text-sm font-bold text-gray-800 tracking-tight">DSEP Dashboard</span>
      <div class="flex items-center gap-1">
        <router-link
          to="/v1"
          class="px-3 py-1 rounded-md text-xs font-medium transition-colors"
          :class="route.path === '/v1' ? 'bg-blue-600 text-white' : 'text-gray-500 hover:bg-gray-100'"
        >
          v1 · 분석형
        </router-link>
        <router-link
          to="/v1c"
          class="px-3 py-1 rounded-md text-xs font-medium transition-colors"
          :class="route.path === '/v1c' ? 'bg-blue-600 text-white' : 'text-gray-500 hover:bg-gray-100'"
        >
          v1 · 색통일
        </router-link>
        <router-link
          to="/v2"
          class="px-3 py-1 rounded-md text-xs font-medium transition-colors"
          :class="route.path === '/v2' ? 'bg-slate-800 text-white' : 'text-gray-500 hover:bg-gray-100'"
        >
          v2 · 인사이트형
        </router-link>
        <router-link
          to="/v3"
          class="px-3 py-1 rounded-md text-xs font-medium transition-colors"
          :class="route.path === '/v3' ? 'bg-indigo-600 text-white' : 'text-gray-500 hover:bg-gray-100'"
        >
          v3 · 파일활동
        </router-link>
      </div>
    </nav>
    <div class="pt-11">
      <router-view />
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router'
const route = useRoute()
</script>
