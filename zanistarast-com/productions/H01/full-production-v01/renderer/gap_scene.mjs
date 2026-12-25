// Source-bound P02 explanation. These are conceptual, time-compressed traces.
export function renderGapScene({u,t,C,rect,pth,line,circle,text,group,tree,water,leaf}){
 const clamp=x=>Math.max(0,Math.min(1,x));
 const ease=x=>{x=clamp(x);return x*x*(3-2*x);};
 function renewingA(){
  let s='';
  const pulse=.72+.22*Math.sin(t*1.8);
  for(const d of ['M0 0 Q-25 22 -98 47','M0 0 Q25 19 102 50','M0 1 Q-7 30 -35 64','M0 2 Q15 35 47 66'])s+=pth(d,C.teal,3,`opacity="${pulse}"`);
  s+=pth('M0 0 Q7 -62 0 -150',C.ink,15)+pth('M1 -62 Q-35 -98 -97 -149',C.ink,7)+pth('M0 -100 Q42 -122 93 -165',C.ink,7);
  s+=pth('M0 -103 Q70 -154 77.5 -153',C.teal,5);
  for(let i=0;i<42;i++){
   const a=i*2.399963,rr=Math.sqrt((i+.5)/42),x=Math.cos(a)*124*rr,y=-175+Math.sin(a)*72*rr;
   const fall=ease((u-1-i*.05)/4);
   if(fall<1)s+=`<g opacity="${1-fall}">${leaf(x+12*Math.sin(fall*3+i)*fall,y+(-2-y)*fall,t,i,i%3?C.green:'#8ab690')}</g>`;
   const grow=ease((u-4-i*.04)/6);
   if(grow>0)s+=`<g transform="translate(${x} ${y}) scale(${grow})">${leaf(0,0,t,i,'#8ab690')}</g>`;
  }
  s+=circle(0,-10,25,C.white,C.teal)+text(0,0,'A',25,C.teal,'middle',700);
  return group(s,360,450);
 }
 let body=rect(88,452,1104,108,C.sand,20)+pth('M90 452 Q650 442 1190 452','#c6c2ab',3);
 body+=renewingA()+tree(920,t,'B',.25,false)+water(t);
 body+=text(360,173,'Aynı ağaç',26,C.indigo);
 if(u<12.5){
  body+=text(640,585,'Eski yapraklar dökülür, yeni yapraklar çıkar.',25);
  return body;
 }
 body+=text(920,173,'Ana ağaç',26,C.indigo);
 const move=ease((u-14)/6),x=823+(640-823)*move,y=301+(450-301)*move;
 const rooted=ease((u-21)/7.5);
 const growth=1+.2*ease((u-23)/6);
 let twig=pth('M0 0 Q-2 -36 -28 -80',C.gold,6)+pth('M-9 -35 L-43 -55',C.gold,3)+pth('M-18 -58 L8 -75',C.gold,3);
 for(const [lx,ly,i] of [[-30,-76,1],[-43,-55,2],[8,-75,3],[-14,-51,4]])twig+=leaf(lx,ly,t,i,C.green);
 twig=`<g transform="scale(${growth})">${twig}</g>`;
 if(rooted>0){
  const roots=[[-58,42],[61,44],[-25,60],[25,58]];
  for(const [dx,dy] of roots)twig+=pth(`M0 0 Q${dx*.3*rooted} ${dy*.5*rooted} ${dx*rooted} ${dy*rooted}`,C.teal,3);
  twig+=circle(0,-10,20,C.white,C.teal)+text(0,-1,'C',24,C.teal,'middle',700);
 }
 body+=group(twig,x,y);
 if(u>=14&&u<17)body+=line(815,293,831,309,C.gold,3)+line(815,309,831,293,C.gold,3);
 body+=text(640,208,rooted>.12?'Köklenen fidan':'Ayrılan dal',26,C.indigo);
 body+=text(640,585,u<22?'Dal ayrılır; ana ağaç yaşamayı sürdürür.':'Köklenme ve gelişim izi izlenir.',25);
 return body;
}
