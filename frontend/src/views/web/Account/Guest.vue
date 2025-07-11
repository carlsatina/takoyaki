<template>
  <div class="center-screen">
    <div class="content">
      You're a Guest
    </div>
  </div>
</template>

<style scoped>
.center-screen {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh; /* Full screen height */
}

.content {
  padding: 20px;
  background: #f0f0f0;
  border-radius: 8px;
}
</style>


<script>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import Loading from '@/components/Loading.vue'
export default {
    name: "GuestWeb",
    components: {
        Loading,
    },
    setup() {
        const router = useRouter()
        return {
            router
        }
    }
}
</script>