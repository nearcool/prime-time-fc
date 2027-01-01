// Name filter shared with the other games: true when a name must not be shown
export const Filter=(()=>{
  // Cherchés n'importe où, même coupés par des espaces ou des points
  const ANY='encul connard connasse salope salaud batard putain filsdepute nique ta mere|niquetamere|niktamere|tagueule|vatefaire|bougnoul|youpin|negresse|pedophil|suicide|tetue|hitler|nazi|porn|fuck|bitch|nigger|nigga|faggot|asshole|motherf|whore|cocksuck|killyourself|hijodeputa|hijueputa|mierda|cabron|pendejo|maricon|sharmout|charmout|kahba|9ahba|arschloch|hurensohn|vaffanculo|coglion|stronzo'.replace(/ (?=[^|]*\|)/,' ').split(/[| ]+/).filter(w=>w.length>3&&w!=='mere'&&w!=='nique'&&w!=='tetue');
  // Cherchés comme mots entiers, car ils existent dans des mots normaux (dispute, Monique, Connor)
  const WORD=new Set('con conne pute putes puta puto pd pede tapette gouine nique niquer nik ntm fdp ftg tg bite couille couilles chatte cul merde negre bicot salopes viol violeur pedo sex sexe sexy nude nudes xxx shit cunt dick pussy cock slut rape rapist kys stfu fag coon paki spic chink tranny monkey singe macaco zebi zebbi zob hmar kelb'.split(' '));
  const one=s=>s.replace(/(.)\1+/g,'$1');
  const base=s=>String(s).normalize('NFKD').replace(/[\u0300-\u036f\u200b-\u200f\ufeff]/g,'').toLowerCase().replace(/[а]/g,'a').replace(/[е]/g,'e').replace(/[о]/g,'o').replace(/(.)\1{2,}/gu,'$1$1');
  const leet=s=>s.replace(/[0134578@$!|]/g,c=>({0:'o',1:'i',3:'e',4:'a',5:'s',7:'t',8:'b','@':'a',$:'s','!':'i','|':'i'}[c]));
  return (text,extra=[])=>{
    const raw=base(text);
    if(/[🐒🐵🙈🙉🙊🦍🦧🍌🖕]/u.test(text)||/https?:|www\.|t\.me|\b[\w-]+\.(com|net|org|gg|io|link|xyz)\b/i.test(raw))return true;
    if(raw.split(/[^\p{L}]+/u).some(w=>WORD.has(w)))return true; // mot collé à des chiffres : fdp75
    for(const v of [raw,leet(raw)]){
      const words=v.split(/[^\p{L}\p{N}]+/u).filter(Boolean),flat=words.join(''),thin=one(flat);
      if(words.some(w=>WORD.has(w)||(one(w)!==w&&WORD.has(one(w)))))return true;
      // lettres séparées : f d p
      const sp=v.match(/(?:^|[^\p{L}\p{N}])((?:[\p{L}\p{N}][^\p{L}\p{N}]+){1,}[\p{L}\p{N}])(?![\p{L}\p{N}])/gu)||[];
      if(sp.some(x=>WORD.has(x.replace(/[^\p{L}\p{N}]/gu,''))))return true;
      if(ANY.some(w=>flat.includes(w)||(!w.startsWith('nigg')&&thin.includes(one(w)))))return true;
      if(extra.some(w=>{w=leet(base(w)).replace(/[^\p{L}\p{N}]/gu,'');return w&&(w.length<5?words.includes(w):leet(flat).includes(w))}))return true;
    }
    return false;
  };
})();
