const say=(t,ok)=>{$('msg').textContent=t;$('msg').style.color=ok?'var(--ok)':'var(--bad)'};
const view=reg=>{$('vReg').hidden=!reg;$('vLogin').hidden=reg;say('')};
$('toReg').onclick=()=>view(true);$('toLogin').onclick=()=>view(false);
$('show').onchange=e=>['p','rp','rc'].forEach(i=>$(i).type=e.target.checked?'text':'password');
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
let fails=0,lockUntil=0;
async function register(){
 const n=$('rn').value.trim(),m=$('re').value.trim(),u=$('ru').value.trim().toLowerCase(),p=$('rp').value,all=load('users',{});
 if(!n)return say('Enter your full name.');
 if(!/^\S+@\S+\.\S+$/.test(m))return say('Enter a valid email address.');
 if(!/^[a-z0-9_]{3,20}$/.test(u))return say('Username needs 3 to 20 letters, numbers or underscores.');
 if(own(all,u))return say('That username exists. Choose another.');
 if(p.length<8||!/\d/.test(p)||!/[a-z]/i.test(p))return say('Password needs 8+ characters with letters and a number.');
 if(p!==$('rc').value)return say('Passwords do not match.');
 all[u]={h:await hash(u+':'+p),name:n,email:m};save('users',all);
 ['rn','re','ru','rp','rc'].forEach(i=>$(i).value='');view(false);$('u').value=u;say('Account created. Now log in.',true);
}
async function login(){
 if(Date.now()<lockUntil)return say('Too many attempts. Wait 30 seconds.');
 const u=$('u').value.trim().toLowerCase(),p=$('p').value,all=load('users',{});
 if(!own(all,u))return say('No account found. Create an account first.');
 const r=all[u];
 if((r.h||r)!==await hash(u+':'+p)){if(++fails>=5){fails=0;lockUntil=Date.now()+30000}return say('Wrong password.')}
 fails=0;user=u;say('');$('p').value='';$('login').hidden=true;$('app').hidden=false;go('Dashboard');
}
$('bReg').onclick=register;$('bLogin').onclick=login;
$('p').onkeydown=e=>{if(e.key==='Enter')login()};$('rc').onkeydown=e=>{if(e.key==='Enter')register()};
