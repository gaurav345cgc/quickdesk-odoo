"use client"

import { useEffect, useRef } from "react"
import Lenis from "lenis"

export function useLenis() {
  const lenisRef = useRef<Lenis | null>(null)

  useEffect(() => {
    // Get the Lenis instance from the window object
    if (typeof window !== "undefined") {
      // @ts-ignore - Lenis adds itself to window
      lenisRef.current = window.lenis
    }
  }, [])

  return lenisRef.current
}

export function useScrollTo() {
  const lenis = useLenis()

  const scrollTo = (target: string | number, options?: { offset?: number }) => {
    if (!lenis) return

    if (typeof target === "string") {
      const element = document.querySelector(target) as HTMLElement
      if (element) {
        const offset = options?.offset || 0
        lenis.scrollTo(element, { offset })
      }
    } else {
      lenis.scrollTo(target, options)
    }
  }

  return scrollTo
} 