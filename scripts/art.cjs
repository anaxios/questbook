// Draw the skyline and bitmap lettering on integer grids.
const fs=require('fs')
let paths={},seed=153
const rnd=n=>Math.floor((seed=seed*16807%2147483647)/2147483647*n)
function box(x,y,w,h,c){paths[c]??='';paths[c]+='M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'z'}
function save(name,w,h){fs.writeFileSync('public/'+name+'.svg','<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'" shape-rendering="crispEdges">'+Object.entries(paths).map(([k,v])=>'<path fill="#'+k+'" d="'+v+'"/>').join('')+'</svg>');paths={}}
const sky=['302657','483477','694690','975396','cb6491','ee8585','ffb57a','ffdc91']
sky.forEach((c,i)=>box(0,i*8,168,8,c))
for(let i=0;i<65;i++){let x=rnd(168),y=rnd(27);box(x,y,1,1,'ffdfa6');if(i%10===0){box(x-1,y,3,1,'ffdfa6');box(x,y-1,1,3,'ffdfa6')}}
for(let y=-12;y<=12;y++){let r=Math.round(Math.sqrt(150-y*y));box(89-r,33+y,2*r+1,1,'fff0a8')}
for(let i=0;i<24;i++)box(rnd(156),23+rnd(22),3+rnd(17),1,'ffb294')
for(let x=0;x<168;x++){let y=43+Math.round(7*Math.sin(x/10)+4*Math.cos(x/6)+rnd(2));box(x,y,1,25,'845584')}
for(let x=0;x<168;x++)box(x,50+Math.round(4*Math.sin(x/9))+rnd(3),1,20,'533e79')
box(0,55,168,18,'d47c91')
for(let i=0;i<40;i++)box(86+rnd(18)-9,55+rnd(14),rnd(8)+1,1,'ffcf8c')
const ink='191c3a',stone='514375',gold='ffda75'
function tower(x,y,w,h){
box(x,y,w,h,ink);box(x,y+1,3,h-1,stone);box(x,y+1,1,h-1,'c57885')
for(let i=0;i<w/2+2;i++){box(x-2+i,y-i,w+4-i*2,1,'342856');box(x-2+i,y-i,2,1,'ee7f76')}
for(let j=y+4;j<y+h-2;j+=7)box(x+4,j,2,3,gold)
}
box(111,34,31,23,ink)
tower(120,22,13,31);tower(108,33,9,23);tower(136,30,9,24)
box(126,5,1,10,ink);box(127,5,8,4,'ff7159');box(134,6,5,3,'ff9757')
box(123,44,6,9,'f09c65');box(124,42,4,9,'ffde85')
for(let x=0;x<168;x++){let y=Math.min(68,47+Math.floor(Math.abs(x-134)*.52)+rnd(3),52+Math.floor(Math.abs(x-41)*.35)+rnd(3));box(x,y,1,30,'25264b');box(x,y,1,2,'594374')}
for(let i=0;i<42;i++){let x=rnd(168);if(x>66&&x<149)continue;let h=8+rnd(25);for(let j=0;j<h;j++){let w=Math.floor(j/5)+j%4;box(x-w,72-h+j,w*2+1,1,'11182f')}}
save('keep',168,72)
let glyph={A:'0e11111f111111',B:'1e11111e11111e',D:'1e11111111111e',E:'1f10101e10101f',I:'0e04040404040e',K:'11121418141211',L:'1010101010101f',N:'11191915131311',O:'0e11111111110e',P:'1e11111e101010',Q:'0e11111115120d',S:'0f10100e01011e',T:'1f040404040404',U:'1111111111110e',X:'11110a040a1111',Y:'11110a04040404'}
for(let [name,title] of Object.entries({logo:'QUESTBOOK',daily:'DAILY QUESTS',next:'NEXT UP',lines:'QUESTLINES'})){
let x=0
for(let ch of title){if(ch===' '){x+=3;continue}
glyph[ch].match(/../g).forEach((v,y)=>{for(let j=0;j<5;j++)if(parseInt(v,16)&16>>j)box(x+j,y,1,1,name==='logo'?(y<4?'ffecad':'ffbe58'):'fff6da')});x+=6}
save(name,x-1,7)}
