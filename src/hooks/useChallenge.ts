import { useEffect, useMemo } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from './useAuth'
import { supabase } from '@/lib/supabase'
import {
  fetchMyChallenge,
  markSquare,
  unmarkSquare,
  type Challenge,
  type Mark,
  type Member,
} from '@/lib/api'
import { progressOf, type Progress } from '@/lib/challenge'

export const challengeKey = (userId: string | undefined) => ['desafio', userId] as const

export type Person = {
  member: Member
  marked: Set<number>
  marks: Mark[]
  progress: Progress
  isMe: boolean
}

/** Separa os quadrinhos de cada pessoa e calcula o progresso */
export function buildPeople(challenge: Challenge, myId: string): Person[] {
  return challenge.members.map((member) => {
    const marks = challenge.marks.filter((m) => m.user_id === member.user_id)
    const marked = new Set(marks.map((m) => m.number))
    return {
      member,
      marks,
      marked,
      progress: progressOf(marked, challenge.couple.size),
      isMe: member.user_id === myId,
    }
  })
}

/** Carrega o desafio e acompanha ao vivo o que o outro marca */
export function useChallenge() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const key = challengeKey(user?.id)

  const query = useQuery({
    queryKey: key,
    queryFn: fetchMyChallenge,
    enabled: !!user,
    refetchInterval: 60_000,
  })

  const coupleId = query.data?.couple.id
  useEffect(() => {
    if (!coupleId) return
    const refresh = () => queryClient.invalidateQueries({ queryKey: ['desafio'] })
    const channel = supabase
      .channel(`desafio:${coupleId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'desafio_marks',
          filter: `couple_id=eq.${coupleId}`,
        },
        refresh,
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'desafio_members',
          filter: `couple_id=eq.${coupleId}`,
        },
        refresh,
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'desafio_couples',
          filter: `id=eq.${coupleId}`,
        },
        refresh,
      )
      .subscribe()
    return () => {
      supabase.removeChannel(channel)
    }
  }, [coupleId, queryClient])

  const people = useMemo(
    () => (query.data && user ? buildPeople(query.data, user.id) : []),
    [query.data, user],
  )
  const me = people.find((p) => p.isMe) ?? null
  const partner = people.find((p) => !p.isMe) ?? null

  return { ...query, challenge: query.data ?? null, people, me, partner }
}

/** Marca e desmarca os quadrinhos de quem está logado, já mostrando na tela antes da resposta */
export function useToggleSquare() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const key = challengeKey(user?.id)

  return useMutation({
    mutationFn: async (v: { coupleId: string; number: number; mark: boolean }) => {
      if (!user) throw new Error('Entre na sua conta primeiro.')
      if (v.mark) await markSquare(v.coupleId, user.id, v.number)
      else await unmarkSquare(v.coupleId, user.id, v.number)
    },
    onMutate: async (v) => {
      await queryClient.cancelQueries({ queryKey: key })
      const previous = queryClient.getQueryData<Challenge | null>(key)
      if (previous && user) {
        const others = previous.marks.filter(
          (m) => !(m.user_id === user.id && m.number === v.number),
        )
        const marks = v.mark
          ? [
              {
                couple_id: v.coupleId,
                user_id: user.id,
                number: v.number,
                marked_at: new Date().toISOString(),
              },
              ...others,
            ]
          : others
        queryClient.setQueryData<Challenge>(key, { ...previous, marks })
      }
      return { previous }
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.previous !== undefined) queryClient.setQueryData(key, ctx.previous)
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: key }),
  })
}
