import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * ScrollToTop - Automatically scrolls to top on route change.
 */
function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    // Use requestAnimationFrame to ensure scroll happens after render
    requestAnimationFrame(() => {
      window.scrollTo(0, 0)
      document.documentElement.scrollTop = 0
      document.body.scrollTop = 0

      // Also scroll the smooth-content wrapper
      const smoothContent = document.getElementById('smooth-content')
      const smoothWrapper = document.getElementById('smooth-wrapper')
      if (smoothContent) smoothContent.scrollTop = 0
      if (smoothWrapper) smoothWrapper.scrollTop = 0
    })
  }, [pathname])

  return null
}

export default ScrollToTop
