import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ydjneebopxjhrbizitlt.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlkam5lZWJvcHhqaHJiaXppdGx0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA1MDI1NDcsImV4cCI6MjA4NjA3ODU0N30.CEeBFsJ8knUZzj-AVsgA0_bye0fWo3bDrApNbtRIAJo';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
