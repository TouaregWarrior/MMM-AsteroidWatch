Module.register('MMM-AsteroidWatch',{
 defaults:{daysAhead:7,maxDistanceLD:20,maxAsteroids:3,sortBy:'date',updateInterval:3600000,rotateInterval:30000,showDiameter:true,showSpeed:true,showDistance:true,showLunarDistance:true,showApproachTime:true,showFetchTime:true,showCountdown:false,showLegend:true,speedUnit:'kmh',distanceUnit:'km',colourHighlight:true,closeApproachLD:5,veryCloseApproachLD:1,compactMode:false,showClosest:false,showLargest:false,showDistanceBar:false},
 getStyles(){return ['MMM-AsteroidWatch.css'];},
 start(){this.page=0;this.snapshot=null;this.active=true;this.pending=false;},
 notificationReceived(n){if(n==='DOM_OBJECTS_CREATED'){this.request();this.startRotation();}},
 request(){if(!this.active||this.pending)return;this.pending=true;this.sendSocketNotification('AW_REQUEST',{id:this.identifier,days:this.config.daysAhead,distance:this.config.maxDistanceLD});this.watchdog=setTimeout(()=>{this.pending=false;this.snapshot={...this.snapshot,error:true};this.updateDom();this.schedule();},45000);},
 schedule(){clearTimeout(this.timer);if(this.active)this.timer=setTimeout(()=>this.request(),Math.max(300000,Number(this.config.updateInterval)||3600000));},
 startRotation(){clearInterval(this.rotation);this.rotation=setInterval(()=>{if(this.config.rotateInterval>0)this.page++;this.updateDom();},this.config.rotateInterval>0?Math.max(5000,this.config.rotateInterval):60000);},
 suspend(){this.active=false;clearTimeout(this.timer);clearInterval(this.rotation);},
 resume(){this.active=true;this.request();this.startRotation();},
 socketNotificationReceived(n,p){if(n!=='AW_RESULT'||p.id!==this.identifier)return;clearTimeout(this.watchdog);this.pending=false;this.snapshot=p;this.page=0;this.updateDom();this.schedule();},
 getHeader(){const h=this.data.header||'Asteroid Watch';return h+(this.config.showFetchTime&&this.snapshot?.fetched?' ('+new Date(this.snapshot.fetched).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})+')':'');},
 getDom(){const c=this.config,s=this.snapshot,w=document.createElement('div');w.className='aw-wrap small'+(c.compactMode?' aw-compact':'');
 const add=(p,t,v,cls)=>{const e=document.createElement(t);e.textContent=v||'';if(cls)e.className=cls;p.appendChild(e);return e;};
 if(!s){add(w,'div','Loading asteroid encounters…','dimmed');return w;}
 if(s.error)add(w,'div',s.rows?'Cached data – update unavailable':'Asteroid data unavailable','aw-note');
 if(!s.rows)return w;
 const now=Date.now(),days=Math.min(60,Math.max(1,Number(c.daysAhead)||7)),limit=Math.min(100,Math.max(.01,Number(c.maxDistanceLD)||20));
 const rows=s.rows.filter(a=>a.time>=now&&a.time<=now+days*86400000&&a.ld<=limit);
 const size=a=>a.diameter||a.max||0;
 rows.sort((a,b)=>c.sortBy==='distance'?a.ld-b.ld:c.sortBy==='size'?size(b)-size(a):a.time-b.time);
 add(w,'div',`EARTH CLOSE APPROACHES · NEXT ${days} DAYS`,'aw-note');
 if(!rows.length){add(w,'div',s.error?'No upcoming encounters in cached data':'No encounters within selected limits','dimmed');return w;}
 const count=Math.max(1,Math.min(20,Math.floor(Number(c.maxAsteroids)||3))),pages=Math.ceil(rows.length/count),page=this.page%pages;
 const fmt=n=>Math.round(n).toLocaleString();const metres=n=>n>=1000?(n/1000).toFixed(2)+' km':fmt(n)+' m';
 const diameter=a=>a.diameter?metres(a.diameter):a.min!=null?'~'+metres(a.min)+'–'+metres(a.max):'Size unknown';
 for(const a of rows.slice(page*count,(page+1)*count)){
 const row=add(w,'div','','aw-row'),left=add(row,'div','','aw-left'),right=add(row,'div','','aw-right');
 add(left,'div',a.name,'bright aw-name');
 const date=new Date(a.time);add(left,'div',date.toLocaleDateString([], {day:'numeric',month:'short'})+(c.showApproachTime?' · '+date.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}):''),'aw-meta');
 const details=[];if(c.showDiameter)details.push(diameter(a));if(c.showSpeed)details.push(fmt(a.speed*(c.speedUnit==='mph'?.621371:1))+' '+(c.speedUnit==='mph'?'mph':'km/h'));if(details.length)add(left,'div',details.join(' · '),'aw-meta');
 if(c.showCountdown){const m=Math.max(0,Math.floor((a.time-now)/60000));add(left,'div',`In ${Math.floor(m/1440)}d ${Math.floor(m%1440/60)}h ${m%60}m`,'aw-meta');}
 const colour=c.colourHighlight?(a.ld<c.veryCloseApproachLD?' aw-very-close':a.ld<c.closeApproachLD?' aw-close':''):'';
 if(c.showLunarDistance)add(right,'div',a.ld.toFixed(2)+' LD','aw-distance'+colour);
 if(c.showDistance)add(right,'div',fmt(a.km*(c.distanceUnit==='mi'?.621371:1))+' '+(c.distanceUnit==='mi'?'mi':'km'),'aw-meta');
 if(c.showDistanceBar){const bar=add(right,'div','','aw-bar');const marker=add(bar,'span','','aw-marker');marker.style.left=Math.min(100,a.ld/Math.max(1,limit)*100)+'%';}
 }
 if(c.showClosest){const a=rows.reduce((x,y)=>x.ld<y.ld?x:y);add(w,'div',`Closest: ${a.name} · ${a.ld.toFixed(2)} LD`,'aw-note');}
 if(c.showLargest){const a=rows.reduce((x,y)=>size(x)>size(y)?x:y);add(w,'div',`Largest: ${a.name} · ${diameter(a)}`,'aw-note');}
 if(c.showLegend&&c.showLunarDistance)add(w,'div','1 LD = 384,400 km','aw-note');if(pages>1&&c.rotateInterval>0)add(w,'div',`${page+1} / ${pages}`,'aw-note');return w;
 }
});
