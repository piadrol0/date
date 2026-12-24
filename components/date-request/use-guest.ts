"use client"

import { useParams, useSearchParams } from "next/navigation"
import { getGuestId, getGuestName, getWrittenName } from "./plan"

/**
 * Who the link was sent to. All of these work:
 *   /?id=h7k2   /h7k2   /?name=Sara
 * A known id wins over a written name.
 */
export function useGuest() {
  const searchParams = useSearchParams()
  const { guest } = useParams<{ guest?: string }>()

  const id = guest ?? getGuestId(searchParams)
  return { id, name: getGuestName(id) ?? getWrittenName(searchParams) }
}
