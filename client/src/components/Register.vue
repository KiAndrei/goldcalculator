<template>
  <div class="auth-container">
    <!-- Left Side - Image with Title -->
    <div class="auth-image-section">
      <img src="/loginbg.jpg" alt="Gold Calculator" class="background-image" />
      <div class="image-content">
        <h1 class="image-title typing">
          {{ typedTitle }}<span class="typing-caret" aria-hidden="true"></span>
        </h1>
        <p class="image-subtitle">Create your account and start calculating gold prices</p>
      </div>
      <div class="image-overlay"></div>
    </div>

    <!-- Right Side - Form -->
    <div class="auth-form-section">
      <div class="auth-card">
        <div class="auth-header">
          <h1>Create Account</h1>
          <p>Sign up to get started</p>
        </div>

        <div v-if="errorMessage" class="error-message">
          {{ errorMessage }}
        </div>

        <form @submit.prevent="handleRegister">
          <div class="form-group">
            <label for="username">Username</label>
            <input
              id="username"
              v-model="formData.username"
              type="text"
              placeholder="Choose a username"
              required
              :class="{ error: errors.username }"
            />
            <span v-if="errors.username" class="error-message">{{ errors.username }}</span>
          </div>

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
              placeholder="Create a password (min. 6 characters)"
              required
              :class="{ error: errors.password }"
            />
            <span v-if="errors.password" class="error-message">{{ errors.password }}</span>
          </div>

          <div class="form-group">
            <label for="confirmPassword">Confirm Password</label>
            <input
              id="confirmPassword"
              v-model="formData.confirmPassword"
              type="password"
              placeholder="Confirm your password"
              required
              :class="{ error: errors.confirmPassword }"
            />
            <span v-if="errors.confirmPassword" class="error-message">{{ errors.confirmPassword }}</span>
          </div>

          <button type="submit" class="btn btn-primary" :disabled="loading">
            {{ loading ? 'Creating account...' : 'Sign Up' }}
          </button>
        </form>

        <div class="auth-footer">
          <p>Already have an account? <router-link to="/login">Sign in</router-link></p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import { useTypewriter } from '../composables/useTypewriter'

const router = useRouter()

const { typed: typedTitle } = useTypewriter('Join Us Today', {
  speedMs: 70,
  startDelayMs: 250
})

const formData = reactive({
  username: '',
  email: '',
  password: '',
  confirmPassword: ''
})

const errors = reactive({})
const loading = ref(false)
const errorMessage = ref('')

const validateForm = () => {
  errors.username = ''
  errors.email = ''
  errors.password = ''
  errors.confirmPassword = ''

  if (!formData.username) {
    errors.username = 'Username is required'
    return false
  }

  if (formData.username.length < 3) {
    errors.username = 'Username must be at least 3 characters'
    return false
  }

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

  if (formData.password.length < 6) {
    errors.password = 'Password must be at least 6 characters'
    return false
  }

  if (formData.password !== formData.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match'
    return false
  }

  return true
}

const handleRegister = async () => {
  errorMessage.value = ''
  
  if (!validateForm()) {
    return
  }

  loading.value = true

  try {
    const response = await axios.post('/api/register', {
      username: formData.username,
      email: formData.email,
      password: formData.password
    })

    // Store token and user data
    localStorage.setItem('token', response.data.token)
    localStorage.setItem('user', JSON.stringify(response.data.user))

    // Redirect to login with success message
    router.push({ path: '/login', query: { registered: 'true' } })
  } catch (error) {
    errorMessage.value = error.response?.data?.error || 'Registration failed. Please try again.'
  } finally {
    loading.value = false
  }
}
</script>
