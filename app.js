import {estimate, activityEnergy, bodyComposition, measurementHistory, round} from './calculations.js';
import {WORKOUTS, ALL_EXERCISES} from './workouts.js';
const $=id=>document.getElementById(id);
const KEY='health-lab:v1';
const blank=()=>({profile:null,measurements:[],lifts:[],checks:{}});
let state=blank();
let storageAvailable=true;
try{
  const saved=JSON.parse(localStorage.getItem(KEY)||'null');
  if(saved&&typeof saved==='object'){
    state={profile:saved.profile&&typeof saved.profile==='object'?saved.profile:null,measurements:Array.isArray(saved.measurements)?saved.measurements:[],lifts:Array.isArray(saved.lifts)?saved.lifts:[],checks:saved.checks&&typeof saved.checks==='object'?saved.checks:{}};
  }
}catch{storageAvailable=false;}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(state));}catch{storageAvailable=false;}if(!storageAvailable)document.querySelector('.privacy').textContent='Storage unavailable — export before closing';};
const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');};
const n=id=>$(id).value===''?null:Number($(id).value);
const fmt=(v,dec=0)=>v===null||v===undefined||!Number.isFinite(v)?'—':Number(v.toFixed(dec)).toLocaleString(undefined,{minimumFractionDigits:dec,maximumFractionDigits:dec});
const write=(id,str)=>{$(id).textContent=str;};
const dateOk=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&d<=today()&&!Number.isNaN(new Date(d+'T00:00:00').getTime());
let current=null;
function getProfile(){
  return {age:n('age'),height:n('height'),weight:n('weight'),coefficient:$('coefficient').value,activity:$('activity').value,goal:$('goal').value,target:n('target'),bodyFat:n('bodyFat'),eligible:$('eligible').checked};
}
function fill(p){
  for(const id of ['age','height','weight','coefficient','activity','goal','target','bodyFat'])$(id).value=p[id]??'';
  $('eligible').checked=p.eligible===true;
}
function renderProfile(p, persist=true){
  const r=estimate(p);current=p;
  write('bmi-value',fmt(r.bmi,1));write('bmi-category',r.category);
  write('ree-value',fmt(r.ree));write('tdee-value',fmt(r.tdee));
  write('goal-value',r.delta===null?'—':(r.delta===0?'0 kg':fmt(Math.abs(r.delta),1)+' kg'));
  write('goal-caption',r.delta===null?'Optional weight goal':r.delta===0?'Current weight equals goal':(r.delta<0?'Below':'Above')+' current weight · goal BMI '+fmt(r.goalBMI,1));
  write('intake-kind',r.intake?r.kind:'Daily intake estimate');
  write('intake-value',r.intake?fmt(r.intake.low)+'–'+fmt(r.intake.high)+' kcal':'—');
  write('intake-note',r.reason);
  write('fat-value',r.composition?fmt(r.composition.fatKg,1)+' kg':'—');write('lean-value',r.composition?fmt(r.composition.fatFreeKg,1)+' kg':'—');
  $('fat-segment').style.width=r.composition?p.bodyFat+'%':'0%';
  $('fat-segment').parentElement.style.background=r.composition?'#476b59':'#e3e8e1';
  if(persist){state.profile=p;save();}
  if(!$('checkin-weight').value)$('checkin-weight').value=p.weight;
  $('profile-error').classList.remove('sample-note');write('profile-error','');write('activity-result',p.eligible?'Choose duration and intensity for a completed session.':'Activity energy estimates require the eligibility check.');
}
$('profile-form').addEventListener('submit',e=>{
  e.preventDefault();
  try{renderProfile(getProfile());}catch(err){$('profile-error').classList.remove('sample-note');write('profile-error',err.message);}
});
$('demo').addEventListener('click',()=>{
  // Synthetic sample, never based on a person's actual profile.
  const sample={age:35,height:178,weight:82,coefficient:'male',activity:'moderate',goal:'maintain',target:80,bodyFat:23,eligible:true};
  fill(sample);renderProfile(sample,false);$('profile-error').classList.add('sample-note');write('profile-error','Sample only — calculate to save your own profile.');
});
$('activity-form').addEventListener('submit',e=>{
  e.preventDefault();
  if(!current||!current.eligible){write('activity-result','Complete an eligible profile first.');return;}
  try{const a=activityEnergy(current.weight,n('minutes'),$('intensity').value);
    write('activity-result','Approx. '+fmt(a.gross)+' kcal total · '+fmt(a.aboveRest)+' kcal above resting energy. Not a target or a precise measurement.');
  }catch(err){write('activity-result',err.message);}
});
function make(tag,text,cls){
  const e=document.createElement(tag);if(text!==null&&text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;
}
function renderWorkouts(){
  const holder=$('workouts');holder.replaceChildren();
  const key=today();
  const checked=Array.isArray(state.checks[key])?state.checks[key]:[];
  for(const workout of WORKOUTS){
    const card=make('article',null,'panel training-card');
    const pic=make('div',null,'training-img '+workout.id);pic.setAttribute('aria-hidden','true');
    const content=make('div',null,'training-content');
    const title=make('div',null,'training-title');
    title.append(make('h3',workout.title),make('span',workout.day));
    content.append(title,make('p',workout.focus,'focus'));
    const completion=make('p','','small');
    const update=()=>{completion.textContent=workout.exercises.filter(x=>(state.checks[key]||[]).includes(x.name)).length+' / '+workout.exercises.length+' completed today';};
    for(const ex of workout.exercises){
      const label=make('label',null,'exercise');const checkbox=document.createElement('input');checkbox.type='checkbox';checkbox.checked=checked.includes(ex.name);
      const text=make('div');text.append(make('strong',ex.name),make('span',ex.sets+' sets × '+ex.reps+' reps · '+ex.rest+' rest','scheme'),make('small',ex.cue));
      checkbox.addEventListener('change',()=>{
        const entries=new Set(Array.isArray(state.checks[key])?state.checks[key]:[]);
        checkbox.checked?entries.add(ex.name):entries.delete(ex.name);state.checks[key]=[...entries];
        // Limit obsolete daily checks to 90 days.
        for(const old of Object.keys(state.checks).sort().slice(0,-90))delete state.checks[old];
        save();update();
      });
      label.append(checkbox,text);content.append(label);
    }
    update();content.append(completion);card.append(pic,content);holder.append(card);
  }
}
function makeRemove(onClick){const b=make('button','Remove','remove');b.type='button';b.addEventListener('click',onClick);return b;}
function rowEmpty(body,message,colspan){const tr=make('tr');const cell=make('td',message,'empty-row');cell.colSpan=colspan;tr.append(cell);body.append(tr);}
function renderMeasurements(){
  const body=$('measurements');body.replaceChildren();
  const history=measurementHistory(state.measurements);
  if(!history.sorted.length)rowEmpty(body,'No check-ins recorded.',6);
  for(const m of [...history.sorted].reverse()){
    const tr=make('tr');let lean=null;try{lean=bodyComposition(m.weight,m.fat)?.fatFreeKg;}catch{}
    for(const x of [m.date,fmt(m.weight,1),fmt(m.waist,1),fmt(m.fat,1),fmt(lean,1)])tr.append(make('td',x));
    const remove=make('td');remove.append(makeRemove(()=>{state.measurements=state.measurements.filter(x=>x.date!==m.date);save();renderMeasurements();}));tr.append(remove);body.append(tr);
  }
  write('trend-summary',history.mean===null?'No check-ins yet':'Last '+Math.min(7,history.sorted.length)+' check-in average: '+fmt(history.mean,1)+' kg');
  drawChart(history.sorted);
}
function drawChart(logs){
  const c=$('chart');const cssWidth=Math.max(250,c.clientWidth);const cssHeight=210;const dpr=window.devicePixelRatio||1;
  c.width=cssWidth*dpr;c.height=cssHeight*dpr;const ctx=c.getContext('2d');ctx.scale(dpr,dpr);
  ctx.clearRect(0,0,cssWidth,cssHeight);ctx.font='12px system-ui';ctx.fillStyle='#61716a';
  if(!logs.length){ctx.textAlign='center';ctx.fillText('Your check-in history will appear here',cssWidth/2,cssHeight/2);return;}
  const values=logs.map(l=>l.weight);const min=Math.floor(Math.min(...values)-1),max=Math.ceil(Math.max(...values)+1);
  const left=42,right=cssWidth-16,top=16,bottom=cssHeight-30;
  const times=logs.map(l=>new Date(l.date+'T00:00:00').getTime());
  const x=i=>logs.length===1?(left+right)/2:left+(right-left)*(times[i]-times[0])/(times.at(-1)-times[0]);
  const y=v=>bottom-(v-min)/(max-min)*(bottom-top);
  ctx.textAlign='right';ctx.strokeStyle='#e1e7df';ctx.lineWidth=1;
  for(let i=0;i<5;i++){const val=min+(max-min)*i/4;const vy=y(val);ctx.beginPath();ctx.moveTo(left,vy);ctx.lineTo(right,vy);ctx.stroke();ctx.fillText(fmt(val,1),left-6,vy+4);}
  ctx.strokeStyle='#175b46';ctx.lineWidth=2.5;ctx.beginPath();values.forEach((v,i)=>i?ctx.lineTo(x(i),y(v)):ctx.moveTo(x(i),y(v)));ctx.stroke();
  ctx.fillStyle='#175b46';for(let i=0;i<values.length;i++){ctx.beginPath();ctx.arc(x(i),y(values[i]),3.6,0,Math.PI*2);ctx.fill();}
  ctx.fillStyle='#61716a';ctx.textAlign='left';ctx.fillText(logs[0].date,left,cssHeight-9);
  if(logs.length>1){ctx.textAlign='right';ctx.fillText(logs.at(-1).date,right,cssHeight-9);}
}
$('measurement-form').addEventListener('submit',e=>{
  e.preventDefault();const m={date:$('checkin-date').value,weight:n('checkin-weight'),waist:n('checkin-waist'),fat:n('checkin-fat')};
  if(!dateOk(m.date)||!Number.isFinite(m.weight)||m.weight<40||m.weight>250||(m.waist!==null&&(m.waist<40||m.waist>200))||(m.fat!==null&&(m.fat<5||m.fat>60))){write('checkin-error','Enter valid measurements and a date no later than today.');return;}
  state.measurements=state.measurements.filter(x=>x.date!==m.date);state.measurements.push(m);save();renderMeasurements();write('checkin-error','');
});
function renderLifts(){
  const body=$('strength-logs');body.replaceChildren();
  const history=[...state.lifts].filter(l=>ALL_EXERCISES.includes(l.exercise)&&dateOk(l.date)).sort((a,b)=>b.date.localeCompare(a.date));
  if(!history.length)rowEmpty(body,'No strength sessions logged.',5);
  for(const lift of history){
    const tr=make('tr');for(const x of [lift.date,lift.exercise,fmt(lift.load,2),lift.sets+' × '+lift.reps])tr.append(make('td',x));
    const cell=make('td');cell.append(makeRemove(()=>{state.lifts=state.lifts.filter(l=>l.id!==lift.id);save();renderLifts();}));tr.append(cell);body.append(tr);
  }
}
$('strength-form').addEventListener('submit',e=>{
  e.preventDefault();const lift={id:crypto.randomUUID?crypto.randomUUID():String(Date.now())+'-'+Math.random().toString(36).slice(2),date:$('lift-date').value,exercise:$('lift-exercise').value,load:n('lift-load'),reps:n('lift-reps'),sets:n('lift-sets')};
  if(!dateOk(lift.date)||!ALL_EXERCISES.includes(lift.exercise)||!Number.isFinite(lift.load)||lift.load<0||lift.load>500||!Number.isInteger(lift.reps)||lift.reps<1||lift.reps>60||!Number.isInteger(lift.sets)||lift.sets<1||lift.sets>10){write('lift-error','Enter a valid working set and date.');return;}
  state.lifts.push(lift);save();renderLifts();write('lift-error','');
});
function csv(rows,filename){
  const quote=v=>'"'+String(v??'').replaceAll('"','""')+'"';
  const url=URL.createObjectURL(new Blob([rows.map(r=>r.map(quote).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
$('export').addEventListener('click',()=>csv([['date','weight_kg','waist_cm','body_fat_pct'],...measurementHistory(state.measurements).sorted.map(m=>[m.date,m.weight,m.waist,m.fat])],'health-lab-checkins.csv'));
$('export-strength').addEventListener('click',()=>csv([['date','exercise','load_kg','sets','reps'],...state.lifts.map(l=>[l.date,l.exercise,l.load,l.sets,l.reps])],'health-lab-strength.csv'));
$('clear').addEventListener('click',()=>{
  if(!confirm('Clear all Health Lab measurements, profile and training history from this browser? Export first if you want a copy.'))return;
  try{localStorage.removeItem(KEY);}catch{}
  window.location.reload();
});
for(const exercise of ALL_EXERCISES){const option=make('option',exercise);option.value=exercise;$('lift-exercise').append(option);}
$('checkin-date').value=today();$('lift-date').value=today();$('checkin-date').max=today();$('lift-date').max=today();
if(state.profile){try{fill(state.profile);renderProfile(state.profile,false);}catch{write('profile-error','Saved profile needs updating.');}}
renderWorkouts();renderMeasurements();renderLifts();
window.addEventListener('resize',()=>drawChart(measurementHistory(state.measurements).sorted));
