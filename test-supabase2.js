import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ipbqvsjylmokvcmclilg.supabase.co';
const supabaseKey = 'sb_publishable_aUwSEZbtmd_Jeu1bflGFEQ_Gd-_fZmz';
const supabase = createClient(supabaseUrl, supabaseKey);

async function test() {
  const { data: exams, error: getErr } = await supabase.from('exams').select('*').limit(1);
  if (getErr || exams.length === 0) {
    console.error("Error or no exams:", getErr);
    return;
  }
  const exam = exams[0];
  console.log("Current bonus time:", exam.bonusTimeMinutes);

  const newBonus = (exam.bonusTimeMinutes || 0) + 5;
  console.log(`Updating exam ${exam.id} to have bonus ${newBonus}`);

  const { data: updateData, error: updateErr } = await supabase.from('exams').update({ bonusTimeMinutes: newBonus }).eq('id', exam.id).select();
  if (updateErr) {
    console.error("Update error:", updateErr);
  } else {
    console.log("Update success:", updateData);
  }
}

test();
