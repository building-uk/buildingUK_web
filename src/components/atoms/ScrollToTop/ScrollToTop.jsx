import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/**
<<<<<<< HEAD
 * ScrollToTop - Automatically scrolls to top on route change.
 * Uses GSAP ScrollSmoother when available, falls back to window.scrollTo.
=======
 * ScrollToTop - Automatically scrolls to top on route change
 * Uses multiple attempts to ensure scroll to top works in production
>>>>>>> f82ec5d (Fix scroll-to-top on route navigation in production)
 */
function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
<<<<<<< HEAD
    // Use GSAP smoother if available, otherwise native scroll
    if (window.smoother) {
      window.smoother.scrollTo(0, false) // false = instant (no animation)
    } else {
      window.scrollTo(0, 0)
=======
    // Force scroll to top immediately
    const forceScrollToTop = () => {
      window.scrollTo(0, 0)
      document.documentElement.scrollTop = 0
      document.body.scrollTop = 0
    }

    forceScrollToTop()

    // Multiple delayed attempts to catch any async content or browser restoration
    const timeouts = [
      setTimeout(forceScrollToTop, 0),
      setTimeout(forceScrollToTop, 50),
      setTimeout(forceScrollToTop, 100),
      setTimeout(forceScrollToTop, 200),
      setTimeout(forceScrollToTop, 300)
    ]

    // Also listen for scroll events and force back to top if user scrolls during transition
    const handleScroll = () => {
      if (window.scrollY > 0) {
        forceScrollToTop()
      }
    }
    window.addEventListener('scroll', handleScroll)

    // Clean up
    return () => {
      timeouts.forEach(clearTimeout)
      window.removeEventListener('scroll', handleScroll)
>>>>>>> f82ec5d (Fix scroll-to-top on route navigation in production)
    }
  }, [pathname])

  return null
}

export default ScrollToTop
