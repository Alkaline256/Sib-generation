import { SiteNav } from '@/components/site-nav'
import { GiantsContent } from '@/components/giants-content'
import { createClient } from '@/lib/supabase/server'

export default async function GiantsPage() {
  const supabase = await createClient()
  const { data } = await supabase.from('profiles')
    .select('id,full_name,role_title,bio,avatar_type,avatar_value,is_giant,is_locked,giant_title,giant_cohort,giant_inducted_at,giant_tribute,giant_pillars,giant_rank')
    .eq('is_giant', true)
    .order('giant_rank', { ascending: true })
  return <><SiteNav /><GiantsContent giants={data ?? []} /></>
}
