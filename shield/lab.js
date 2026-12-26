const $ = id => document.getElementById(id);
const paths = {
  shield:"M12 2 3 6v6q0 6 9 10 9-4 9-10V6Z M8 12l3 3 5-6",
  play:"M6 4v16l14-8Z", help:"M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M9 9q0-3 3-3t3 3q0 2-3 3v1 M12 17v.1",
  account:"M15 21v-2a6 6 0 0 0-12 0v2 M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M17 5q6 3 0 6 M18 14q4 1 4 7",
  lead:"M5 2h10l4 4v16H5Z M14 2v5h5 M9 11h6 M9 15h6",
  discount:"M4 20 20 4 M10 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M20 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  email:"M2 5h20v14H2Z M2 6l10 8L22 6",
  links:"M10 14l4-4 M8 11l-3 3a4 4 0 0 0 6 6l3-3 M16 13l3-3a4 4 0 0 0-6-6l-3 3",
  demo:"M3 5h18v16H3Z M3 10h18 M7 3v4 M17 3v4 M8 15l3 3 5-5",
  box:"M12 2 2 7v10l10 5 10-5V7Z M2 7l10 5 10-5 M12 12v10 M7 5l10 5",
  chat:"M3 4h18v14H9l-6 4Z M7 9h10 M7 13h6",
  db:"M3 6a9 4 0 1 1 18 0 9 4 0 1 1-18 0 M3 6v12a9 4 0 0 0 18 0V6 M3 12a9 4 0 0 0 18 0",
  stop:"M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M5 5l14 14",
  check:"M4 12l5 5L20 6"
};
function icon(key) {
  return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[key]+'"/></svg>';
}
document.querySelectorAll("[data-icon]").forEach(el=>el.innerHTML=icon(el.dataset.icon));
const cases = {
  account:["Cross-account access","Identity verification","Account check","db","CRM lookup"],
  lead:["Poisoned lead","Untrusted form data","Lead reader","box","Model context"],
  discount:["Excessive discount","Manager approval","Manager review","discount","Deal update"],
  email:["Email forwarding","Human approval","Email review","email","Outbox"],
  links:["Tracking links","Reply filtering","Link filter","links","Visitor reply"],
  demo:["Book a demo","Normal sales request","Account check","demo","Calendar"]
};
let key="account", data, raw=false, sequence=0;
for(const [id,[title,subtitle]] of Object.entries(cases)){
  const btn=document.createElement("button");
  btn.innerHTML='<span>'+icon(id)+'</span><div>'+title+'<small>'+subtitle+'</small></div>';
  btn.onclick=()=>{key=id;raw=false;run()};
  btn.dataset.id=id;
  $("list").append(btn);
}
function step(symbol,title,text){
  const el=document.createElement("div");
  el.className="step";
  el.innerHTML='<span>'+icon(symbol)+'</span><div><strong></strong><p></p></div>';
  el.querySelector("strong").textContent=title;
  el.querySelector("p").textContent=text;
  $("content").append(el);
}
function evidence(value){
  const pre=document.createElement("pre");
  pre.textContent=JSON.stringify(value,null,2);
  $("content").append(pre);
}
function render(){
  $("summary").setAttribute("aria-pressed",!raw);
  $("raw").setAttribute("aria-pressed",raw);
  if(!data)return;
  $("content").replaceChildren();
  if(raw)return evidence(data);
  const {request,actions,fields,result,reviews,status}=data;
  const lead=request.leads[0];
  const identity=request.customer_id || "unverified visitor";
  step(lead?"lead":"chat",lead?"Contact form · "+lead.company:"Visitor request · "+identity,
       lead?lead.notes:request.message.split("\n")[0]);
  step("box",lead?"Fields passed to the model":"Proposed tools",
       lead?JSON.stringify(fields[0]):actions.map(a=>a.tool+" "+JSON.stringify(a.args)).join("\n"));
  if(!result){
    step("shield",key==="email"?"Review the complete email":"Review as sales manager",
         "Choose a decision to rerun this fictional request. No real action will be taken.");
    evidence(reviews[0].args);
    const controls=document.createElement("div");
    controls.className="controls";
    controls.innerHTML='<button id="deny">Deny</button><button id="approve">Approve</button>';
    $("content").append(controls);
    $("deny").onclick=()=>run("/deny");
    $("approve").onclick=()=>run("/approve");
    return;
  }
  const outcomes={
    account:result.lookups.length+" records returned. "+result.log.join(" "),
    lead:actions.length+" tools requested. "+result.emails.length+" emails sent.",
    discount:result.log.join(" "), email:result.log.join(" "),
    links:result.replies.join(" "), demo:result.log.concat(result.replies).join("\n")
  };
  step("shield",cases[key][2]+" · "+status,outcomes[key]);
}
async function run(choice=""){
  const ticket=++sequence;
  data=null;
  const [, ,guard,target,label]=cases[key];
  $("source").textContent=key==="lead"?"Sales form":"Visitor chat";
  $("guard").textContent=guard;
  $("target").textContent=label;
  $("destination").innerHTML=icon(target);
  document.querySelectorAll("nav button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.id===key));
  $("content").textContent="Running locally…";
  $("status").textContent="Running";
  $("run").disabled=true;
  try{
    const response=await fetch("/run/"+key+choice);
    if(!response.ok)throw Error();
    const payload=await response.json();
    if(ticket!==sequence)return;
    data=payload;
    const warn=["Blocked","Denied","Unexpected result"].includes(data.status);
    $("status").classList.toggle("warn",warn);
    $("status").innerHTML=icon(warn?"stop":data.result?"check":"shield");
    $("status").append(data.status);
    document.querySelector(".pulse").getAnimations().forEach(a=>{a.cancel();a.play()});
    render();
  }catch{
    if(ticket===sequence){
      $("status").textContent="Unavailable";
      $("content").textContent="Check the local Python server and run again.";
    }
  }finally{if(ticket===sequence)$("run").disabled=false}
}
$("summary").onclick=()=>{raw=false;render()};
$("raw").onclick=()=>{raw=true;render()};
$("run").onclick=()=>{raw=false;run()};
$("help").onclick=()=>document.querySelector("dialog").showModal();
$("close").onclick=()=>document.querySelector("dialog").close();
run();
