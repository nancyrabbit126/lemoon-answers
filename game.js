const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const files=['seat','0','1','friends','paper'],sheets=[],pending=[],logo=$('#brand img')
function fetchSheet(k){
 if(!pending[k])pending[k]=new Promise((ok,fail)=>{
  const image=new Image()
  image.onload=()=>{sheets[k]=image;ok(image)}
  image.onerror=()=>{pending[k]=null;fail(Error(files[k]))}
  image.src=files[k]+'.webp'
 })
 return pending[k]
}
let tipTimer
function tip(t){
 clearTimeout(tipTimer);$('#toast').textContent=t;$('#toast').hidden=false
 tipTimer=setTimeout(()=>$('#toast').hidden=true,2500)
}
function warm(k){fetchSheet(k).catch(()=>{})}
function idle(cb){if(window.requestIdleCallback)requestIdleCallback(cb,{timeout:1200});else setTimeout(cb,400)}
window.addEventListener('load',()=>idle(()=>{
 if(navigator.connection?.saveData)return
 warm(0);const im=new Image();im.src='open.webp'
}))
const map=[[0,0],[1,2],[2,0],[2,1],[3,0],[3,1],[2,2],[3,2],[2,3],[1,0],[1,3],[1,1]]
const music=$('audio'),sound=$('#sound')
music.volume=.54
let mute=false,ac
function play(){if(!mute&&music.paused)music.play().catch(()=>{})}
function statusMusic(){let on=!music.paused&&!mute;sound.classList.toggle('on',on);sound.setAttribute('aria-pressed',on);sound.title=on?'关闭背景音乐':'开启背景音乐'}
music.onplay=music.onpause=statusMusic;statusMusic()
sound.onclick=()=>{mute=!music.paused;if(mute)music.pause();else play();statusMusic()}
document.addEventListener('click',e=>{if(!sound.contains(e.target))play()},true)
function rustle(){
 if(mute)return
 try{
 ac??=new (window.AudioContext||window.webkitAudioContext)()
 ac.resume();let n=ac.createBuffer(1,ac.sampleRate*.38|0,ac.sampleRate),d=n.getChannelData(0)
 for(let i=0;i<d.length;i++)d[i]=(Math.random()-.5)*.07*Math.sin(Math.PI*i/d.length)**2
 let src=ac.createBufferSource(),f=ac.createBiquadFilter();src.buffer=n;f.type='bandpass';f.frequency.setValueAtTime(700,ac.currentTime);f.frequency.exponentialRampToValueAtTime(4300,ac.currentTime+.34);src.connect(f).connect(ac.destination);src.start()
 }catch{}
}
let who=0,page=0,mode='home',switching=false,timer,hop,previous=-1
const ask=$('#ask'),num=$('#num'),check=$('#include'),card=$('#card'),bubble=$('#bubble')
const pad=x=>String(x).padStart(3,'0')
function drawToy(ctx,id,x,y,size){
 let [a,b]=map[id],s=sheets[a],w=s.height/([1,2].includes(a)?2:1)
 ctx.drawImage(s,a===3?b*w:b%2*w,a===3?0:Math.floor(b/2)*w,w,w,x,y,size,size)
}
function display(id){
 who=(id+12)%12
 bubble.hidden=true
 let [cn,en,bio]=people[who]
 $('#name').textContent=cn;$('#en').textContent=en;$('#bio').textContent=bio.replace('事情，但','事情，\n但')
 $('#count').textContent=String(who+1).padStart(2,'0')+' / 12'
 const selected=who,group=map[who][0]
 all('.toy').forEach(c=>{c.width=c.height=540;c.setAttribute('aria-label',cn)})
 fetchSheet(group).then(()=>{
   if(selected!==who)return
   all('.toy').forEach(c=>drawToy(c.getContext('2d'),who,0,0,540))
   if(!navigator.connection?.saveData)idle(()=>{if(mode==='choose'&&selected===who)warm(map[(who+1)%12][0])})
 }).catch(()=>tip('图片加载失败，请切换角色重试'))
}
function flip(){
 rustle()
 let f=document.createElement('div');f.className='flip';$('main').append(f);setTimeout(()=>f.remove(),690)
}
function show(id){
 clearTimeout(timer);clearInterval(hop)
 mode=id;all('section').forEach(s=>s.hidden=s.id!==id)
 $('.skin').hidden=['home','result'].includes(id)
 $('#brand').hidden=id==='result';$('.back').hidden=id!=='result'
 if(id==='choose'){
 $('#title').textContent=switching?'还想听谁的答案？':'今天，你想听谁的答案？'
 $('#choose .primary').textContent=switching?'听听你的答案':'就问你啦'
 display(who)
 }
 if(id==='question'||id==='number')warm(4)
 if(id==='result')render().catch(()=>tip('请检查网络后重试'))
 window.scrollTo(0,0)
}
function navigate(id){show(id);flip()}
function reset(id){switching=false;ask.value='';ask.oninput();num.value='';num.oninput();check.checked=false;page=0;show(id)}
$('#brand').onclick=()=>reset('home')
all('#home button').forEach(b=>b.onclick=()=>navigate('choose'))
function step(d){display(who+d);$('#pet').animate([{opacity:.2,transform:'translateX('+d*12+'px)'},{opacity:1,transform:'none'}],200)}
all('.arrow').forEach((b,i)=>b.onclick=()=>step(i?1:-1))
$('.minor').onclick=()=>step(1+Math.floor(Math.random()*11))
let start=0,swiped=false
$('.carousel').addEventListener('touchstart',e=>{swiped=false;start=e.touches[0].clientX},{passive:true})
$('.carousel').addEventListener('touchend',e=>{let delta=e.changedTouches[0].clientX-start;if(Math.abs(delta)>36){swiped=true;step(delta<0?1:-1);setTimeout(()=>swiped=false,350)}})
let bubbleTime
$('#pet').onclick=()=>{
 if(swiped)return
 let lines=people[who][4].split('/'),k
 do{k=Math.floor(Math.random()*lines.length)}while(k===previous)
 previous=k;bubble.textContent=lines[k];bubble.hidden=false
 clearTimeout(bubbleTime);bubbleTime=setTimeout(()=>bubble.hidden=true,2450)
 $('#pet').animate([{transform:'translateY(0)'},{transform:'translateY(-7px) rotate(3deg)'},{transform:'translateY(0)'}],370)
}
$('#choose .primary').onclick=()=>switching?show('result'):navigate('question')
ask.oninput=()=>$('.counter').textContent=[...ask.value].length+' / 60'
$('#question .primary').onclick=()=>{if(!ask.value.trim()){ask.value='';ask.placeholder='先写下想问的问题吧';ask.focus();ask.oninput();return}navigate('number')}
num.oninput=()=>{
 let v=num.value.normalize('NFKC')
 all('#digits span').forEach((s,i)=>s.textContent=/^\d{0,3}$/.test(v)?pad(v)[i]:'–')
 $('#range').textContent='请输入 1～200 之间的整数'
}
num.onfocus=()=>num.select()
function reveal(){
 let v=num.value.normalize('NFKC')
 if(!/^\d{1,3}$/.test(v)||+v<1||+v>200){$('#range').textContent='这本书只有 200 页哦，再选一个数字吧。';num.focus();num.select();return}
 num.blur();page=+v;show('turn')
 $('#wait p').textContent=people[who][3]
 let t=0
 function tick(){$('#wait strong').textContent='PAGE '+pad(t===3?page:Math.floor(Math.random()*200+1));if(t<3)flip();t++}
 tick();hop=setInterval(tick,500);timer=setTimeout(()=>show('result'),1920)
}
$('#number .primary').onclick=reveal
num.onkeydown=e=>{if(e.key==='Enter')reveal()}
document.addEventListener('keydown',e=>{if(mode==='choose'&&e.key.startsWith('Arrow'))step(e.key==='ArrowLeft'?-1:1)})
$('.back').onclick=()=>{switching=false;show('number')}
$('nav button').onclick=()=>{switching=true;show('choose')}
$('nav button:last-child').onclick=()=>reset('choose')
function lines(ctx,s,max){
 let list=[],line=''
 for(let char of s){if(ctx.measureText(line+char).width>max&&!/[，。！？、]/.test(char)){list.push(line);line=''}line+=char}
 if(line)list.push(line);return list
}
async function render(){
 await Promise.all([fetchSheet(map[who][0]),fetchSheet(4),logo.decode()])
 if(mode!=='result')return
 const c=card.getContext('2d'),ans=answers[page-1][who]
 c.drawImage(sheets[4],0,0,1080,1440);c.save();c.translate(540,720);c.rotate(-.063);c.translate(0,-720)
 c.globalCompositeOperation='multiply';c.fillStyle='#72391f';c.textAlign='center'
 c.drawImage(logo,-233,151,466,47)
 c.font='bold 40px Arial,sans-serif';c.fillText('PAGE '+pad(page),0,270)
 c.globalCompositeOperation='source-over';c.shadowColor='#4926093b';c.shadowOffsetY=13;c.shadowOffsetX=-12;c.shadowBlur=19
 let size=check.checked?450:558
 drawToy(c,who,-size/2,316,size);c.shadowColor='transparent'
 c.globalCompositeOperation='multiply'
 let y=993
 if(check.checked){
 c.font='500 34px sans-serif';let q=lines(c,ask.value.trim().replace(/\s+/g,' '),734)
 q.forEach((l,i)=>c.fillText(l,0,836+50*i));y=836+q.length*50+60
 }
 c.font='bold 51px sans-serif'
 let rows=ans==='面团还在发酵呢，再等一等，会更松软的。'?['面团还在发酵呢，','再等一等，会更松软的。']:ans.match(/[^。！？]+[。！？]?/g).flatMap(s=>lines(c,s,741))
 if(rows.length>3||rows.some(l=>c.measureText(l).width>790)){c.font='bold 46px sans-serif';rows=lines(c,ans,741)}
 rows.forEach((l,i)=>c.fillText(l,0,y+i*76));c.restore()
 card.setAttribute('aria-label','第'+page+'页，'+ans)
}
check.onchange=()=>render().catch(()=>tip("请检查网络后重试"))
const dialog=$('dialog')
$('#result .primary').onclick=async()=>{
 let data
 try{
  await render()
  if(mode!=='result')return
  data=URL.createObjectURL(await new Promise(resolve=>card.toBlob(resolve,'image/png')))
 }catch{tip('图片尚未就绪，请稍后重试');return}
 $('dialog img').src=data;$('dialog a').href=data;$('dialog a').download='乐梦之境-'+pad(page)+'.png'
 if(dialog.showModal){if(!dialog.open)dialog.showModal()}else dialog.setAttribute('open','')
}
$('dialog button').onclick=()=>dialog.close?dialog.close():dialog.removeAttribute('open')
dialog.onclose=()=>{const oldUrl=$('dialog img').src;setTimeout(()=>URL.revokeObjectURL(oldUrl),30000);$('dialog a').removeAttribute('href');$('dialog img').removeAttribute('src')}
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
document.querySelectorAll('.inside h1,.inside p,.inside .eyebrow,#digits,h2').forEach(el=>el.classList.add('ink'))

for(const el of [ask,num]){
 el.addEventListener('focus',()=>setTimeout(()=>{
  if(document.activeElement===el)el.scrollIntoView({block:'center',behavior:'smooth'})
 },320))
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&mode!=='home')play()})
window.addEventListener('pageshow',e=>{if(e.persisted&&mode!=='home')play()})
