import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://uilrpzbhzhhuntpsyfwv.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVpbHJwemJoemhodW50cHN5Znd2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQxMjE0NjIsImV4cCI6MjA3OTY5NzQ2Mn0.FEo9KtoEmnW83BSnf_-MrLUOqTMc_SxKRT5mLnLkjXo';

export const supabase = createClient(supabaseUrl, supabaseKey);
