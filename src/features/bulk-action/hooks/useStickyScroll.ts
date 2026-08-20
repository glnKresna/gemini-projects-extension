import { useState, useEffect, useRef } from "react"

export function useStickyScroll(topOffset: number) {
    const [isSticky, setIsSticky] = useState(false)
    const sentinelRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const sentinel = sentinelRef.current
        if (!sentinel) return

        // Set up the intersection observer.
        // We shrink the root bounding box from the top by `topOffset` pixels.
        // When the sentinel scrolls upwards into this margin, it is no longer intersecting.
        const observer = new IntersectionObserver(
            ([entry]) => {
                // If it is NOT intersecting (meaning it went above our 164px boundary),
                // we want the header to become sticky.
                // We also ensure boundingClientRect.top < topOffset to verify it scrolled UP
                // (and didn't just fail to intersect for some other layout reason).
                setIsSticky(!entry.isIntersecting && entry.boundingClientRect.top <= topOffset)
            },
            {
                // Must be root: null to use the viewport
                root: null,
                rootMargin: `-${topOffset}px 0px 0px 0px`,
                threshold: [0, 1], // Trigger upon crossing the boundary
            }
        )

        observer.observe(sentinel)

        return () => {
            observer.disconnect()
        }
    }, [topOffset])

    return { isSticky, sentinelRef }
}
