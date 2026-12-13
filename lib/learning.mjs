export const intervals=[1,3,7,14,30,60];
export function day(d=new Date()){return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(d)}
export function quota(n,days=30,minutes=20){const base=n===0?0:Math.min(20,Math.max(1,Math.floor(n/10)));const capacity=Math.max(base,Math.min(30,Math.floor(minutes/2)));return {base,extra:n===0?0:Math.max(0,Math.min(capacity-base,Math.ceil(n*3/days))),capacity}}
export function schedule(stage,correct,now=Date.now()){const next=correct?Math.min((stage||0)+1,intervals.length-1):0;return {stage:next,due:now+intervals[next]*86400000}}
export function estimate(attempts){if(attempts.length<5)return null;const a=attempts.slice(-20);return Math.round(100*(a.filter(x=>x.correct).length+1)/(a.length+2))}
export function activeErrors(data){return data.errors.filter(e=>e.year===(data.binding?.year||'2026–2027')&&e.grade===(data.binding?.grade||'七年级')&&e.confirmed)}
