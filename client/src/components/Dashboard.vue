<template>
  <div class="dashboard-wrapper">
    <Navbar />

    <!-- Hero / Header Section (FULL WIDTH) -->
    <section class="hero">
      <div class="hero-bg" aria-hidden="true"></div>
      <div class="hero-overlay" aria-hidden="true"></div>

      <div class="hero-content">
        <div class="hero-left">
          <h1 class="hero-title">Gold Calculator</h1>
          <p class="hero-subtitle">
            Compute instantly using:
            <strong>grams × gold rate + making charge + 12% tax</strong>
          </p>
          <div class="hero-actions">
            <button class="btn-hero" @click="scrollToCalculator">
              Start Calculating
            </button>
          </div>
        </div>

      </div>
    </section>

    <div class="dashboard-container">
      <div class="dashboard-content">

        <!-- Gold Calculator -->
        <div id="calculator" class="calculator-card">
          <div class="calculator-header">
            <h2>{{ metalTypeLabel }} Price Calculator</h2>
            <p>Enter the details to calculate the total amount</p>
          </div>

          <div class="calculator-form">
            <div class="form-row">
              <div class="form-group">
                <label for="metalType">Metal Type</label>
                <select
                  id="metalType"
                  v-model="calculator.metalType"
                  @change="onMetalTypeChange"
                  class="form-select"
                >
                  <option value="gold">Gold</option>
                  <option value="silver">Silver</option>
                </select>
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label for="grams">Grams</label>
                <input
                  id="grams"
                  v-model.number="calculator.grams"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="Enter grams"
                  @input="calculateTotal"
                />
              </div>

              <div class="form-group">
                <label for="metalRate">{{ metalTypeLabel }} Rate (per gram)</label>
                <input
                  id="metalRate"
                  v-model.number="calculator.metalRate"
                  type="number"
                  step="0.01"
                  min="0"
                  :placeholder="`Enter ${calculator.metalType} rate`"
                  @input="calculateTotal"
                />
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label for="makingCharge">Making Charge</label>
                <input
                  id="makingCharge"
                  v-model.number="calculator.makingCharge"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="Enter making charge"
                  @input="calculateTotal"
                />
              </div>

              <div class="form-group">
                <label for="taxRate">Tax Rate (%)</label>
                <input
                  id="taxRate"
                  v-model.number="calculator.taxRate"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="Enter tax rate"
                  @input="calculateTotal"
                />
              </div>
            </div>

            <!-- Calculation Results for All Purities -->
            <div class="purity-results">
              <h3 class="results-title">Results for All {{ metalTypeLabel }} Purities</h3>
              
              <div class="purity-results-grid">
                <div
                  v-for="purity in availablePurities"
                  :key="purity.value"
                  class="purity-result-card"
                >
                <div class="purity-header">
                  <h4>{{ purity.label }} ({{ purity.percentage }}%)</h4>
                </div>
                
                <div class="calculation-breakdown">
                  <div class="breakdown-item">
                    <span class="label">Pure {{ metalTypeLabel }} (grams):</span>
                    <span class="value">{{ formatCurrency(calculatePureGrams(purity.percentage)) }}g</span>
                  </div>
                  <div class="breakdown-item">
                    <span class="label">Base Amount:</span>
                    <span class="value">₱{{ formatCurrency(calculateBaseAmount(purity.percentage)) }}</span>
                  </div>
                  <div class="breakdown-item">
                    <span class="label">Making Charge:</span>
                    <span class="value">₱{{ formatCurrency(calculator.makingCharge || 0) }}</span>
                  </div>
                  <div class="breakdown-item">
                    <span class="label">Subtotal:</span>
                    <span class="value">₱{{ formatCurrency(calculateSubtotal(purity.percentage)) }}</span>
                  </div>
                  <div class="breakdown-item">
                    <span class="label">Tax ({{ calculator.taxRate || 12 }}%):</span>
                    <span class="value">₱{{ formatCurrency(calculateTax(purity.percentage)) }}</span>
                  </div>
                  <div class="breakdown-item total">
                    <span class="label">Total Amount:</span>
                    <span class="value">₱{{ formatCurrency(calculateTotalAmount(purity.percentage)) }}</span>
                  </div>
                </div>
                </div>
              </div>
            </div>

            <button @click="resetCalculator" class="btn-reset">
              Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import Navbar from './Navbar.vue'

const router = useRouter()
const user = ref(null)

const calculator = reactive({
  metalType: 'gold',
  grams: 0,
  metalRate: 0,
  makingCharge: 0,
  taxRate: 12
})

// Purity options for Gold and Silver
const goldPurities = [
  { value: '24k', label: '24K', percentage: 100 },
  { value: '23k', label: '23K', percentage: 95.83 },
  { value: '22k', label: '22K', percentage: 91.67 },
  { value: '21k', label: '21K', percentage: 87.5 },
  { value: '20k', label: '20K', percentage: 83.33 },
  { value: '18k', label: '18K', percentage: 75 },
  { value: '16k', label: '16K', percentage: 66.67 },
  { value: '14k', label: '14K', percentage: 58.33 },
  { value: '12k', label: '12K', percentage: 50 },
  { value: '10k', label: '10K', percentage: 41.67 },
  { value: '9k', label: '9K', percentage: 37.5 },
  { value: '8k', label: '8K', percentage: 33.33 }
]

const silverPurities = [
  { value: '999', label: '999', percentage: 99.9 },
  { value: '980', label: '980', percentage: 98 },
  { value: '958', label: '958', percentage: 95.8 },
  { value: '950', label: '950', percentage: 95 },
  { value: '925', label: '925', percentage: 92.5 },
  { value: '900', label: '900', percentage: 90 },
  { value: '875', label: '875', percentage: 87.5 },
  { value: '835', label: '835', percentage: 83.5 },
  { value: '830', label: '830', percentage: 83 },
  { value: '800', label: '800', percentage: 80 },
  { value: '750', label: '750', percentage: 75 },
  { value: '720', label: '720', percentage: 72 }
]

const availablePurities = computed(() => {
  return calculator.metalType === 'gold' ? goldPurities : silverPurities
})

const metalTypeLabel = computed(() => {
  return calculator.metalType === 'gold' ? 'Gold' : 'Silver'
})

const onMetalTypeChange = () => {
  // Metal type changed, calculations will update automatically
}

// Calculation functions for each purity
const calculatePureGrams = (purityPercentage) => {
  const purity = purityPercentage / 100
  return (calculator.grams || 0) * purity
}

const calculateBaseAmount = (purityPercentage) => {
  const purity = purityPercentage / 100
  return (calculator.grams || 0) * purity * (calculator.metalRate || 0)
}

const calculateSubtotal = (purityPercentage) => {
  return calculateBaseAmount(purityPercentage) + (calculator.makingCharge || 0)
}

const calculateTax = (purityPercentage) => {
  const tax = (calculator.taxRate || 12) / 100
  return calculateSubtotal(purityPercentage) * tax
}

const calculateTotalAmount = (purityPercentage) => {
  return calculateSubtotal(purityPercentage) + calculateTax(purityPercentage)
}

// Removed individual computed properties - now using functions for each purity

const calculateTotal = () => {
  // Calculation is automatic via computed properties
}

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-PH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount || 0)
}

const resetCalculator = () => {
  calculator.metalType = 'gold'
  calculator.purity = '24k'
  calculator.grams = 0
  calculator.metalRate = 0
  calculator.makingCharge = 0
  calculator.taxRate = 12
}

const scrollToCalculator = () => {
  const el = document.getElementById('calculator')
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

const fetchProfile = async () => {
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      router.push('/login')
      return
    }

    const response = await axios.get('/api/profile', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })

    user.value = response.data.user
  } catch (error) {
    console.error('Error fetching profile:', error)
    if (error.response?.status === 401 || error.response?.status === 403) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      router.push('/login')
    }
  }
}

onMounted(() => {
  const storedUser = localStorage.getItem('user')
  if (storedUser) {
    user.value = JSON.parse(storedUser)
  }
  fetchProfile()
})
</script>

<style scoped>
.dashboard-wrapper {
  min-height: 100vh;
  background: #f8fafc;
}

.dashboard-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 32px 20px 56px;
}

.dashboard-content {
  width: 100%;
}

/* Hero */
.hero {
  position: relative;
  border-radius: 0;
  overflow: hidden;
  min-height: 64vh;
  display: flex;
  align-items: flex-end;
  margin-bottom: 28px;
  border: 1px solid rgba(229, 231, 235, 0.9);
}

.hero-bg {
  position: absolute;
  inset: 0;
  background-image: url('/loginbg.jpg');
  background-size: cover;
  background-position: center;
  filter: blur(2px);
  transform: scale(1.04);
  z-index: 0;
}

.hero-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    90deg,
    rgba(0, 0, 0, 0.55) 0%,
    rgba(0, 0, 0, 0.25) 55%,
    rgba(0, 0, 0, 0.15) 100%
  );
  z-index: 1;
}

.hero-content {
  position: relative;
  z-index: 2;
  width: 100%;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  padding: 44px 32px;
}

.hero-title {
  margin: 0 0 10px 0;
  font-size: 64px;
  line-height: 1.05;
  font-weight: 900;
  color: #fff;
  letter-spacing: -0.02em;
  text-shadow: 0 10px 30px rgba(0, 0, 0, 0.45);
}

.hero-subtitle {
  margin: 0;
  max-width: 720px;
  color: rgba(255, 255, 255, 0.92);
  font-size: 16px;
  line-height: 1.6;
  text-shadow: 0 6px 18px rgba(0, 0, 0, 0.35);
}

.hero-actions {
  margin-top: 18px;
}

.btn-hero {
  background: linear-gradient(135deg, var(--primary-color) 0%, var(--secondary-color) 100%);
  color: #111827;
  border: none;
  padding: 12px 18px;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 800;
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.15s ease, filter 0.15s ease;
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.25);
}

.btn-hero:hover {
  transform: translateY(-2px);
  filter: brightness(1.03);
  box-shadow: 0 14px 28px rgba(0, 0, 0, 0.28);
}

.btn-hero:active {
  transform: translateY(0);
}


.calculator-card {
  background: white;
  border-radius: 0;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  padding: 40px;
  max-width: 800px;
  margin: 0 auto;
}

.calculator-header {
  text-align: center;
  margin-bottom: 32px;
}

.calculator-header h2 {
  font-size: 28px;
  font-weight: 700;
  color: var(--text-color);
  margin-bottom: 8px;
}

.calculator-header p {
  color: #6b7280;
  font-size: 14px;
}

.calculator-form {
  width: 100%;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
}

.form-group label {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-color);
  margin-bottom: 8px;
}

.form-group input,
.form-group select {
  padding: 12px 16px;
  border: 2px solid var(--border-color);
  border-radius: 8px;
  font-size: 16px;
  transition: all 0.2s;
  outline: none;
  background: white;
  color: var(--text-color);
}

.form-group input:focus,
.form-group select:focus {
  border-color: var(--primary-color);
  box-shadow: 0 0 0 3px rgba(212, 175, 55, 0.1);
}

.form-select {
  cursor: pointer;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%231f2937' d='M6 9L1 4h10z'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 12px center;
  padding-right: 40px;
}

.purity-results {
  margin-top: 32px;
}

.results-title {
  font-size: 20px;
  font-weight: 700;
  color: var(--text-color);
  margin-bottom: 24px;
  text-align: center;
}

.purity-results-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
  margin-top: 24px;
}

.purity-result-card {
  background: #f9fafb;
  border-radius: 12px;
  padding: 20px;
  border: 2px solid #e5e7eb;
  transition: all 0.2s;
}

.purity-result-card:hover {
  border-color: var(--primary-color);
  box-shadow: 0 4px 12px rgba(212, 175, 55, 0.15);
  transform: translateY(-2px);
}

.purity-header {
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 2px solid #e5e7eb;
}

.purity-header h4 {
  font-size: 16px;
  font-weight: 700;
  color: var(--primary-color);
  margin: 0;
}

.breakdown-item {
  padding: 8px 0;
  font-size: 14px;
}

.breakdown-item .label {
  font-size: 13px;
}

.breakdown-item .value {
  font-size: 14px;
}

.breakdown-item.total {
  font-size: 16px;
  padding-top: 12px;
}

.breakdown-item.total .label {
  font-size: 16px;
}

.breakdown-item.total .value {
  font-size: 18px;
}

.calculation-breakdown {
  background: transparent;
  border-radius: 0;
  padding: 0;
  margin: 0;
}

.breakdown-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #e5e7eb;
}

.breakdown-item:last-child {
  border-bottom: none;
}

.breakdown-item.total {
  margin-top: 12px;
  padding-top: 20px;
  border-top: 2px solid var(--primary-color);
  font-size: 20px;
  font-weight: 700;
}

.breakdown-item .label {
  color: #6b7280;
  font-size: 16px;
}

.breakdown-item.total .label {
  color: var(--text-color);
  font-size: 20px;
}

.breakdown-item .value {
  color: var(--text-color);
  font-weight: 600;
  font-size: 16px;
}

.breakdown-item.total .value {
  color: var(--primary-color);
  font-size: 24px;
}

.btn-reset {
  width: 100%;
  padding: 12px 24px;
  background: #6b7280;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-reset:hover {
  background: #4b5563;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.btn-reset:active {
  transform: translateY(0);
}

@media (max-width: 768px) {
  .hero {
    min-height: 46vh;
  }


  .hero-content {
    padding: 32px 20px;
    flex-direction: column;
    align-items: flex-start;
  }

  .hero-title {
    font-size: 40px;
  }

  .form-row {
    grid-template-columns: 1fr;
  }
  
  .calculator-card {
    padding: 24px;
  }

  .purity-results-grid {
    grid-template-columns: 1fr;
  }
}
</style>
