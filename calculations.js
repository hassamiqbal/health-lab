// Pure, testable educational estimates. No medical diagnosis or time-to-weight forecasts.
export const ACTIVITY = Object.freeze({
  sedentary: {factor:1.2,label:'Mostly seated / little activity'},
  light: {factor:1.375,label:'Light activity most days'},
  moderate: {factor:1.55,label:'Moderately active / regular exercise'},
  high: {factor:1.725,label:'Very active / physically demanding routine'}
});
const isIn = (v,min,max) => Number.isFinite(v) && v>=min && v<=max;
export const round = (v,n=0) => Number(v.toFixed(n));
export function bmi(kg,cm){
  if(!isIn(kg,40,250)||!isIn(cm,130,225)) throw new RangeError('Enter weight 40–250 kg and height 130–225 cm.');
  return kg/(cm/100)**2;
}
export function bmiCategory(value){
  if(value<18.5)return 'Below standard adult range';
  if(value<25)return 'Standard adult range';
  if(value<30)return 'Above standard adult range';
  return 'High BMI range';
}
export function restingEnergy(kg,cm,age,coefficient){
  bmi(kg,cm);
  if(!isIn(age,20,78)||!Number.isInteger(age))throw new RangeError('Supported age range: 20–78 years.');
  if(coefficient!=='male'&&coefficient!=='female')throw new RangeError('Select an equation coefficient.');
  return 10*kg+6.25*cm-5*age+(coefficient==='male'?5:-161);
}
export function bodyComposition(kg,percent){
  if(percent===null||percent===undefined||percent==='')return null;
  if(!isIn(kg,40,250)||!isIn(percent,5,60))throw new RangeError('Body fat estimate must be 5–60%.');
  return {fatKg:kg*percent/100, fatFreeKg:kg*(1-percent/100)};
}
export function estimate(p){
  const value=bmi(p.weight,p.height);
  if(!isIn(p.age,20,78)||!Number.isInteger(p.age))throw new RangeError('Supported age range: 20–78 years.');
  if(!Object.hasOwn(ACTIVITY,p.activity))throw new RangeError('Choose a usual activity level.');
  if(!['maintain','lose','strength'].includes(p.goal))throw new RangeError('Choose a goal.');
  const goalBMI=p.target===null||p.target===undefined?null:bmi(p.target,p.height);
  const comp=bodyComposition(p.weight,p.bodyFat);
  const delta=goalBMI===null?null:p.target-p.weight;
  const base={bmi:value,category:bmiCategory(value),goalBMI,delta,composition:comp,ree:null,tdee:null,intake:null,reason:'',kind:'not available'};
  if(!p.eligible){return {...base,reason:'Energy estimates are not available without a general-health eligibility check. A clinician or dietitian can tailor advice.'};}
  const ree=restingEnergy(p.weight,p.height,p.age,p.coefficient);
  const tdee=ree*ACTIVITY[p.activity].factor;
  const result={...base,ree,tdee};
  if(value<18.5||value>=40||ree<1000||tdee<1800){
    return {...result,reason:'No automated intake target for this profile. Ask a qualified clinician or dietitian to determine suitable needs.'};
  }
  if(p.goal==='lose'){
    if(value<25||goalBMI===null||goalBMI<20||delta>=0||-delta/p.weight>0.10){
      return {...result,reason:'A loss target is not automatically offered for this goal. If weight change is appropriate, discuss a realistic first milestone (often 5–10% of starting weight) with a clinician.'};
    }
    // Deliberately conservative design policy, not a universal physiological threshold.
    // No intake beneath 1,800 kcal/day, resting expenditure, or a 10% deficit.
    const deficit=Math.min(300,0.10*tdee);
    const proposed=tdee-deficit;
    if(proposed<Math.max(1800,ree)+25){
      return {...result,reason:'The conservative safety guardrail prevents an automated deficit for this profile. Consider a maintenance and strength focus with professional guidance.'};
    }
    const mid=Math.round(proposed/25)*25;
    const low=Math.max(1800,Math.ceil(ree/25)*25,Math.ceil(proposed/25)*25);
    return {...result,kind:'Conservative starting estimate',intake:{low,high:Math.max(low,mid+100)},reason:'A small, optional starting adjustment. Avoid treating the estimate as a strict limit; review energy, training performance and longer-term trends.'};
  }
  const low=Math.max(1800,Math.ceil(ree/25)*25,Math.ceil((tdee-100)/25)*25);
  const high=Math.max(low,Math.ceil((tdee+100)/25)*25);
  return {...result,kind:'Estimated maintenance range',intake:{low,high},reason:'Maintenance-focused starting range. Strength and body composition change depend on training, recovery and individual factors, not a guaranteed calorie formula.'};
}
// Gross activity calories include resting energy; extra energy is gross minus resting.
// User-entered MET level is an educational scenario, not an extra exercise requirement.
export const METS=Object.freeze({
  easy:{met:2.5,label:'Easy movement'},
  moderate:{met:4,label:'Moderate movement'},
  brisk:{met:6,label:'Vigorous movement'}
});
export function activityEnergy(weight,minutes,intensity){
  if(!isIn(weight,40,250)||!isIn(minutes,1,180)||!Object.hasOwn(METS,intensity))throw new RangeError('Choose an activity and duration from 1–180 minutes.');
  const met=METS[intensity].met;
  return {gross:met*3.5*weight/200*minutes,aboveRest:(met-1)*3.5*weight/200*minutes};
}
export function measurementHistory(logs){
  const sorted=logs.filter(l=>typeof l.date==='string'&&isIn(l.weight,40,250)).sort((a,b)=>a.date.localeCompare(b.date));
  const recent=sorted.slice(-7);
  return {sorted,latest:sorted.at(-1)||null,mean:recent.length?recent.reduce((v,l)=>v+l.weight,0)/recent.length:null,change:sorted.length>1?sorted.at(-1).weight-sorted[0].weight:null};
}
