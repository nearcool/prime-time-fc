// Rules of a shot. They are the same for everyone, whatever the score, the name or the mode.
// The keeper picks a side at random before the ball leaves, without knowing the corner.
export const POST=.08;
export const col=c=>(c-1)%3;            // 0 left, 1 centre, 2 right
export function rnd(){const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]/4294967296}
export function shoot(corner,r=rnd){
  const side=Math.floor(r()*3),post=r()<POST,high=r()<.5;
  return{side,high,result:post?'post':side===col(corner)?'saved':'goal'};
}
// "leo 3", "3 leo", "@leo: 3" -> {name, corner}
export function parse(s){
  s=s.normalize('NFC').replace(/\s+/g,' ').trim();
  let m=s.match(/^(.+?)[\s:>-]*[\s:>-]([1-6])$/),name,corner;
  if(m)[,name,corner]=m;else if(m=s.match(/^([1-6])[\s:>-]+(.+)$/))[,corner,name]=m;else return null;
  name=[...name.replace(/^@/,'').replace(/[\s:>-]+$/,'').trim()].slice(0,14).join('');
  return name?{name,corner:+corner}:null;
}
