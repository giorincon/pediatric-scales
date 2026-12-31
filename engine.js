/* Pediatric Clinical Scales Pro 0.1.1 — calculation logic, no external dependencies */
(function(root){
const grades=['0','1','2','3A','3B','4','5'];
const int=(v,min,max)=>v!==''&&v!==null&&v!==undefined&&Number.isInteger(Number(v))&&Number(v)>=min&&Number(v)<=max;
const num=(v,min,max)=>v!==''&&v!==null&&v!==undefined&&Number.isFinite(Number(v))&&Number(v)>=min&&Number(v)<=max;
const yes=v=>v==='yes';
const scanWeights={riskCancer:1,intensive:1,giSymptoms:2,poorIntake:2,weightLoss:2,undernutrition:2};
const smogGroups={S:{petechiae:[0,1,2,3],ecchymoses:[0,1,2,3],subcut:[0,1,2,3],wounds:[0,1,2,3]},M:{epistaxis:[0,1,2,3,4],gingival:[0,1,2,3],bullae:[0,1,2,3],oralTrauma:[0,1,2,3],conjunctival:[0,1,2,3]},O:{gi:[0,1,2,3,4],lung:[0,1,2,3,4],hematuria:[0,1,2,3,4],menses:[0,1,2,3,4],muscle:[0,1,2,3,4],joint:[0,1,2,3,4],ocular:[0,2,3,4],intracranial:[0,2,3,4],internal:[0,3,4]}};
const isthKeys=['nose','skin','minorWounds','oral','gi','urine','dental','surgery','menses','postpartum','muscle','joint','cns','other'];
const inGrades=(v,g)=>(typeof v==='number'||typeof v==='string'&&v.trim()!=='')&&g.includes(Number(v));
function evaluate(id,v){
 let n=Number(v.score), a=Number(v.age), score, key, alert=false;
 switch(id){
 case 'ba': case 'who': {const g=id==='ba'?grades:['0','1','2','3','4']; if(!g.includes(v.grade)||!yes(v.complete)) return null; score=v.grade; key=id+v.grade; alert=id==='ba'?['4','5'].includes(score):['3','4'].includes(score);break;}
 case 'lansky':case 'kps': if(!num(v.age,id==='lansky'?1:16,id==='lansky'?15.999999:120)||!int(v.score,0,100)||n%10!==0)return null;score=n;key=id+n;break;
 case 'scan': if(!Object.keys(scanWeights).every(k=>['yes','no'].includes(v[k])))return null;score=Object.entries(scanWeights).reduce((s,[k,w])=>s+(yes(v[k])?w:0),0);key=score>=3?'scanPositive':'scanNegative';break;
 case 'smog': {if(v.fatal==='yes'){score='5';key='fatal';alert=true;break;} if(v.fatal!=='no'||!yes(v.complete))return null;let maxima={};for(const [domain,items] of Object.entries(smogGroups)){if(!Object.entries(items).every(([k,g])=>inGrades(v[k],g)||(k==='menses'&&v[k]==='na')))return null;maxima[domain]=Math.max(...Object.keys(items).map(k=>v[k]==='na'?0:Number(v[k])));}score=`S${maxima.S}M${maxima.M}O${maxima.O}`+(Number(v.intracranial)>0?` (ICH ${v.intracranial})`:'');key='smogProfile';alert=Number(v.intracranial)>0||maxima.M===4||maxima.O===4;break;}
 case 'isth': if(!num(v.age,0,17.999999)||!yes(v.complete)||!['female','male','other'].includes(v.sex)||!isthKeys.every(k=>inGrades(v[k],k==='cns'?[0,3,4]:[0,1,2,3,4])||(['dental','surgery','menses','postpartum'].includes(k)&&v[k]==='na')))return null;score=isthKeys.reduce((s,k)=>s+(v[k]==='na'?0:Number(v[k])),0);key=score<=2?'isthRef':score===3&&a>=12&&v.sex==='female'?'isthAdolescent':'isthHigh';break;
 case 'nrs': if(!num(v.age,8,120)||!yes(v.complete)||!int(v.score,0,10))return null;score=n;key=n===0?'painZero':n===10?'painMax':'painReported';break;
 case 'flacc': if(!num(v.age,2,84)||!yes(v.complete)||!['face','legs','activity','cry','consolability'].every(k=>int(v[k],0,2)))return null;score=['face','legs','activity','cry','consolability'].reduce((s,k)=>s+Number(v[k]),0);key='flaccTotal';break;
 case 'bmi': if(!num(v.weight,0.2,350)||!num(v.height,20,250))return null;score=(Number(v.weight)/(Number(v.height)/100)**2).toFixed(2);key='bmiRaw';break;
 default:return null;
 }return {score,key,alert};
}
const api={evaluate,int,num,scanWeights,smogGroups,isthKeys};if(typeof module!=='undefined')module.exports=api;else root.ClinicalEngine=api;
})(typeof globalThis!=='undefined'?globalThis:this);
