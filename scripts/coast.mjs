// Original coastal illustrations for the three LeadRescue plans.
import { writeFileSync } from 'node:fs'
let seed=73291
function random(){seed=16807*seed%2147483647;return seed/2147483647}
const n=Math.round
const path=(d,fill,opacity=1)=>'<path fill="'+fill+'" d="'+d+'" opacity="'+opacity+'"/>'
const stroke=(d,color,width=1,opacity=1)=>'<path fill="none" stroke="'+color+'" stroke-width="'+width+'" d="'+d+'" stroke-linejoin="round" stroke-linecap="round" opacity="'+opacity+'"/>'
const rect=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>'
const circle=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
const grad=(id,a,b)=>'<linearGradient id="'+id+'" x1="0%" x2="0%" y1="0%" y2="100%"><stop stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient>'
const draw=(x,y,s,svg)=>'<g transform="translate('+x+','+y+') scale('+s+')">'+svg+'</g>'
const white='#fffef9'
function cloud(x,y,s,c=white){
 return draw(x,y,s,path('M0 0Q9-4 26-4C34-14 40-14 51-13C65-38 92-35 102-17C116-20 123-16 131-7C145-8 151-6 159-1L189 1L64 2Z',c,.71)+path('M69 10q22-5 62-2l34 2z',c,.65))
}
function birds(x,y,s,c){
 return draw(x,y,s,stroke('M0 0q8-1 14 6q2-8 13-10m10 24q6-2 10 3q3-5 9-6m7-28q7-2 13 4q3-6 12-7',c,2.8))
}
function sea(a,b,sun,c) {
 let svg='<defs>'+grad('sea',a,b)+'</defs>'+rect(0,159,640,78,'url(#sea)')
 for(let i=0;i<205;i++){
  let x=n(random()*680)-20,y=160+n(random()*74)
  let size=n(2+random()*random()*60)
  svg+=path('M'+x+' '+y+'l'+size+' -1l'+n(size*.4)+' 1l-'+n(size*.9)+' 1z',i%3?white:c,(.09+random()*.29).toFixed(2))
 }
 for(let i=0;i<29;i++){
  let y=161+n(random()*71),x=sun+n((random()-.5)*(y-145)*1.7)
  svg+=path('M'+x+' '+y+'l'+n(10+random()*20)+' -1l9 1l-17 2z','#fffbdd',.9)
 }
 return svg
}
function trees(x0,x1,y0,y1,h,c) {
 let d=''
 for(let x=x0;x<x1;x+=3+n(random()*6)){
  const height=n((.16+random())*h),w=Math.max(2,n(height*.22))
  const y=n(y0+(y1-y0)*(x-x0)/(x1-x0))+2
  d+='M'+(x-w)+' '+y+'l'+w+' -'+height+'l'+w+' '+height+'z'
 }
 return path(d,c)
}
function sail(x,y,s,tint,flag) {
 return draw(x,y,s,
   path('M-67 4Q-24-3 11 4l58-3-22 6-81 2z',tint,.5)+
   path('M-16 10l85-1-37 4-16-1 6 8-36-2 8-4-51-2z',white,.42)+
   stroke('M-11 -141V-4','#263956',3.2)+
   path('M-12-139l-22 6 22 4z',flag)+
   path('M-16 -123L-59 -25Q-36 -30-16 -26Z','#fcfff8')+
   path('M-16 -123L-29 -25L-16-26Z','#c1e7f0')+
   path('M-6-121Q38-86 56-25Q25-23-6-17Z',white)+
   path('M-6-121Q32-65 28-23L56-25Q38-86-6-121','#edfbff')+
   stroke('M-4 -17L58 -25','#2c4f65',2.8)+
   path('M-26-10l7-9h21l14 9z',white)+rect(-16,-16,13,4,tint)+
   path('M-73-15Q-34-8 68-14L52 0H-49Z','#153955')+
   path('M-66-10L51-6L60-10Z',flag)+
   stroke('M-75 0h18m89 0h32m-94 7h54',white,2.5))
}
function canvas(name,top,base,content){
 const noise='<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".74" numOctaves="3" stitchTiles="stitch"/></filter>'
 writeFileSync('public/'+name+'.svg','<svg viewBox="0 0 640 232" xmlns="http://www.w3.org/2000/svg"><defs>'+grad('sky',top,base)+noise+'</defs>'+rect(0,0,640,232,'url(#sky)')+content+'<rect width="100%" height="100%" opacity=".065" filter="url(#grain)" style="mix-blend-mode:multiply"/></svg>')
}
canvas('starter','#a7e7ec','#fff9d8',
 circle(450,96,49,'#fffad5')+cloud(-24,52,.92)+cloud(118,94,.42)+cloud(501,64,.81)+cloud(368,109,.45)+
 path('M0 65l39 1 43 17 15-3 23 10 20-6 40 8 74 39 114 25 67-17 57-29 29 2 59-35 60-8v108H0z','#95dcd6')+
 path('M0 102Q60 62 111 104Q184 101 252 146L359 160H0ZM409 160L478 136L529 129L575 103L641 88V162Z','#59c2bf')+
 path('M0 105L69 116L105 129L152 134L223 157L311 161H0ZM438 164L527 142L568 139L644 107L648 167Z','#319eaa')+
 trees(0,67,105,116,31,'#319eaa')+trees(68,106,116,129,15,'#319eaa')+trees(106,151,129,134,11,'#319eaa')+
 sea('#55d0cf','#078d9e',441,'#07788e')+
 path('M0 114L29 124L72 135L97 151L143 154L158 161L180 167L0 171ZM640 121L576 143L544 150L510 160L496 166L640 166Z','#12637a')+
 trees(0,72,114,135,30,'#12637a')+trees(73,100,135,151,15,'#12637a')+trees(514,644,164,118,18,'#12637a')+
 path('M0 146l36 10 22 13 39 9H0ZM640 142l-41 13-7 10-51 10h99z','#103f5b')+
 stroke('M73 178h91m23-8h67m271 6h56m-99-8h48',white,2,.9)+
 birds(133,62,.89,'#184663')+sail(494,173,.29,'#539aab','#ff8654')+
 sail(318,201,1.15,'#377c93','#ff754e'))

function house(x,y,s){
 return draw(x,y,s,rect(-22,-20,58,20,'#ecf4ff')+rect(8,-23,26,23,'#9faffe')+
  path('M-22-20L-7-35L8-20Z',white)+path('M-7-35H24L39-19H8Z','#253883')+
  stroke('M-26-18l19-18 17 18','#162c71',3)+rect(-10,-14,6,14,'#454682')+rect(13,-13,5,7,'#273075')+rect(24,-13,5,7,'#273075')+rect(18,-39,6,9,'#323774'))
}
function light(){
 return draw(336,145,.95,
  path('M-40 0h80l-9-7h-62Z','#253878')+
  path('M-28-7L-16-87H16L28-7Z',white)+
  path('M9-87H16L28-7H17Z','#adc2ff')+
  path('M-22-46L-18-68H18L22-46Z','#2b57c6')+path('M10-68h8l4 22h-9Z','#153485')+
  path('M-20-82l-5-8h50l-5 8z','#1d2b6e')+rect(-28,-91,56,4,'#192557')+
  stroke('M-26-91v-10h52v10M-19-90v-11m38 0v11','#1a2c60',1.7)+
  rect(-14,-111,28,20,'#16295b')+rect(-10,-110,20,17,'#ffdb82')+rect(-7,-110,9,17,'#fff6ce')+
  stroke('M5-111v20M-5-111v20','#26325e',1.7)+
  path('M-20-111L0-126L20-111Z','#152659')+path('M-20-111L0-126L-7-111Z','#416aca')+
  stroke('M0-125v-10','#233874',2)+circle(0,-135,2.5,'#233874')+
  path('M-7-7V-24a7 7 0 0 1 14 0V-7Z','#264080')+rect(-3,-61,6,9,'#d5eaff')+
  path('M-10-108L-266-87L-289-42L-10-95Z','#fffbe2',.47))
}
canvas('professional','#abcaff','#ffede0',
 cloud(-20,55,1.22)+cloud(502,102,.91)+cloud(200,103,.47)+
 circle(144,130,37,'#fffbd3')+
 path('M0 97l71 25 34 2 58 19 45-10 30 2 40-18 104 2 52-10 29-11 36-1 56-15 44 6 43-22v114H0Z','#a4b9fa')+
 path('M0 120l50 17 50 5 51 19h201l75-35 38 3 61-10 52-20 63-7v74H0Z','#7c98e5')+
 path('M640 113l-80 15-61 17-68 8-25 12h234ZM0 143l48 5 34 9 19 4H0Z','#517bd1')+
 sea('#86bdfa','#4574dd',148,'#2047a3')+
 sail(100,178,.22,'#4987bf','#f9c395')+birds(194,51,.91,'#2d367b')+
 light()+house(400,149,.8)+house(276,154,.54)+
 path('M152 196l31-18 21-2 18-14 41-7 25-12 31-5 50-1 26 8 41 4 44 11 8 8 43 9 42 20Z','#30428e')+
 path('M182 178L216 174L247 159l30-3 19-12 41-6 9 5-25 9-17 12-46 4-36 5-6 11-43 4Z','#769bdb')+
 path('M291 147l28-9 39-3 42 10 35 3 21 9-41-3-31-7-34-1-22-2-19 4Z','#3a6397')+
 path('M151 197l34-13 39 1 12-12 44-1 11 10 44-14 6-16 41 10 39-5 18-5 50 15 61 20 22 10-47 3-34-5-70 7-24-4-82 6-69-7Z','#1a2964')+
 path('M274 198l25-12 15-13-26 3-14 12-38 4ZM322 185l21-24 26 7-16 7ZM403 183l21-25 22 1-17 5-5 13ZM467 181l7-12 10 1 11 11Z','#4058a1')+
 path('M122 200l11-7 14 2 5 5zm411 10l20-9 25 8zm-87 4l12-7 22 6z','#213470')+
 stroke('M126 202l33-1 19 3h28m57 3h38m11 6h23m38-8h42m72 1h34m11 6h50m-195 7h19',white,2.5,.95)+
 stroke('M170 211h43m19 9h22m70-7h51m-9 10h28m86-5h32','#192b60',3,.6))

function skyline(a,b,y,h,c,lit){
 let svg=''
 for(let x=a;x<b;){
  const w=n(6+random()*15),height=n(h*(.17+random()*.84)),top=y-height
  svg+=rect(x,top,w,height,c)
  if(random()<.35)svg+=rect(x+2,top-5,w-4,5,c)+rect(x+4,top-13,1,8,c)
  for(let u=top+3;u<y-2;u+=5) if(random()>.55) svg+=rect(x+2,u,w/3,1.3,lit)
  x+=w+2
 }
 return svg
}
function bridge(){
 const color='#a23538',accent='#ef6940',shade='#712c44'
 let rails=''
 const spans=[[0,138,139,25],[139,25,430,55],[430,55,640,132]]
 for(const [x0,y0,x1,y1] of spans){
  const points=[]
  for(let x=x0;x<x1;x+=9){
   let p=(x-x0)/(x1-x0)
   let y=n(y0*(1-p)+y1*p+4*p*(1-p)*(x0===139?71:20))
   points.push(x+' '+y)
   rails+=rect(x,y,1.65,n(150-x*.032-y),color)
  }
  points.push(x1+' '+y1)
  rails+=stroke('M'+points.join(' L'),color,4)+stroke('M'+points.join(' L'),accent,2)
 }
 function tower(x,y,s){
  let svg=rect(-21,-7,8,168,shade)+rect(13,-7,8,168,shade)+rect(-21,-7,5,165,accent)+rect(13,-7,5,165,accent)
  for(const h of [0,27,58,92,124]){
   svg+=path('M-17 '+h+'h34v13l-6-6h-22l-6 6Z',color)+rect(-17,h,34,3,accent)
  }
  svg+=rect(-27,153,55,9,shade)+rect(-29,161,59,6,'#4a3052')
  return draw(x,y,s,svg)
 }
 return rails+tower(430,55,.714)+tower(139,25,1)+path('M0 144L640 123L640 130L0 157Z',shade)+stroke('M0 145L640 124',accent,4)+stroke('M0 152L640 127',color,2)
}
canvas('agency','#ffc799','#fff4c4',
 circle(302,96,54,'#fff5c9')+cloud(-18,56,.72,'#fff1ce')+cloud(353,84,.55,'#fff6d6')+cloud(482,40,.89,'#fff4d8')+birds(499,71,.69,'#9c493b')+
 path('M0 78l46 16 22 26 74 8 33 8 77 17 34-10 49-3 43-17 41-4 39-21 105 6 47 16 30 4v41H0Z','#f9ad72')+
 path('M0 115l61 15 53 11 29 15 41 5h467v-32l-101 3-42-17-59 14-29-7-42 10-40 15-79 3-47 8-62 7H0Z','#e88461')+
 skyline(210,515,164,25,'#cc7063','#fdaa76')+skyline(464,650,164,62,'#b95e5b','#ffb477')+
 path('M530 135L546 50L558 135Z','#a2494d')+path('M530 135L546 50L546 132Z','#de6851')+
 skyline(365,644,165,34,'#844256','#ffbb88')+
 sea('#ffb974','#e37361',297,'#98405a')+
 path('M0 135L94 169L108 177L0 184ZM640 137L578 147L549 157L501 162H640Z','#773656')+
 bridge()+path('M0 109l21 19 30 24 24 13 13 14 42 20 22 19 38 14H0ZM640 150l-35 6-18 10-19 6-33 4 21 7 47 6h37Z','#49294e')+
 path('M0 134l26 20 19 16 28 21 38 7-24-19-45-30z','#963e45')+
 stroke('M99 188h26m4 8h40m-13 6h20m225-23h34m117 11h88','#ffe8bb',3,.85)+
 sail(448,206,.36,'#934a55','#ff8851')+sail(350,179,.16,'#834158','#ff8851'))
