import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://iixueazsxntoiwgkrmyy.supabase.co'
const supabaseKey = 'sb_publishable_tAWhZnHTsDYLEjEJvMgiPA_FHhSVkRw'

export const supabase = createClient(supabaseUrl, supabaseKey)