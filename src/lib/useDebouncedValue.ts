import { useEffect, useState } from 'react'

/** 값이 delay 동안 바뀌지 않으면 그때 따라 바뀌어요. 검색어를 칠 때마다 요청하지 않게 써요. */
export function useDebouncedValue<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])

  return debounced
}
