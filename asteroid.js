const AU=149597870.7, LD=384400;
function parse(body){
 if(String(body.count)==='0') return [];
 if(!Array.isArray(body.fields)||!Array.isArray(body.data)) throw Error('Unexpected JPL response');
 return body.data.map(row=>{
 const a=Object.fromEntries(body.fields.map((f,i)=>[f,row[i]]));
 // JPL Julian date is TDB; approximate UTC by subtracting 69 seconds.
 const time=(Number(a.jd)-2440587.5)*86400000-69000;
 const km=Number(a.dist)*AU, speed=Number(a.v_rel)*3600;
 const h=a.h==null||a.h===''?NaN:Number(a.h), d=Number(a.diameter)*1000;
 const base=1329000*Math.pow(10,-h/5);
 return {name:String(a.fullname||a.des||'Unknown').trim(),time,km,ld:km/LD,speed,diameter:d>0?d:null,min:Number.isFinite(base)?base/Math.sqrt(.25):null,max:Number.isFinite(base)?base/Math.sqrt(.05):null};
 }).filter(a=>Number.isFinite(a.time)&&a.km>0&&Number.isFinite(a.speed));
}
module.exports={parse,AU,LD};
