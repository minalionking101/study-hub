// Connects Study Hub to Supabase: email/password login, cloud profile, live presence and chat.
(function(){
if(!window.supabase||!window.SUPABASE_URL||/YOUR_/.test(window.SUPABASE_URL))return;
const sb=supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY),$=id=>document.getElementById(id),guest=localStorage.getItem('sh_guest');
const sessP=sb.auth.getSession().then(r=>r.data.session).catch(()=>null);
sessP.then(ses=>{$('lo').textContent=ses?'Log out':'Log in / Sign up';if(!ses&&!guest)$('auth').style.display='flex'});
$('lo').onclick=async()=>{const ses=await sessP;if(ses){await sb.auth.signOut();try{localStorage.removeItem('sh')}catch(e){}}localStorage.removeItem('sh_guest');location.reload()};
const msg=t=>{$('am').textContent=t};
async function go(up){const email=$('ae').value.trim(),password=$('ap').value;if(!email||password.length<6){msg('Enter an email and a password with 6+ characters.');return}msg('Please wait...');
const r=up?await sb.auth.signUp({email,password}):await sb.auth.signInWithPassword({email,password});if(r.error){msg(r.error.message);return}
if(r.data.session)location.reload();else msg('Account created. Check your email to confirm it, then log in.')}
$('al').onclick=()=>go(false);$('as').onclick=()=>go(true);
$('ag').onclick=()=>{localStorage.setItem('sh_guest','1');$('auth').style.display='none'};
let roomP=null;
const rs=document.createElement('div');rs.className='mut';rs.style.cssText='font-size:12px;margin-bottom:6px';const wh=$('who');if(wh)wh.insertAdjacentElement('afterend',rs);const st=t=>{rs.textContent=t};st('Live connection: connecting...');
async function room(uid){const se=await sessP;try{sb.realtime.setAuth(se.access_token)}catch(e){}
const ch=sb.channel('studyhub-world',{config:{private:true,presence:{key:uid},broadcast:{self:false}}});let ok=false;const cbs=[],chat=[];
const peers=()=>{const ps=ch.presenceState();return Object.keys(ps).map(k=>({peer:k,isMe:k==uid,presence:ps[k][ps[k].length-1]||{}}))};
ch.on('presence',{event:'sync'},()=>{const p=peers();cbs.forEach(f=>f({peers:p}))});
ch.on('broadcast',{event:'chat'},m=>{const d=m.payload||{};chat.forEach(f=>f({data:d,isMe:false,peer:d.__p,by:null}))});
const api={peers,onPeers:f=>{cbs.push(f)},on:(t,f)=>{if(t=='chat')chat.push(f)},presence:o=>ok?ch.track(o):Promise.resolve(),emit:(t,d)=>ok?ch.send({type:'broadcast',event:t,payload:Object.assign({},d,{__p:uid})}):Promise.resolve()};
return new Promise(res=>{const t=setTimeout(()=>{st('Live connection: no answer. Run the extra SQL (realtime policies) and reload.');res(api)},8000);
ch.subscribe((s,err)=>{if(s=='SUBSCRIBED'){ok=true;clearTimeout(t);st('Live connection: connected \u2713');ch.track({v:false}).catch(()=>{});res(api)}
else if(s=='CHANNEL_ERROR'||s=='TIMED_OUT'){ok=false;st('Live connection failed ('+s+(err&&err.message?': '+err.message:'')+'). Run the extra SQL (realtime policies) and reload.')}
else if(s=='CLOSED'){ok=false;st('Live connection closed.')}})})}
window.claude={use:async n=>{const ses=await sessP;if(!ses)return null;const uid=ses.user.id;
if(n=='user')return{id:async()=>uid,me:async()=>({name:(ses.user.email||'you').split('@')[0]})};
if(n=='db')return{doc:()=>({get:async()=>{const r=await sb.from('profiles').select('data').eq('user_id',uid).maybeSingle();if(r.error)throw r.error;return{exists:!!r.data,data:()=>r.data&&r.data.data}},
set:async d=>{const r=await sb.from('profiles').upsert({user_id:uid,data:d,updated_at:new Date().toISOString()});if(r.error)throw r.error},
delete:async()=>{await sb.from('profiles').delete().eq('user_id',uid)}})};
if(n=='room')return roomP||(roomP=room(uid));return null}};
})();
