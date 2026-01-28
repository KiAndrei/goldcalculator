<template>
  <div class="auth-container">
    <!-- Left Side - Image with Title -->
    <div class="auth-image-section">
      <img src="/loginbg.jpg" alt="Gold Calculator" class="background-image" />
      <div class="image-content">
        <h1 class="image-title typing">
          {{ typedTitle }}<span class="typing-caret" aria-hidden="true"></span>
        </h1>
        <p class="image-subtitle">Sign in to access your Gold Calculator account</p>
      </div>
      <div class="image-overlay"></div>
    </div>

    <!-- Right Side - Form -->
    <div class="auth-form-section">
      <div class="auth-card">
        <div class="auth-header">
          <h1>Sign In</h1>
          <p>Enter your credentials to continue</p>
        </div>

        <div v-if="successMessage" class="success-message">
          {{ successMessage }}
        </div>

        <div v-if="errorMessage" class="error-message">
          {{ errorMessage }}
        </div>

        <form @submit.prevent="handleLogin">
          <div class="form-group">
            <label for="email">Email</label>
            <input
              id="email"
              v-model="formData.email"
              type="email"
              placeholder="Enter your email"
              required
              :class="{ error: errors.email }"
            />
            <span v-if="errors.email" class="error-message">{{ errors.email }}</span>
          </div>

          <div class="form-group">
            <label for="password">Password</label>
            <input
              id="password"
              v-model="formData.password"
              type="password"
              placeholder="Enter your password"
              required
              :class="{ error: errors.password }"
            />
            <span v-if="errors.password" class="error-message">{{ errors.password }}</span>
          </div>

          <button type="submit" class="btn btn-primary" :disabled="loading">
            {{ loading ? 'Signing in...' : 'Sign In' }}
          </button>
        </form>

        <div class="auth-footer">
          <p>Don't have an account? <router-link to="/register">Sign up</router-link></p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import axios from 'axios'
import { useTypewriter } from '../composables/useTypewriter'

const router = useRouter()
const route = useRoute()

const { typed: typedTitle } = useTypewriter('Welcome Back', {
  speedMs: 70,
  startDelayMs: 250
})

const formData = reactive({
  email: '',
  password: ''
})

const errors = reactive({})
const loading = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

// Check if redirected from registration
if (route.query.registered === 'true') {
  successMessage.value = 'Registration successful! Please log in.'
  setTimeout(() => {
    successMessage.value = ''
  }, 5000)
}

const validateForm = () => {
  errors.email = ''
  errors.password = ''

  if (!formData.email) {
    errors.email = 'Email is required'
    return false
  }

  if (!/\S+@\S+\.\S+/.test(formData.email)) {
    errors.email = 'Email is invalid'
    return false
  }

  if (!formData.password) {
    errors.password = 'Password is required'
    return false
  }

  return true
}

const handleLogin = async () => {
  errorMessage.value = ''
  
  if (!validateForm()) {
    return
  }

  loading.value = true

  try {
    const response = await axios.post('/api/login', {
      email: formData.email,
      password: formData.password
    })

    // Store token and user data
    localStorage.setItem('token', response.data.token)
    localStorage.setItem('user', JSON.stringify(response.data.user))

    // Redirect to dashboard
    router.push('/dashboard')
  } catch (error) {
    errorMessage.value = error.response?.data?.error || 'Login failed. Please try again.'
  } finally {
    loading.value = false
  }
}
</script>
