import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ipbqvsjylmokvcmclilg.supabase.co';
const supabaseKey = 'sb_publishable_aUwSEZbtmd_Jeu1bflGFEQ_Gd-_fZmz';
const supabase = createClient(supabaseUrl, supabaseKey);

async function test() {
  const { data, error } = await supabase.from('exams').select('*').limit(1);
  if (error) {
    console.error("Error:", error);
  } else {
    if (data.length > 0) {
      console.log("Exam columns:", Object.keys(data[0]));
      console.log("Bonus time:", data[0].bonusTimeMinutes);
    } else {
      console.log("No exams found");
    }
  }
}

test();
