import { onBeforeUnmount, onMounted, ref } from 'vue'

/**
 * Simple typewriter effect.
 * @param {string} text Full text to type
 * @param {{ speedMs?: number, startDelayMs?: number, loop?: boolean, pauseMs?: number }} opts
 */
export function useTypewriter(
  text,
  { speedMs = 80, startDelayMs = 200, loop = false, pauseMs = 1200 } = {}
) {
  const typed = ref('')
  const done = ref(false)

  let timer = null
  let delayTimer = null

  const clearTimers = () => {
    if (timer) clearInterval(timer)
    if (delayTimer) clearTimeout(delayTimer)
    timer = null
    delayTimer = null
  }

  const start = () => {
    clearTimers()
    typed.value = ''
    done.value = false

    let i = 0
    timer = setInterval(() => {
      i += 1
      typed.value = text.slice(0, i)

      if (i >= text.length) {
        clearInterval(timer)
        timer = null
        done.value = true

        if (loop) {
          delayTimer = setTimeout(() => start(), pauseMs)
        }
      }
    }, speedMs)
  }

  onMounted(() => {
    delayTimer = setTimeout(() => start(), startDelayMs)
  })

  onBeforeUnmount(() => {
    clearTimers()
  })

  return { typed, done, restart: start }
}

