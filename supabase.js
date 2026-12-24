// Only the public browser key belongs here. Never use the database password or secret key.
const SUPABASE_URL = "https://qblpngpabpcadmdnyrbw.supabase.co";
const SUPABASE_KEY = "sb_publishable_qgpj7DUiaSZ5bw2Ndh1bGQ_p0TYGweH";
const db = window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;