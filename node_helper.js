const NodeHelper=require('node_helper');
const fs=require('fs/promises'), path=require('path');
const {parse,AU,LD}=require('./asteroid');
module.exports=NodeHelper.create({
 start(){this.jobs=new Map();},
 async socketNotificationReceived(n,p){
 if(n!=='AW_REQUEST'||!p)return;
 const days=Math.min(60,Math.max(1,Number(p.days)||7)), distance=Math.min(100,Math.max(.01,Number(p.distance)||20));
 const key=`${days}-${distance}`;
 if(!this.jobs.has(key))this.jobs.set(key,this.load(days,distance,key).finally(()=>this.jobs.delete(key)));
 const result=await this.jobs.get(key);
 this.sendSocketNotification('AW_RESULT',{...result,id:p.id});
 },
 async load(days,distance,key){
 const dir=path.join(__dirname,'.cache'), file=path.join(dir,key+'.json');
 let cached;try{cached=JSON.parse(await fs.readFile(file,'utf8'));}catch(e){}
 if(cached&&Date.now()-cached.fetched<300000)return cached;
 try{
 const now=new Date(), end=new Date(+now+days*86400000+86400000);
 const q=new URLSearchParams({'date-min':now.toISOString().slice(0,10),'date-max':end.toISOString().slice(0,10),'dist-max':String(distance*LD/AU),'body':'Earth','diameter':'true','fullname':'true','sort':'date'});
 const response=await fetch('https://ssd-api.jpl.nasa.gov/cad.api?'+q,{signal:AbortSignal.timeout(25000)});
 if(!response.ok)throw Error('HTTP '+response.status);
 const result={rows:parse(await response.json()),fetched:Date.now()};
 try{await fs.mkdir(dir,{recursive:true});await fs.writeFile(file+'.tmp',JSON.stringify(result));await fs.rename(file+'.tmp',file);}catch(e){console.warn('[MMM-AsteroidWatch] Cache write:',e.message);}
 return result;
 }catch(e){console.warn('[MMM-AsteroidWatch]',e.message);return {...cached,error:true};}
 }
});
