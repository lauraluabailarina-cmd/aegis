import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://uppnaihvtxxqrzfoglmv.supabase.co";
const supabaseAnonKey = "sb_publishable_QY2_NFw5wZ493ULVJRmUzw_-yMjVlLT";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);