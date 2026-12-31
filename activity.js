// The profile refreshes this compact public dataset weekly. The page already
// contains a dated fallback for failed requests, offline reading and no JS.
(() => {
  const section = document.querySelector('#telemetry');
  async function refresh() {
    const res = await fetch('https://raw.githubusercontent.com/araxis07/araxis07/main/data/public-summary.json',
      {credentials:'omit', referrerPolicy:'no-referrer', signal:AbortSignal.timeout(8000)});
    if (!res.ok) return;
    const s = await res.json();
    const stamp = section.querySelector('time');
    if (s.owner !== 'araxis07' || !/^\d{4}-\d{2}-\d{2}$/.test(s.snapshot_date) || s.snapshot_date < stamp.dateTime) return;
    const isCount = v => Number.isSafeInteger(v) && v >= 0;
    if (!Array.isArray(s.languages) || !s.languages.length || s.languages.length>150 ||
        !s.languages.every(([language,count])=>typeof language==='string' && language.length<70 && isCount(count) && count>0) ||
        s.languages.reduce((n,row)=>n+row[1],0)!==s.total) return;
    const counts = [s.total,s.languages.filter(row=>row[0]!=='Unclassified').length,s.authored_public_pull_requests,s.stars,s.merged_public_pull_requests,s.public_commits_ytd];
    if(!counts.every(isCount)) return;
    const wrap = section.querySelector('.language-list');
    const peak = Math.max(...s.languages.map(r=>r[1]));
    const rows = s.languages.map(([lang,count])=>{
      const row=wrap.firstElementChild.cloneNode(true);
      row.querySelector('.language-name').textContent=lang;
      row.querySelector('.language-track span').style.setProperty('--bar-size',100*count/peak+'%');
      const small=row.querySelector('small');
      small.textContent='/ '+(100*count/s.total).toFixed(1)+'%';
      row.querySelector('.language-value').replaceChildren(count+' ',small);
      return row;
    });
    const date = new Date(s.snapshot_date+'T00:00:00Z').toLocaleDateString('en-GB',{dateStyle:'long',timeZone:'UTC'});
    wrap.replaceChildren(...rows);
    section.querySelectorAll('dt').forEach((el,i)=>el.textContent=counts[i]);
    section.querySelector('dl div:last-child dd').textContent='public commits in '+s.snapshot_date.slice(0,4);
    section.querySelector('.section-intro').textContent='Public repository snapshot, '+date+'.';
    stamp.dateTime=stamp.textContent=s.snapshot_date;
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      refresh().catch(()=>{ /* Keep the bundled snapshot. */ });
    }, {rootMargin:'400px'});
    observer.observe(section);
  } else refresh().catch(()=>{});
})();
