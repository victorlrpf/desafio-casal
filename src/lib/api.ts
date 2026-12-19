import { supabase } from './supabase'

export type Couple = {
  id: string
  name: string
  size: number
  invite_code: string
  created_by: string
  created_at: string
}

export type Member = {
  couple_id: string
  user_id: string
  display_name: string
  position: 1 | 2
  joined_at: string
}

export type Mark = {
  couple_id: string
  user_id: string
  number: number
  marked_at: string
}

export type Challenge = { couple: Couple; members: Member[]; marks: Mark[] }

export type InvitePreview = {
  couple_name: string
  owner_name: string
  is_full: boolean
  size: number
}

/** Desafio de quem está logado, com as duas pessoas e todos os quadrinhos marcados */
export async function fetchMyChallenge(): Promise<Challenge | null> {
  const { data: couple, error } = await supabase
    .from('desafio_couples')
    .select('id, name, size, invite_code, created_by, created_at')
    .maybeSingle<Couple>()
  if (error) throw error
  if (!couple) return null

  const [members, marks] = await Promise.all([
    supabase
      .from('desafio_members')
      .select('couple_id, user_id, display_name, position, joined_at')
      .eq('couple_id', couple.id)
      .order('position')
      .returns<Member[]>(),
    supabase
      .from('desafio_marks')
      .select('couple_id, user_id, number, marked_at')
      .eq('couple_id', couple.id)
      .order('marked_at', { ascending: false })
      .returns<Mark[]>(),
  ])
  if (members.error) throw members.error
  if (marks.error) throw marks.error
  return { couple, members: members.data ?? [], marks: marks.data ?? [] }
}

export async function createChallenge(input: {
  name: string
  displayName: string
  size: number
}): Promise<string> {
  const { data, error } = await supabase.rpc('desafio_create', {
    p_name: input.name,
    p_display_name: input.displayName,
    p_size: input.size,
  })
  if (error) throw error
  return data as string
}

export async function previewInvite(code: string): Promise<InvitePreview | null> {
  const { data, error } = await supabase.rpc('desafio_preview', { p_code: code })
  if (error) throw error
  const rows = (data ?? []) as InvitePreview[]
  return rows[0] ?? null
}

export async function joinChallenge(code: string, displayName: string): Promise<string> {
  const { data, error } = await supabase.rpc('desafio_join', {
    p_code: code,
    p_display_name: displayName,
  })
  if (error) throw error
  return data as string
}

export async function markSquare(coupleId: string, userId: string, number: number) {
  const { error } = await supabase
    .from('desafio_marks')
    .insert({ couple_id: coupleId, user_id: userId, number })
  if (error) throw error
}

export async function unmarkSquare(coupleId: string, userId: string, number: number) {
  const { error } = await supabase
    .from('desafio_marks')
    .delete()
    .match({ couple_id: coupleId, user_id: userId, number })
  if (error) throw error
}

export async function updateChallenge(input: {
  displayName: string
  coupleName: string | null
  size: number | null
}) {
  const { error } = await supabase.rpc('desafio_update', {
    p_display_name: input.displayName,
    p_couple_name: input.coupleName,
    p_size: input.size,
  })
  if (error) throw error
}

export async function leaveChallenge() {
  const { error } = await supabase.rpc('desafio_leave')
  if (error) throw error
}

export async function signIn(email: string, password: string) {
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
}

export async function signUp(fullName: string, email: string, password: string) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName } },
  })
  if (error) throw error
  return { needsConfirmation: !data.session }
}

export async function signOut() {
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}
