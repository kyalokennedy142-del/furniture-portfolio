// Supabase configuration (safe for frontend - uses anon key)
const SUPABASE_URL = 'https://pimbcdjevhkrsriwxbsh.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBpbWJjZGpldmhrcnNyaXd4YnNoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY1MzA1OTksImV4cCI6MjA5MjEwNjU5OX0.MIpPEFiribUJ_L7Rgg5EyaNDYju4YzSp_1eSKLhPrlU';

export const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
export const db = supabase.from('portfolio_items');
export const bucket = supabase.storage.from('portfolio-creatives');