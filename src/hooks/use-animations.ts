import { useState, useEffect, useRef, useCallback } from 'react'

/**
 * Streaming text hook — reveals text character by character
 * @param text Full text to reveal
 * @param speed Characters per tick (default 2)
 * @param interval Ms between ticks (default 30)
 * @param enabled Whether to run the animation
 * @returns { displayed: currently visible text, isComplete: animation done }
 */
export function useStreamingText(
  text: string,
  speed = 2,
  interval = 30,
  enabled = true
) {
  const [displayed, setDisplayed] = useState(enabled ? '' : text)
  const [isComplete, setIsComplete] = useState(!enabled)
  const indexRef = useRef(0)

  useEffect(() => {
    if (!enabled) {
      setDisplayed(text)
      setIsComplete(true)
      return
    }

    setDisplayed('')
    indexRef.current = 0
    setIsComplete(false)

    const timer = setInterval(() => {
      indexRef.current += speed
      if (indexRef.current >= text.length) {
        setDisplayed(text)
        setIsComplete(true)
        clearInterval(timer)
      } else {
        setDisplayed(text.slice(0, indexRef.current))
      }
    }, interval)

    return () => clearInterval(timer)
  }, [text, speed, interval, enabled])

  return { displayed, isComplete }
}

/**
 * Animated counter — tweens a number from 0 to target
 * @param target Final number value
 * @param duration Animation duration in ms (default 800)
 * @param decimals Decimal places (default 0)
 * @returns Current displayed value as string
 */
export function useAnimatedCounter(
  target: number,
  duration = 800,
  decimals = 0
) {
  const [value, setValue] = useState(0)
  const rafRef = useRef<number>()
  const startTimeRef = useRef<number>()

  useEffect(() => {
    startTimeRef.current = performance.now()

    const animate = (currentTime: number) => {
      const elapsed = currentTime - (startTimeRef.current || currentTime)
      const progress = Math.min(elapsed / duration, 1)
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3)
      setValue(eased * target)

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(animate)
      }
    }

    rafRef.current = requestAnimationFrame(animate)
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [target, duration])

  return decimals > 0 ? value.toFixed(decimals) : Math.round(value).toString()
}

/**
 * Staggered visibility hook — reveals items one by one
 * @param itemCount Total items
 * @param staggerDelay Ms between each item reveal (default 100)
 * @returns Array of booleans indicating visibility per item
 */
export function useStaggeredReveal(itemCount: number, staggerDelay = 100) {
  const [visibleCount, setVisibleCount] = useState(0)

  useEffect(() => {
    setVisibleCount(0)
    let current = 0
    const timer = setInterval(() => {
      current++
      setVisibleCount(current)
      if (current >= itemCount) clearInterval(timer)
    }, staggerDelay)

    return () => clearInterval(timer)
  }, [itemCount, staggerDelay])

  return Array.from({ length: itemCount }, (_, i) => i < visibleCount)
}

/**
 * Real-time ticker — periodically adds small random deltas to simulate live data
 * @param baseValue Starting value
 * @param interval Ms between ticks (default 3000)
 * @param maxDelta Max change per tick (default 1)
 * @returns Current ticked value
 */
export function useRealtimeTicker(baseValue: number, interval = 3000, maxDelta = 1) {
  const [value, setValue] = useState(baseValue)

  useEffect(() => {
    setValue(baseValue)
    const timer = setInterval(() => {
      setValue((prev) => {
        const delta = Math.random() > 0.5 ? Math.ceil(Math.random() * maxDelta) : 0
        return prev + delta
      })
    }, interval)

    return () => clearInterval(timer)
  }, [baseValue, interval, maxDelta])

  return value
}

/**
 * CSS animation class helper — returns fade-in-up classes
 * Usage: add `animate-in fade-in slide-in-from-bottom-2 duration-300` to className
 */
export const fadeInUpClass = 'animate-in fade-in slide-in-from-bottom-2 duration-300'
export const fadeInClass = 'animate-in fade-in duration-200'
