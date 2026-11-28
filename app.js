(function(){
var T=window.TRACKS||[],P=window.PROJECTS||[],K='biodojo-v1';
var S={done:{},steps:{},quiz:{},test:{}};
try{var r=localStorage.getItem(K);if(r)S=Object.assign(S,JSON.parse(r))}catch(e){}
function save(){try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}}
var $=function(i){return document.getElementById(i)};
var pc=function(a,b){return b?Math.round(a/b*100):0};
var esc=function(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;')};
var tdone=function(t){return t.lessons.filter(function(l){return S.done[t.id+'.'+l.id]}).length};
var pdone=function(p){return p.steps.filter(function(s,i){return S.steps[p.id+'.'+i]}).length};
function totals(){var a=0,b=0;T.forEach(function(t){a+=tdone(t);b+=t.lessons.length});P.forEach(function(p){a+=pdone(p);b+=p.steps.length});return[a,b]}
var PLAN=[['Dec','Linux, Git, Python basics'],['Jan','Python for biology, SQL'],['Feb','R, tidyverse, stats'],['Mar','NGS, variants, RNA-seq'],['Apr','16S microbiome, pipelines'],['May','Flagship tool, portfolio polish']];
var Q=null;
function bar(p){return '<div class="bar2"><i style="width:'+p+'%"></i></div>'}
function ring(p){var c=251.3;return '<svg class="ring" viewBox="0 0 100 100" role="img" aria-label="Overall progress '+p+'%"><circle cx="50" cy="50" r="40" fill="none" stroke="var(--line)" stroke-width="10"/><circle cx="50" cy="50" r="40" fill="none" stroke="var(--accent)" stroke-width="10" stroke-linecap="round" stroke-dasharray="'+c+'" stroke-dashoffset="'+(c*(1-p/100))+'" transform="rotate(-90 50 50)"/><text x="50" y="57" text-anchor="middle" font-size="22">'+p+'%</text></svg>'}
function nav(h){var s='<button data-go="" class="'+(h==''?'on':'')+'">Dashboard</button>';T.forEach(function(t){s+='<button data-go="track-'+t.id+'" class="'+(h==t.id?'on':'')+'">'+t.short+'</button>'});s+='<button data-go="projects" class="'+(h=='projects'?'on':'')+'">Projects</button>';$('nav').innerHTML=s}
function home(){
var t=totals(),p=pc(t[0],t[1]),next=null;
T.some(function(x){return x.lessons.some(function(l,i){if(!S.done[x.id+'.'+l.id]){next='lesson-'+x.id+'-'+i;return true}})});
var s='<div class="hero"><div><h1>Learn bioinformatics by doing</h1><p>6-month self-study plan for a genetics student. '+t[0]+' of '+t[1]+' items done (lessons + project steps).</p><div class="actions">'+(next?'<button class="btn" data-go="'+next+'">Continue where I left off</button>':'<span class="pill">All done. Great work.</span>')+'</div></div>'+ring(p)+'</div>';
s+='<h2 class="sec">Courses</h2><div class="grid">';
T.forEach(function(x){var d=tdone(x),n=x.lessons.length,b=S.test[x.id];s+='<button class="card" data-go="track-'+x.id+'"><h3>'+x.name+'</h3><p>'+x.blurb+'</p>'+bar(pc(d,n))+'<div class="meta"><span>'+d+'/'+n+' lessons</span><span>'+pc(d,n)+'%'+(b!=null?' · test '+b+'%':'')+'</span></div></button>'});
var pd=0,pn=0;P.forEach(function(q){pd+=pdone(q);pn+=q.steps.length});
s+='<button class="card" data-go="projects"><h3>Portfolio projects</h3><p>Real public datasets, GitHub-ready. Tick each step as you finish it.</p>'+bar(pc(pd,pn))+'<div class="meta"><span>'+pd+'/'+pn+' steps</span><span>'+pc(pd,pn)+'%</span></div></button></div>';
s+='<h2 class="sec">6-month rhythm</h2><div class="plan">'+PLAN.map(function(m){return '<div><b>'+m[0]+'</b>'+m[1]+'</div>'}).join('')+'</div>';
s+='<p class="note">Progress is saved in this browser only. Rule: read, close the page, then write the code yourself before checking the answer.</p><div class="actions"><button class="btn alt" data-reset="1">Reset all progress</button></div>';
return s}
function track(id){
var t=T.filter(function(x){return x.id==id})[0];if(!t)return home();
var s='<button class="back" data-go="">&larr; Dashboard</button><h1>'+t.name+'</h1><p class="note">'+t.blurb+'</p>'+bar(pc(tdone(t),t.lessons.length))+'<div class="meta"><span>'+tdone(t)+'/'+t.lessons.length+' lessons</span><span>'+pc(tdone(t),t.lessons.length)+'%</span></div><h2 class="sec">Lessons</h2>';
t.lessons.forEach(function(l,i){var k=t.id+'.'+l.id,z=S.quiz[k];s+='<div class="row" data-go="lesson-'+id+'-'+i+'"><div class="chk '+(S.done[k]?'on':'')+'">'+(S.done[k]?'&#10003;':'')+'</div><div class="t"><b>'+(i+1)+'. '+l.title+'</b><span>'+l.q.length+' quiz questions'+(z!=null?' · best '+z+'%':'')+'</span></div></div>'});
var b=S.test[id];s+='<div class="box"><h3>Final test</h3><p class="note" style="margin:0">Up to 10 shuffled questions from all lessons in this course.'+(b!=null?' Best: '+b+'%.':'')+'</p><div class="actions"><button class="btn" data-go="test-'+id+'">Start test</button></div></div>';
return s}
function qhtml(){
var s='',a=Q.ans,n=0,ok=0;
Q.qs.forEach(function(q,i){s+='<div class="q"><p>'+(i+1)+'. '+q.q+'</p>';
q.o.forEach(function(o,j){var c='';if(a[i]!=null){if(j==q.a)c=' ok';else if(j==a[i])c=' no'}s+='<button class="opt'+c+'" data-q="'+i+'" data-o="'+j+'"'+(a[i]!=null?' disabled':'')+'>'+o+'</button>'});
if(a[i]!=null){n++;if(a[i]==q.a)ok++;s+='<div class="exp">'+(a[i]==q.a?'Correct. ':'Not quite. ')+q.e+'</div>'}s+='</div>'});
if(n==Q.qs.length){var p=pc(ok,n);s+='<div class="q"><b>Score: '+ok+'/'+n+' ('+p+'%)</b><div class="actions"><button class="btn alt" data-retry="1">Try again</button></div></div>';
if(Q.fin!=p||Q.fin==null){Q.fin=p;if(Q.kind=='test'){S.test[Q.id]=Math.max(S.test[Q.id]||0,p)}else{S.quiz[Q.key]=Math.max(S.quiz[Q.key]||0,p)}save()}}
return s}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),x=a[i];a[i]=a[j];a[j]=x}return a}
function lesson(id,i){
var t=T.filter(function(x){return x.id==id})[0],l=t&&t.lessons[i];if(!l)return home();
var k=t.id+'.'+l.id;Q={kind:'lesson',key:k,qs:l.q,ans:[],fin:null};
var s='<button class="back" data-go="track-'+id+'">&larr; '+t.name+'</button><h1>'+(i+1)+'. '+l.title+'</h1>';
s+='<div class="box"><h3>Learning objectives</h3><ul>'+l.obj.map(function(o){return '<li>'+o+'</li>'}).join('')+'</ul></div>';
s+='<div class="box"><h3>Key ideas</h3>'+l.notes.map(function(n){return n[0]=='>'?'<pre>'+esc(n.slice(1))+'</pre>':'<p style="margin:6px 0">'+n+'</p>'}).join('')+'</div>';
s+='<div class="box"><h3>Hands-on task</h3><p style="margin:0">'+l.task+'</p></div>';
s+='<div class="box"><h3>Check yourself</h3><div id="quiz">'+qhtml()+'</div></div>';
s+='<div class="actions"><button class="btn" data-done="'+k+'" id="donebtn">'+(S.done[k]?'Marked done (tap to undo)':'Mark lesson as done')+'</button>';
if(l!==t.lessons[t.lessons.length-1])s+='<button class="btn alt" data-go="lesson-'+id+'-'+(i+1)+'">Next lesson</button>';
return s+'</div>'}
function test(id){
var t=T.filter(function(x){return x.id==id})[0];if(!t)return home();
var all=[];t.lessons.forEach(function(l){all=all.concat(l.q)});Q={kind:'test',id:id,qs:shuffle(all).slice(0,10),ans:[],fin:null};
return '<button class="back" data-go="track-'+id+'">&larr; '+t.name+'</button><h1>Final test: '+t.name+'</h1><p class="note">Answer without looking at notes. Aim for 80% or higher before moving on.</p><div class="box"><div id="quiz">'+qhtml()+'</div></div>'}
function projects(){
var s='<h1>Portfolio projects</h1><p class="note">Each project = one GitHub repo with a README, figures and a short report. Verify every accession on NCBI/GEO before you download.</p>';
P.forEach(function(p){var d=pdone(p);s+='<details class="box proj"><summary>'+p.name+' <span class="pill">'+pc(d,p.steps.length)+'%</span></summary>';
s+='<p><b>Question:</b> '+p.question+'</p><p><b>Data:</b> '+p.data+'</p><p><b>Tools:</b> '+p.tools.map(function(x){return '<span class="tag">'+x+'</span>'}).join('')+'</p><h3>Steps</h3>';
p.steps.forEach(function(x,i){var k=p.id+'.'+i;s+='<div class="step" data-step="'+k+'"><div class="chk '+(S.steps[k]?'on':'')+'">'+(S.steps[k]?'&#10003;':'')+'</div><div>'+x+'</div></div>'});
s+='<p><b>Outputs:</b> '+p.outputs+'</p><p><b>Watch out:</b> '+p.limits+'</p><p class="note"><b>Interview angle:</b> '+p.interview+'</p></details>'});
return s}
function route(){
var h=location.hash.slice(1),a=h.split('-'),v;
if(a[0]=='track')v=track(a[1]);else if(a[0]=='lesson')v=lesson(a[1],+a[2]);else if(a[0]=='test')v=test(a[1]);else if(a[0]=='projects')v=projects();else{v=home();h=''}
$('app').innerHTML=v;nav(a[0]=='lesson'||a[0]=='test'?a[1]:(a[0]=='track'?a[1]:h));pct();window.scrollTo(0,0)}
function pct(){var t=totals();$('pct').textContent=pc(t[0],t[1])+'% done'}
function go(h){if(location.hash.slice(1)==h)route();else location.hash=h}
document.addEventListener('click',function(e){
var el=e.target.closest('[data-go],[data-done],[data-step],[data-q],[data-retry],[data-reset]');if(!el&&!e.target.closest('#home'))return;
if(!el){go('');return}
var d=el.dataset;
if(d.go!==undefined){go(d.go)}
else if(d.done){S.done[d.done]=!S.done[d.done];save();el.textContent=S.done[d.done]?'Marked done (tap to undo)':'Mark lesson as done';pct()}
else if(d.step){S.steps[d.step]=!S.steps[d.step];save();var o=document.querySelectorAll('details[open]'),ix=[].map.call(o,function(x){return x.querySelector('summary').textContent});var y=window.scrollY;route();document.querySelectorAll('details').forEach(function(x){if(ix.indexOf(x.querySelector('summary').textContent)>-1)x.open=true});window.scrollTo(0,y)}
else if(d.q!==undefined){Q.ans[+d.q]=+d.o;$('quiz').innerHTML=qhtml();pct()}
else if(d.retry){Q.ans=[];Q.fin=null;$('quiz').innerHTML=qhtml()}
else if(d.reset){if(el.dataset.sure){S={done:{},steps:{},quiz:{},test:{}};save();route()}else{el.dataset.sure=1;el.textContent='Tap again to confirm reset'}}
});
window.addEventListener('hashchange',route);route();
})();
