<template>
  <nav class="navbar">
    <div class="navbar-container">
      <div class="navbar-brand">
        <h2>Gold Calculator</h2>
      </div>
      <div class="navbar-menu">
        <div class="navbar-user">
          <span class="user-name">{{ user?.username || 'User' }}</span>
        </div>
        <button @click="handleLogout" class="btn-logout">
          Logout
        </button>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const user = ref(null)

const handleLogout = () => {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
  router.push('/login')
}

onMounted(() => {
  const storedUser = localStorage.getItem('user')
  if (storedUser) {
    user.value = JSON.parse(storedUser)
  }
})
</script>

<style scoped>
.navbar {
  background: rgba(255, 255, 255, 0.35);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-bottom: 1px solid rgba(229, 231, 235, 0.8);
  position: sticky;
  top: 0;
  z-index: 1000;
}

.navbar-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 16px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.navbar-brand h2 {
  color: var(--secondary-color);
  font-size: 24px;
  font-weight: 700;
  margin: 0;
}

.navbar-menu {
  display: flex;
  align-items: center;
  gap: 20px;
}

.navbar-user {
  display: flex;
  align-items: center;
}

.user-name {
  color: var(--text-color);
  font-weight: 500;
  font-size: 16px;
}

.btn-logout {
  background: rgba(212, 175, 55, 0.12);
  color: var(--text-color);
  border: 2px solid rgba(212, 175, 55, 0.35);
  padding: 8px 20px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-logout:hover {
  background: rgba(212, 175, 55, 0.22);
  border-color: rgba(212, 175, 55, 0.6);
  transform: translateY(-2px);
}

.btn-logout:active {
  transform: translateY(0);
}
</style>
