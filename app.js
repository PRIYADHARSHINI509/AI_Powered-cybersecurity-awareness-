const $=id=>document.getElementById(id), mem={};
const load=(k,d)=>{try{const v=localStorage.getItem('cs_'+k);return v?JSON.parse(v):(mem[k]??d)}catch(e){return mem[k]??d}};
const save=(k,v)=>{mem[k]=v;try{localStorage.setItem('cs_'+k,JSON.stringify(v))}catch(e){}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let user='';
async function hash(s){try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}catch(e){let h=5381;for(const c of s)h=(h*33^c.charCodeAt(0))>>>0;return 'f'+h}}
/* Naive Bayes, trained in the browser on a small sample set */
const spam=['you won a lottery prize claim now','your bank account is blocked update kyc immediately','share otp to verify your account','click this link to get free gift','urgent your electricity will be disconnected tonight pay now','earn money from home daily pay registration fee','your parcel is held pay customs charge','congratulations you are selected for job pay deposit','instant loan approved no documents click','invest in crypto double your money guaranteed','police case on your name pay fine to avoid arrest','your sim will be deactivated call this number','refund pending enter upi pin to receive','kbc winner send processing fee','verify password or account suspended'];
const ham=['are we meeting for lunch tomorrow','please send me the project report','class is cancelled today','happy birthday have a great day','i will reach home by eight','your order has been delivered thank you','can you review my code tonight','the exam timetable is on the notice board','mom asked you to buy milk','thanks for the notes','team meeting moved to monday','see you at the library','did you finish the assignment','the movie was really good','call me when you are free'];
const tok=t=>t.toLowerCase().match(/[a-z]{2,}/g)||[];
const count=a=>{const m=new Map();let n=0;a.flatMap(tok).forEach(w=>{m.set(w,(m.get(w)||0)+1);n++});return{m,n}};
const S=count(spam),H=count(ham),V=new Set([...S.m.keys(),...H.m.keys()]).size;
const bayes=t=>{let d=0;tok(t).forEach(w=>{if(S.m.has(w)||H.m.has(w))d+=Math.log(((S.m.get(w)||0)+1)/(S.n+V))-Math.log(((H.m.get(w)||0)+1)/(H.n+V))});return 1/(1+Math.exp(-d))};
const RULES=[[/\b(otp|pin|cvv|password)\b/i,'Mentions a secret code or password',25],[/urgent|immediately|today|tonight|blocked|suspend|expire/i,'Creates urgency or fear',20],[/won|winner|prize|lottery|free|gift|double|guaranteed/i,'Promises a reward',20],[/\b(pay|fee|deposit|charge|fine|upi)\b/i,'Asks for money',20],[/https?:|www\.|bit\.ly|click/i,'Pushes you to a link',15],[/kyc|police|customs|arrest|bank/i,'Claims authority',15]];
function scanMsg(t){const hit=RULES.filter(r=>r[0].test(t));const rule=Math.min(100,hit.reduce((a,r)=>a+r[2],0));
 return{score:Math.round(bayes(t)*50+rule*.5),why:hit.map(r=>r[1])}}
function scanUrl(x){let u;try{u=new URL(/^[a-z]+:\/\//i.test(x)?x:'http://'+x)}catch(e){return null}
 const h=u.hostname,why=[];let s=0;const add=(c,n,w)=>{if(c){s+=n;why.push(w)}};
 if(!h.includes('.'))return null;
 add(/^http:/i.test(x),20,'Uses http, not https');add(/^[\d.]+$/.test(h),40,'IP address instead of a name');
 add(!!u.username,40,'Has @ to hide the real site');add(h.includes('xn--'),35,'Look-alike characters in the name');
 add(/(bit\.ly|tinyurl\.com|goo\.gl|t\.co|is\.gd)$/.test(h),30,'Shortened link hides the destination');
 add(/\.(xyz|top|tk|ml|cf|gq|click|zip)$/.test(h),30,'Domain ending often abused');
 add(h.split('.').length>3,15,'Many subdomains');add((h.match(/-/g)||[]).length>1,15,'Several hyphens');
 add(/login|verify|secure|update|kyc|free|bonus|reward/i.test(x),20,'Bait words in the address');
 return{score:Math.min(100,s),why,host:h}}
function pwd(p){const why=[];let s=0;[[p.length>=12,35,'Use 12 or more characters'],[/[a-z]/.test(p)&&/[A-Z]/.test(p),20,'Mix upper and lower case'],[/\d/.test(p),15,'Add a number'],[/[^a-zA-Z0-9]/.test(p),20,'Add a symbol'],[!/password|qwerty|1234|abcd|admin|(.)\1\1/i.test(p),10,'Avoid common words and patterns']].forEach(([ok,n,t])=>ok?s+=n:why.push(t));
 if(p.length<8||/^(password|qwerty|12345678)/i.test(p))s=Math.min(s,30);return{score:p?s:0,why}}

const level=s=>s>=60?['High risk','--bad']:s>=30?['Suspicious','--warn']:['Low risk','--ok'];
const meter=(s,label,color)=>`<h3 style="color:var(${color})">${label} (${s}/100)</h3><div class="bar"><i style="width:${s}%;background:var(${color})"></i></div>`;
const list=a=>a.length?'<ul>'+a.map(x=>`<li>${esc(x)}</li>`).join('')+'</ul>':'<p class="mut">No warning signs matched. Still verify the sender.</p>';
const hist=()=>load('h_'+user,[]);
const log=(type,text,score)=>save('h_'+user,[{type,text:text.slice(0,60),score,at:new Date().toLocaleString()},...hist()].slice(0,50));

const LEARN={'Phishing':'Fake emails or pages that steal logins. Type the official address yourself.','OTP and UPI fraud':'You never need a PIN or OTP to receive money. Never share either.','Fake job offers':'Real employers do not charge a joining or registration fee.','Digital arrest':'Police do not arrest anyone over a video call or ask for money. Hang up.','Loan app scams':'Avoid apps asking for contacts and photos. Check the lender is registered.','Investment scams':'Guaranteed high returns are a warning sign.'};
const QUIZ=[['A caller from your "bank" asks for the OTP. You should',['Share it quickly','Hang up and call the official number','Send it by SMS'],1],['To receive money on UPI you need to',['Enter your PIN','Do nothing with your PIN','Share an OTP'],1],['Which link is safest?',['http://sbi-kyc-update.xyz','https://onlinesbi.sbi','http://192.168.4.2/login'],1],['A strong password is',['Your date of birth','password123','A long unique passphrase'],2],['After losing money to fraud, first',['Call 1930 and your bank','Wait a week','Delete the messages'],0]];
const RISK=['I shop on sites found through social media ads','I reuse one password on many accounts','I open links from unknown senders','I am looking for a job or quick income','I have no two-step verification','I answer calls from unknown numbers and follow instructions'];
const TYPES=['Fake shopping site','Account takeover','Phishing','Job or investment scam','Account takeover','Impersonation call'];
const BOT=[[/otp|pin|upi/,'Never share OTP or UPI PIN. A PIN is only for sending money.'],[/lost|fraud|scammed|money|report|complain/,'Act fast: call 1930, inform your bank, and file at cybercrime.gov.in. Keep screenshots.'],[/phish|email|link/,'Check the sender and domain. Do not click; use the URL Checker module.'],[/password/,'Use a unique passphrase of 12+ characters and turn on two-step verification.'],[/job|invest|loan/,'Never pay a fee to get a job, loan or returns.'],[/hack|account/,'Change the password, sign out all devices and enable two-step verification.'],[/^(hi|hello|hey)\b/,'Hello! Ask me about OTPs, phishing, passwords, job scams or reporting fraud.']];
const reply=q=>(BOT.find(b=>b[0].test(q.toLowerCase()))||[0,'I do not have an answer for that yet. Try OTP, phishing, password, job scam or report fraud.'])[1];

const tool=(title,help,input,btn)=>`<h2>${title}</h2><div class="box"><p class="mut">${help}</p>${input}<button id="run">${btn}</button></div><div id="out"></div>`;
const out=h=>$('out').innerHTML=`<div class="box">${h}</div>`;
const PAGES={
Dashboard(){const h=hist(),hi=h.filter(x=>x.score>=60).length,q=load('q_'+user,null);
 return[`<h2>Welcome, ${esc(user)}</h2><div class="stats">${[[h.length,'Scans done'],[hi,'High-risk found'],[q===null?'-':q+'/5','Quiz score']].map(s=>`<div class="box"><b>${s[0]}</b>${s[1]}</div>`).join('')}</div><div class="box"><h3>Start here</h3><p>Paste a doubtful SMS into Message Scanner, or a link into URL Checker. If you lost money, call 1930 now.</p></div>`]},
'Message Scanner'(){return[tool('Message Scanner','Paste an English SMS, email or chat message.','<textarea id="in" rows="5"></textarea>','Scan message'),()=>{const t=$('in').value.trim();if(!t)return out('Paste a message first.');const r=scanMsg(t),l=level(r.score);log('Message',t,r.score);out(meter(r.score,...l)+list(r.why))}]},
'URL Checker'(){return[tool('URL Checker','Checks the address pattern only. It does not open the site.','<input id="in" placeholder="https://example.com">','Check link'),()=>{const t=$('in').value.trim(),r=t&&!/\s/.test(t)&&scanUrl(t);if(!r)return out('Enter a valid web address, such as example.com.');log('URL',t,r.score);out(meter(r.score,...level(r.score))+`<p>Site: <b>${esc(r.host)}</b></p>`+list(r.why))}]},
'Password Check'(){return[tool('Password Check','Checked on this device and never saved.','<input id="in" type="password">','Check password'),()=>{const r=pwd($('in').value);out(meter(r.score,...(r.score>=80?['Strong','--ok']:r.score>=50?['Medium','--warn']:['Weak','--bad']))+list(r.why.length?r.why:['Good. Use it for one account only.']))}]},
'Scam Predictor'(){return[tool('Scam Predictor','Tick what is true for you to estimate which scams may target you.',RISK.map(r=>`<label class="opt"><input type="checkbox">${r}</label>`).join(''),'Predict my risk'),()=>{const b=[...document.querySelectorAll('.opt input')].map(x=>x.checked),n=b.filter(Boolean).length,s=Math.round(n/6*100),t=[...new Set(TYPES.filter((_,i)=>b[i]))];log('Prediction',t.join(', ')||'No risky habits',s);out(meter(s,...level(s))+(n?'<p>Most likely to target you:</p>'+list(t):'<p>Your habits look safe.</p>'))}]},
'Learn'(){return['<h2>Learn about scams</h2>'+Object.entries(LEARN).map(([k,v])=>`<div class="box"><h3>${k}</h3>${v}</div>`).join('')]},
'Quiz'(){return[tool('Awareness Quiz','Answer all five.',QUIZ.map((q,i)=>`<p><b>${q[0]}</b></p>`+q[1].map((o,j)=>`<label class="opt"><input type="radio" name="q${i}" value="${j}">${o}</label>`).join('')).join(''),'Submit answers'),()=>{const a=QUIZ.map((_,i)=>document.querySelector(`[name=q${i}]:checked`));if(a.includes(null))return out('Answer all five questions first.');let s=0;const fix=[];QUIZ.forEach((q,i)=>+a[i].value===q[2]?s++:fix.push(q[0]+': '+q[1][q[2]]));save('q_'+user,s);out(`<h3>You scored ${s}/5</h3>`+(fix.length?list(fix):'All correct.'))}]},
'Assistant'(){return[tool('Safety Assistant','Ask a short question in English.','<input id="in" placeholder="Someone asked for my OTP">','Ask'),()=>{const q=$('in').value.trim();if(!q)return;$('out').insertAdjacentHTML('beforeend',`<div class="box"><b>You:</b> ${esc(q)}<br><b>Assistant:</b> ${reply(q)}</div>`);$('in').value=''}]},
'History'(){const h=hist();return[`<h2>Scan history</h2><div class="box">${h.length?'<table><tr><th>Type</th><th>Input</th><th>Risk</th><th>When</th></tr>'+h.map(x=>`<tr><td>${x.type}</td><td>${esc(x.text)}</td><td>${x.score}</td><td>${esc(x.at)}</td></tr>`).join('')+'</table><p><button id="run">Clear history</button></p>':'No scans yet. Try the Message Scanner.'}</div>`,()=>{save('h_'+user,[]);go('History')}]}
};
function go(name){
 $('nav').innerHTML=[...Object.keys(PAGES),'Log out'].map(n=>`<button class="${n===name?'on':''}">${n}</button>`).join('');
 [...$('nav').children].forEach(b=>b.onclick=()=>{if(b.textContent==='Log out'){user='';$('app').hidden=true;$('login').hidden=false}else go(b.textContent)});
 const[html,run]=PAGES[name]();$('main').innerHTML=html;
 if(run&&$('run')){$('run').onclick=run;const i=$('in');if(i&&i.tagName==='INPUT')i.onkeydown=e=>{if(e.key==='Enter')run()}}
}
