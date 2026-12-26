const me=()=>{const r=load('users',{})[user];return r&&r.h?r:{h:r,name:user,email:''}};
const TIPS=['Banks never ask for your OTP.','Type bank addresses yourself.','Turn on two-step verification.','Scanning a QR code is for paying, not receiving.','Update your phone and apps.'];
PAGES.Dashboard=()=>{const h=hist(),q=load('q_'+user,null),c=[0,0,0];h.forEach(x=>c[x.score>=60?2:x.score>=30?1:0]++);
 const safety=q===null?'-':q*20+'%';
 return[`<h2>Welcome, ${esc(me().name)}</h2><div class="stats">${[[h.length,'Total checks'],[c[2],'High-risk found'],[safety,'Awareness score']].map(s=>`<div class="box"><b>${s[0]}</b>${s[1]}</div>`).join('')}</div>
 <div class="box"><h3>Risk summary</h3>${['Low','Suspicious','High'].map((n,i)=>`${n}: ${c[i]}<div class="bar"><i style="width:${h.length?c[i]/h.length*100:0}%;background:var(${['--ok','--warn','--bad'][i]})"></i></div>`).join('')}</div>
 <div class="box tip"><h3>Safety tip</h3>${TIPS[new Date().getDate()%TIPS.length]}</div>
 <div class="box"><h3>Recent activity</h3>${h.length?list(h.slice(0,3).map(x=>`${x.type}: ${x.text} (${x.score}/100)`)):'No checks yet. Start with Message Scanner.'}</div>`]};
PAGES['Sender Checker']=()=>[tool('Sender Checker','Check an email sender address for impersonation signs.','<input id="in" placeholder="support@sbi-help.xyz">','Check sender'),()=>{
 const m=$('in').value.trim().toLowerCase().match(/^[^@\s]+@([^@\s]+\.[a-z0-9-]+)$/);if(!m)return out('Enter a full email address.');
 const d=m[1],why=[];let s=0;const add=(c,n,w)=>{if(c){s+=n;why.push(w)}};
 const free=/^(gmail|yahoo|outlook|hotmail)\./.test(d),brand=/sbi|hdfc|icici|bank|paytm|amazon|flipkart|police|support/;
 add(free&&brand.test(m[0].split('@')[0]),50,'Official-sounding name on a free mail service');
 add(!free&&brand.test(d)&&d.includes('-'),40,'Brand name joined with extra words');
 add(/\.(xyz|top|tk|ml|cf|gq|click)$/.test(d),40,'Domain ending often abused');add(/\d/.test(d),20,'Numbers in the domain');
 s=Math.min(100,s);log('Sender',m[0],s);out(meter(s,...level(s))+list(why))}];
PAGES['Report Fraud']=()=>[tool('Report Fraud','Fill this to prepare a complaint. It is not sent anywhere. If money was lost, call 1930 first, then file at cybercrime.gov.in.','<label>Date of incident<input id="rd" type="date"></label><label>Scam type<select id="rt">'+Object.keys(LEARN).map(k=>`<option>${k}</option>`).join('')+'</select></label><label>Amount lost (Rs)<input id="ra" type="number" min="0"></label><label>What happened<textarea id="rw" rows="4"></textarea></label>','Prepare complaint'),()=>{
 if(!$('rd').value||!$('rw').value.trim())return out('Add the date and describe what happened.');
 const t=`Cyber fraud complaint\nName: ${me().name}\nEmail: ${me().email}\nDate: ${$('rd').value}\nType: ${$('rt').value}\nAmount lost: Rs ${$('ra').value||0}\n\nDetails: ${$('rw').value.trim()}`;
 out(`<textarea id="rep" rows="10" readonly>${esc(t)}</textarea><button id="copy">Copy complaint</button>`);
 $('copy').onclick=async()=>{try{await navigator.clipboard.writeText(t);$('copy').textContent='Copied'}catch(e){$('rep').select();$('copy').textContent='Press Ctrl+C'}}}];
PAGES.Feedback=()=>{const f=load('f_'+user,null);return[tool('Feedback',f?`Your last rating: ${f.r}/5. You can update it.`:'How useful is CyberShield?','<select id="fr"><option value="5">5 - Excellent</option><option value="4">4 - Good</option><option value="3">3 - Average</option><option value="2">2 - Poor</option><option value="1">1 - Very poor</option></select><textarea id="ft" rows="3" placeholder="Suggestions"></textarea>','Save feedback'),()=>{save('f_'+user,{r:$('fr').value,t:$('ft').value});out('Thank you. Your feedback is saved on this device.')}]};
PAGES.Profile=()=>[tool('My Profile',`${esc(me().name)}<br>${esc(me().email)}<br>Username: ${esc(user)}`,'<label>Current password<input id="op" type="password"></label><label>New password<input id="np" type="password"></label>','Change password'),async()=>{
 const all=load('users',{}),o=$('op').value,n=$('np').value;
 if((all[user].h||all[user])!==await hash(user+':'+o))return out('Current password is wrong.');
 if(n.length<8||!/\d/.test(n)||!/[a-z]/i.test(n))return out('New password needs 8+ characters with letters and a number.');
 all[user]={...me(),h:await hash(user+':'+n)};save('users',all);$('op').value=$('np').value='';out('Password changed.')}];
