// GAMZO auth (Supabase). Works silently when not configured.
(function(){
const URL_=window.GAMZO_SUPABASE_URL||"",KEY=window.GAMZO_SUPABASE_ANON_KEY||"";
const CFG=!!(URL_&&KEY);
const L=()=>localStorage.getItem("gamzo_lang")||"ar";
const S={
ar:{login:"دخول",signup:"حساب جديد",email:"الإيميل",pass:"كلمة السر",name:"الاسم",doLogin:"سجّل دخولك",doSignup:"إنشاء الحساب",toSignup:"لسه معندكش حساب؟ اعمل واحد",toLogin:"عندك حساب بالفعل؟ سجّل دخولك",notCfg:"تسجيل الدخول هيتفعّل قريب، لسه بنجهّزه.",myOrders:"طلباتي",logout:"تسجيل الخروج",noOrders:"مفيش طلبات محفوظة لسه. أول طلب هيتسجّل هنا.",needLogin:"سجّل دخولك عشان تشوف طلباتك.",loading:"لحظة...",err:"حصل خطأ. جرّب تاني.",bad:"الإيميل أو كلمة السر غلط.",short:"كلمة السر لازم 6 حروف على الأقل.",check:"تمام! لو الحساب محتاج تأكيد، هيوصلك إيميل.",hi:"أهلًا"},
en:{login:"Log in",signup:"Sign up",email:"Email",pass:"Password",name:"Name",doLogin:"Log in",doSignup:"Create account",toSignup:"No account yet? Sign up",toLogin:"Already have an account? Log in",notCfg:"Login is coming soon - not enabled yet.",myOrders:"My orders",logout:"Log out",noOrders:"No saved orders yet. Your first order will show up here.",needLogin:"Log in to see your orders.",loading:"One moment...",err:"Something went wrong. Try again.",bad:"Wrong email or password.",short:"Password must be at least 6 characters.",check:"Done! If the account needs confirmation, you will get an email.",hi:"Hi"}
};
const t=()=>S[L()];
const esc=x=>String(x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let _sb=null;
async function sb(){if(_sb)return _sb;const m=await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm");_sb=m.createClient(URL_,KEY);return _sb;}
async function user(){if(!CFG)return null;try{const c=await sb();const {data}=await c.auth.getSession();return data.session&&data.session.user;}catch(e){return null;}}
window.GamzoSaveOrder=async function(lines,total){
  try{const u=await user();if(!u)return;const c=await sb();
    await c.from("orders").insert({user_id:u.id,items:lines.join("\n"),total:total});
  }catch(e){}
};
async function paint(){
  const a=document.getElementById("authslot");if(!a)return;
  a.textContent=t().login;a.href="auth.html";
  const u=await user();
  if(u){const nm=((u.user_metadata&&u.user_metadata.name)||(u.email||"").split("@")[0]).trim();
    a.innerHTML=`<span class="av">${esc(nm[0]||"?")}</span>${esc(nm)}`;a.href="orders.html";a.title=t().myOrders;}
}
const tools=document.querySelector(".tools");
if(tools){const a=document.createElement("a");a.className="pill";a.id="authslot";a.style.textDecoration="none";a.textContent=t().login;a.href="auth.html";tools.insertBefore(a,tools.firstChild);}
paint();
const PAGE=document.body.dataset.page;
if(PAGE=="auth"||PAGE=="orders"){const lg=document.getElementById("lang");if(lg)lg.addEventListener("click",()=>setTimeout(()=>location.reload(),60));}
async function authPage(){
  const m=document.getElementById("main");if(!m)return;
  const box=x=>`<div class="panel2 authbox">${x}</div>`;
  if(!CFG){m.innerHTML=box(`<h3>${t().login}</h3><p class="empty">${t().notCfg}</p>`);return;}
  const u=await user();if(u){location.href="orders.html";return;}
  let mode="login";
  const draw=()=>{
    m.innerHTML=box(`<h3>${mode=="login"?t().login:t().signup}</h3>`
      +(mode=="signup"?`<input class="f" id="aname" placeholder="${t().name}">`:"")
      +`<input class="f" id="aemail" type="email" placeholder="${t().email}" style="direction:ltr;text-align:left">`
      +`<input class="f" id="apass" type="password" placeholder="${t().pass}" style="direction:ltr;text-align:left">`
      +`<button class="cta" id="ago" style="width:100%;text-align:center;border:0">${mode=="login"?t().doLogin:t().doSignup}</button>`
      +`<p id="amsg" class="empty" role="status"></p>`
      +`<button class="linkbtn" id="asw">${mode=="login"?t().toSignup:t().toLogin}</button>`);
    document.getElementById("asw").onclick=()=>{mode=mode=="login"?"signup":"login";draw();};
    document.getElementById("ago").onclick=go;
  };
  async function go(){
    const msg=document.getElementById("amsg");
    const em=document.getElementById("aemail").value.trim(),pw=document.getElementById("apass").value;
    const nm=document.getElementById("aname")?document.getElementById("aname").value.trim():"";
    if(pw.length<6){msg.textContent=t().short;return;}
    msg.textContent=t().loading;
    try{const c=await sb();
      if(mode=="signup"){const {data,error}=await c.auth.signUp({email:em,password:pw,options:{data:{name:nm}}});
        if(error){msg.textContent=t().err;return;}
        if(data.session){location.href="index.html";}else{msg.textContent=t().check;}}
      else{const {error}=await c.auth.signInWithPassword({email:em,password:pw});
        if(error){msg.textContent=t().bad;return;}
        location.href="index.html";}
    }catch(e){msg.textContent=t().err;}
  }
  draw();
}
async function ordersPage(){
  const m=document.getElementById("main");if(!m)return;
  const box=x=>`<div class="panel2 authbox">${x}</div>`;
  if(!CFG){m.innerHTML=box(`<h3>${t().myOrders}</h3><p class="empty">${t().notCfg}</p>`);return;}
  const u=await user();
  if(!u){m.innerHTML=box(`<h3>${t().myOrders}</h3><p class="empty">${t().needLogin}</p><a class="cta" href="auth.html" style="text-decoration:none;display:block;text-align:center">${t().login}</a>`);return;}
  const nm=((u.user_metadata&&u.user_metadata.name)||(u.email||"").split("@")[0]).trim();
  m.innerHTML=box(`<h3>${t().hi} ${esc(nm)}</h3><p class="empty">${t().loading}</p>`);
  try{
    const c=await sb();
    const {data,error}=await c.from("orders").select("*").eq("user_id",u.id).order("created_at",{ascending:false}).limit(50);
    const rows=(!error&&data&&data.length)
      ?data.map(o=>`<div class="it"><span>${esc((o.items||"").split("\n").join("، "))}</span><span class="price">${esc(o.total||"")}</span></div><small class="odate">${esc((o.created_at||"").slice(0,10))}</small>`).join("")
      :`<p class="empty">${t().noOrders}</p>`;
    m.innerHTML=box(`<h3>${t().hi} ${esc(nm)}</h3>`+rows+`<button class="linkbtn" id="out">${t().logout}</button>`);
    document.getElementById("out").onclick=async()=>{await c.auth.signOut();location.href="index.html";};
  }catch(e){m.innerHTML=box(`<h3>${t().hi} ${esc(nm)}</h3><p class="empty">${t().err}</p>`);}
}
if(PAGE=="auth")authPage();
if(PAGE=="orders")ordersPage();
})();
