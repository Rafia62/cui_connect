"use strict";
const STORAGE_KEY = "cui-connect-campus-v1";
const pages = {dashboard:"Overview",announcements:"Announcements",events:"Campus events",clubs:"Clubs & societies",lost:"Lost & found",resources:"Study resources",saved:"Saved items"};
const groupNames = {announcements:"Announcement",events:"Event",clubs:"Club",lost:"Lost & found",resources:"Resource"};
const pageIcons = {announcements:"▤",events:"▦",clubs:"◈",lost:"⌕",resources:"▱"};
const categories = {
  announcements:["Academic","Campus life","Career","General"],
  events:["Workshop","Meetup","Sports","Academic"],
  clubs:["Technology","Arts","Community","Sports"],
  lost:["Lost","Found"],
  resources:["Notes","Guide","Link","Practice"]
};
const esc = (v="") => String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function toLocalDate(date){return [date.getFullYear(),String(date.getMonth()+1).padStart(2,"0"),String(date.getDate()).padStart(2,"0")].join("-")}
function dayOffset(n){const d=new Date();d.setDate(d.getDate()+n);return toLocalDate(d)}
function stamp(offset=0){return new Date(Date.now()-offset*86400000).toISOString()}
function seed(){
  return [
    {id:"a1",kind:"announcements",category:"Academic",title:"Study group sign-ups are open",body:"Find a revision partner or start a study group for your course. Share your subject and preferred time in a new campus post.",author:"Academic community",created:stamp()},
    {id:"a2",kind:"announcements",category:"Campus life",title:"Library study tips for finals",body:"Plan focused study blocks, use quiet spaces respectfully and keep your student ID handy. Check official campus channels for opening hours.",author:"Campus editorial",created:stamp(1)},
    {id:"a3",kind:"announcements",category:"Career",title:"Build your portfolio this semester",body:"Document a project you worked on, add a clear README, and include screenshots and setup steps. Explore the sample Git resource in Study resources.",author:"Career community",created:stamp(2)},
    {id:"a4",kind:"announcements",category:"General",title:"Welcome to the CUI Connect demo",body:"This is an independent student project with sample data, not the university's official announcements system. Your changes stay in this browser.",author:"CUI Connect",created:stamp(3)},
    {id:"e1",kind:"events",category:"Workshop",title:"Git & GitHub essentials",body:"A hands-on session on branches, commits, pull requests and writing a useful project README. Bring a laptop.",date:dayOffset(3),time:"11:00",location:"Computer lab (demo)",author:"Tech community",created:stamp(1)},
    {id:"e2",kind:"events",category:"Meetup",title:"Creative minds meetup",body:"Share sketches, photographs, design concepts and creative projects. Open to students from any department.",date:dayOffset(5),time:"14:00",location:"Student common area (demo)",author:"Creative community",created:stamp(2)},
    {id:"e3",kind:"events",category:"Sports",title:"Campus walking group",body:"A casual student meetup for a short walk and conversation. Comfortable shoes recommended.",date:dayOffset(8),time:"15:30",location:"Campus courtyard (demo)",author:"Wellness community",created:stamp(2)},
    {id:"e4",kind:"events",category:"Academic",title:"Peer revision circle",body:"Bring one difficult concept and explain it in simple language. Collaborate and practice with peers.",date:dayOffset(10),time:"12:30",location:"Study space (demo)",author:"Academic community",created:stamp(3)},
    {id:"c1",kind:"clubs",category:"Technology",title:"Code Collective",body:"A space for students to practice programming, work on open-source projects and share technical learning.",author:"Sample society",created:stamp(4)},
    {id:"c2",kind:"clubs",category:"Arts",title:"Creative Studio",body:"For photographers, illustrators, designers and anyone curious about visual storytelling.",author:"Sample society",created:stamp(4)},
    {id:"c3",kind:"clubs",category:"Community",title:"Campus Volunteers",body:"Explore ways to help classmates and participate in community-focused projects.",author:"Sample society",created:stamp(4)},
    {id:"c4",kind:"clubs",category:"Sports",title:"Outdoor & Sports Club",body:"Discover informal sporting activities and outdoor meetups with fellow students.",author:"Sample society",created:stamp(4)},
    {id:"l1",kind:"lost",category:"Lost",title:"Blue notebook",body:"A plain blue notebook with handwritten lecture notes. If found, use the campus lost-property channel to return it.",location:"Study area (demo)",author:"Sample student",created:stamp(1),resolved:false},
    {id:"l2",kind:"lost",category:"Found",title:"Black water bottle",body:"A reusable bottle was found near the seating area. The owner should describe its markings when collecting it.",location:"Common area (demo)",author:"Sample student",created:stamp(2),resolved:false},
    {id:"l3",kind:"lost",category:"Found",title:"Grey pencil case",body:"A grey fabric pencil case. Example listing to demonstrate the reporting feature.",location:"Computer lab (demo)",author:"Sample student",created:stamp(3),resolved:false},
    {id:"r1",kind:"resources",category:"Notes",title:"Data structures quick reference",body:"Array: indexed elements, constant-time access. Linked list: easy insertion given a node. Stack: last in, first out. Queue: first in, first out. Hash map: key-value lookup. Tree: hierarchical parent-child relationships.",subject:"Computer Science",author:"Study community",created:stamp(1)},
    {id:"r2",kind:"resources",category:"Guide",title:"Git workflow cheat sheet",body:"git status — inspect changes.\ngit add — stage selected changes.\ngit commit -m \"message\" — record staged changes.\ngit pull — integrate upstream changes.\ngit push — publish local commits.\nUse a feature branch and review changes before merging.",subject:"Software Engineering",author:"Study community",created:stamp(2)},
    {id:"r3",kind:"resources",category:"Practice",title:"Database normalization exercises",body:"1. Identify repeating groups in a table of students and courses.\n2. Split into Student, Course and Enrollment tables.\n3. Determine primary and foreign keys.\n4. Explain how the new schema reduces duplication and update anomalies.",subject:"Databases",author:"Study community",created:stamp(3)},
    {id:"r4",kind:"resources",category:"Link",title:"MDN Web Docs",body:"A reference for learning HTML, CSS, JavaScript and web development fundamentals.",subject:"Web development",url:"https://developer.mozilla.org/en-US/docs/Learn_web_development",author:"Study community",created:stamp(4)}
  ]
}
function loadState(){
  const fresh={items:seed(),saved:[],going:[],joined:[]};
  try{const raw=JSON.parse(localStorage.getItem(STORAGE_KEY)||"null");if(raw&&Array.isArray(raw.items)&&Array.isArray(raw.saved)&&Array.isArray(raw.going)&&Array.isArray(raw.joined))return raw}catch(e){}
  return fresh;
}
let state=loadState(), page="dashboard", filter="All", query="", timer, persistWarn=false;
const main=document.querySelector("#main"), dialog=document.querySelector("#dialog"), search=document.querySelector("#globalSearch");
function persist(){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state));return true}catch(e){persistWarn=true;return false}}
function notify(message){const t=document.querySelector("#toast");t.textContent=message+(persistWarn?" · Browser storage unavailable.":"");t.hidden=false;clearTimeout(timer);timer=setTimeout(()=>t.hidden=true,3200)}
function item(id){return state.items.find(x=>x.id===id)}
function byKind(kind){return state.items.filter(x=>x.kind===kind)}
function has(list,id){return state[list].includes(id)}
function toggle(list,id,yes,no){if(!item(id))return;const added=!has(list,id);state[list]=added?[...state[list],id]:state[list].filter(x=>x!==id);persist();render();notify(added?yes:no)}
function dateText(v){try{return new Intl.DateTimeFormat("en-GB",{month:"short",day:"numeric",year:"numeric"}).format(new Date(v+"T12:00:00"))}catch(e){return v||""}}
function relative(v){const n=Math.max(0,Math.floor((Date.now()-new Date(v))/86400000));return n===0?"Today":n===1?"Yesterday":n+" days ago"}
function timeText(t){if(!t)return "";const [h,m]=t.split(":").map(Number);return (h%12||12)+":"+String(m).padStart(2,"0")+" "+(h>=12?"PM":"AM")}
function monthDay(date){const d=new Date(date+"T12:00:00");return ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"][d.getMonth()]||""}
function short(text,max=100){return text.length>max?text.slice(0,max-1)+"…":text}
function pill(x){return '<span class="pill '+(["Career","Workshop","Found","Guide"].includes(x.category)?"gold":["Arts","Technology","Practice"].includes(x.category)?"purple":"")+'">'+esc(x.category)+'</span>'}
function saveButton(x){return '<button class="save" data-action="save" data-id="'+esc(x.id)+'" aria-pressed="'+has("saved",x.id)+'" aria-label="'+(has("saved",x.id)?"Remove from saved: ":"Save: ")+esc(x.title)+'">'+(has("saved",x.id)?"★":"☆")+'</button>'}
const btn=(action,label,id="",cls="secondary")=>'<button class="'+cls+'" data-action="'+action+'"'+(id?' data-id="'+esc(id)+'"':'')+'>'+esc(label)+'</button>';
function openButton(x){return btn("details","View details",x.id,"ghost")}
function panel(title,href,body){return '<section class="panel"><div class="panel-head"><h2>'+title+'</h2><a class="ghost" href="#'+href+'">View all →</a></div><div class="panel-body">'+body+'</div></section>'}
function upcoming(){return byKind("events").filter(x=>x.date>=dayOffset(0)).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time))}
function eventBrief(x){return '<div class="event-row"><div class="date-block"><span>'+monthDay(x.date)+'</span><b>'+esc(x.date.slice(-2).replace(/^0/,""))+'</b></div><div class="event-text"><h3>'+esc(x.title)+'</h3><p>'+esc(timeText(x.time))+' · '+esc(x.location)+'</p></div>'+btn("rsvp",has("going",x.id)?"✓ Going":"RSVP",x.id)+'</div>'}
function feedRow(x){return '<article class="feed-row"><div class="feed-icon" aria-hidden="true">▤</div><div class="feed-content"><div class="feed-meta">'+pill(x)+'<span>'+relative(x.created)+'</span></div><h3><button class="ghost" style="text-align:left;padding:0;color:inherit;font-weight:700;white-space:normal" data-action="details" data-id="'+esc(x.id)+'">'+esc(x.title)+'</button></h3><p>'+esc(short(x.body,120))+'</p></div>'+saveButton(x)+'</article>'}
function metric(icon,value,label,href){return '<a class="metric" href="#'+href+'"><div class="metric-icon" aria-hidden="true">'+icon+'</div><div><strong>'+value+'</strong><small>'+label+'</small></div></a>'}
function quick(icon,label,sub,href){return '<a class="quick-link" href="#'+href+'"><span aria-hidden="true">'+icon+'</span><span><b>'+label+'</b><small>'+sub+'</small></span><span class="arrow" aria-hidden="true">›</span></a>'}
function dashboard(){
  const all=upcoming(), latest=byKind("announcements").slice().sort((a,b)=>b.created.localeCompare(a.created)).slice(0,3);
  return '<section class="hero"><div><p class="eyebrow">Your campus, connected</p><h1>Welcome to your campus hub.</h1><p>Discover what’s happening, meet your communities, and find the resources you need to make campus life a little easier.</p><a class="primary" href="#events">Explore campus events <span aria-hidden="true">↗</span></a></div><div class="hero-art" aria-hidden="true"><div class="orbit"><div class="orbit-dot"></div><div class="orbit-dot two"></div><div class="orbit-inner"><div><b>CUI</b><small>Connect</small></div></div></div></div></section>'+
    '<section class="metrics" aria-label="Campus summary">'+metric("▤",byKind("announcements").length,"Announcements","announcements")+metric("▦",all.length,"Upcoming events","events")+metric("◈",state.joined.length,"Joined clubs","clubs")+metric("☆",state.saved.length,"Saved items","saved")+'</section>'+
    '<div class="dashboard-grid"><div class="dashboard-col">'+panel("Latest announcements","announcements",latest.map(feedRow).join("")||'<p class="intro">No announcements yet.</p>')+
    panel("Study resources","resources",byKind("resources").slice(0,2).map(x=>'<article class="feed-row"><div class="feed-icon" aria-hidden="true">▱</div><div class="feed-content"><div class="feed-meta">'+pill(x)+'<span>'+esc(x.subject)+'</span></div><h3>'+esc(x.title)+'</h3><p>'+esc(short(x.body,90))+'</p></div>'+openButton(x)+'</article>').join(""))+'</div>'+
    '<div class="dashboard-col">'+panel("Upcoming events","events",all.slice(0,3).map(eventBrief).join("")||'<p class="intro">No upcoming events.</p>')+
    '<section class="panel"><div class="panel-head"><h2>Quick access</h2></div><div class="panel-body quick-grid">'+quick("⌕","Lost & found","Report an item","lost")+quick("◈","Clubs","Find your people","clubs")+quick("▱","Resources","Study smarter","resources")+quick("☆","Saved items","Your shortlist","saved")+'</div></section></div></div>';
}
function tile(x){
  let action = "", extras="", meta="", iconClass="", icon=pageIcons[x.kind]||"▤";
  if(x.kind==="events"){extras='<p class="fine"><b>'+esc(dateText(x.date))+'</b> · '+esc(timeText(x.time))+'<br>'+esc(x.location)+'</p>';action=btn("rsvp",has("going",x.id)?"✓ Going — cancel":"RSVP",x.id)}
  if(x.kind==="clubs"){iconClass=x.category==="Arts"?"purple":x.category==="Sports"?"gold":"blue";action=btn("join",has("joined",x.id)?"✓ Joined — leave":"Join club",x.id)}
  if(x.kind==="lost"){extras='<p class="fine">'+esc(x.location)+' · '+(x.resolved?"Resolved":"Open")+'</p>';action=x.mine&&!x.resolved?btn("resolve","Mark resolved",x.id):""}
  if(x.kind==="resources"){extras='<p class="fine">'+esc(x.subject)+'</p>';action=btn("details","Read resource",x.id);}
  if(x.kind==="announcements")meta='<p class="fine">'+esc(x.author)+' · '+relative(x.created)+'</p>';
  return '<article class="tile"><div class="tile-top"><div class="tile-icon '+iconClass+'" aria-hidden="true">'+icon+'</div>'+pill(x)+'</div><h3>'+esc(x.title)+'</h3>'+meta+'<p>'+esc(short(x.body,180))+'</p>'+extras+'<div class="tile-actions">'+(action||openButton(x))+(action&&x.kind!=="resources"?openButton(x):"")+saveButton(x)+'</div></article>'
}
const descriptions={announcements:"Stay up to date with campus discussions, academic notices and student stories.",events:"Discover sample workshops and gatherings, and manage your local RSVP list.",clubs:"Find communities that share your interests and keep track of clubs you join.",lost:"Report a misplaced or found item. Avoid posting personal contact details.",resources:"Browse learning notes, practice exercises, helpful guides and links.",saved:"Keep everything you want to revisit in one place."};
function section(){
  const saved=page==="saved";let items=saved?state.items.filter(x=>has("saved",x.id)):byKind(page);
  let filters=saved?["All",...Object.keys(groupNames).map(x=>groupNames[x])]:["All",...categories[page]];
  if(page==="events")filters.push("Going");if(page==="clubs")filters.push("Joined");if(page==="lost")filters.push("Resolved");
  if(filter!=="All"){
    if(filter==="Going")items=items.filter(x=>has("going",x.id));else if(filter==="Joined")items=items.filter(x=>has("joined",x.id));else if(filter==="Resolved")items=items.filter(x=>x.resolved);else if(saved)items=items.filter(x=>groupNames[x.kind]===filter);else items=items.filter(x=>x.category===filter);
  }
  if(page==="events")items.sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));else items.sort((a,b)=>b.created.localeCompare(a.created));
  const labels={announcements:"New announcement",events:"Add an event",clubs:"Add a club",lost:"Report an item",resources:"Share a resource"};
  return '<div class="page-heading"><div><p class="eyebrow">Campus community</p><h1>'+pages[page]+'</h1><p class="intro">'+descriptions[page]+'</p></div>'+(!saved?btn("new-kind",labels[page],page,"primary"):"")+'</div><div class="filterbar"><div class="filters" aria-label="Filter '+pages[page]+'">'+filters.map(f=>'<button aria-pressed="'+(filter===f)+'" class="tag-button '+(filter===f?"active":"")+'" data-action="filter" data-id="'+esc(f)+'">'+esc(f)+'</button>').join("")+'</div><span class="count">'+items.length+' '+(items.length===1?"item":"items")+'</span></div>'+
    (items.length?'<section class="section-grid" aria-label="'+pages[page]+'">'+items.map(tile).join("")+'</section>':'<div class="empty"><h2>No items here yet</h2><p>'+(saved?"Save posts, resources, events or clubs to find them here.":"Try another filter or add a new item.")+'</p><button class="secondary" data-action="filter" data-id="All">Show all</button></div>');
}
function searchView(){const q=query.trim().toLowerCase();const matches=state.items.filter(x=>[x.title,x.body,x.category,x.subject,x.location,groupNames[x.kind]].filter(Boolean).join(" ").toLowerCase().includes(q));return '<div class="page-heading"><div><p class="eyebrow">Campus search</p><h1>Search results</h1><p class="intro">'+matches.length+' matching '+(matches.length===1?"item":"items")+' for “'+esc(query.trim())+'”</p></div>'+btn("clear-search","Clear search","","secondary")+'</div>'+(matches.length?'<div class="section-grid">'+matches.map(tile).join("")+'</div>':'<div class="empty"><h2>No matches found</h2><p>Try a different keyword, such as Git, academic or creative.</p></div>')}
function render(){
  document.querySelector("#crumb").textContent=query.trim()?"Search":pages[page];document.querySelectorAll("[data-page]").forEach(a=>{if(a.dataset.page===page&&!query.trim())a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});
  main.innerHTML=query.trim()?searchView():page==="dashboard"?dashboard():section();
}
function handleHash(){const next=location.hash.slice(1);page=Object.hasOwn(pages,next)?next:"dashboard";filter="All";query="";search.value="";render();closeMenu();window.scrollTo({top:0,behavior:"instant"})}
function closeMenu(){document.querySelector("#sidebar").classList.remove("open");document.querySelector("#menuBtn").setAttribute("aria-expanded","false");document.querySelector("#overlay").hidden=true}
function openDialog(title,kicker,body){document.querySelector("#dialogTitle").textContent=title;document.querySelector("#dialogKicker").textContent=kicker;document.querySelector("#dialogBody").innerHTML=body;if(!dialog.open)dialog.showModal()}
function safeURL(v){try{const u=new URL(v);if(["http:","https:"].includes(u.protocol))return u.href}catch(e){}return ""}
function details(id){const x=item(id);if(!x)return;const info=x.kind==="events"?dateText(x.date)+" · "+timeText(x.time)+" · "+x.location:x.kind==="lost"?x.location+(x.resolved?" · Resolved":" · Open"):x.kind==="resources"?x.subject:x.author+" · "+relative(x.created);
  openDialog(x.title,groupNames[x.kind],'<div class="tile-top">'+pill(x)+'<span class="count">'+esc(info)+'</span></div><p class="details-body">'+esc(x.body)+'</p>'+(x.url&&safeURL(x.url)?'<a class="secondary" href="'+esc(safeURL(x.url))+'" target="_blank" rel="noopener noreferrer">Open external resource ↗</a>':"")+'<div class="details-actions">'+saveButton(x)+
    (x.kind==="events"?btn("rsvp",has("going",id)?"✓ Going — cancel":"RSVP",id):x.kind==="clubs"?btn("join",has("joined",id)?"✓ Joined — leave":"Join club",id):x.kind==="lost"&&x.mine&&!x.resolved?btn("resolve","Mark resolved",id):"")+(x.mine?btn("delete","Delete my post",id,"ghost"):"")+'</div>');
  dialog.dataset.details=id;
}
function input(label,name,placeholder,type="text",required=true,max=100){return '<label>'+label+'<input name="'+name+'" type="'+type+'" placeholder="'+esc(placeholder)+'" '+(required?"required":"")+' maxlength="'+max+'"></label>'}
function compose(kind="announcements"){
  if(!categories[kind])kind="announcements";delete dialog.dataset.details;
  const titles={announcements:"Share a campus announcement",events:"Add a campus event",clubs:"Add a club or society",lost:"Report a lost or found item",resources:"Share a study resource"};
  const extras=kind==="events"?'<div class="form-two">'+input("Date","date","","date")+input("Time","time","","time")+'</div>'+input("Location","location","e.g. Study space"):
    kind==="lost"?input("Last seen / found at","location","e.g. Library reading area"):
    kind==="resources"?input("Subject","subject","e.g. Software engineering")+input("External link (optional)","url","https://…","url",false,500):"";
  openDialog(titles[kind],"New campus post",'<form class="form" id="composeForm" data-kind="'+kind+'"><label>Post type<select id="postType" name="kind">'+Object.entries(groupNames).map(([k,v])=>'<option value="'+k+'" '+(kind===k?"selected":"")+'>'+v+'</option>').join("")+'</select></label><label>Category<select name="category">'+categories[kind].map(c=>'<option>'+esc(c)+'</option>').join("")+'</select></label>'+input("Title","title","Give your post a clear title")+'<label>Description<textarea name="body" required maxlength="1800" placeholder="Share relevant details…"></textarea><small>Do not include private phone numbers, passwords or student records.</small></label>'+extras+'<p class="form-error" role="alert" hidden></p><div class="form-buttons">'+btn("close-dialog","Cancel","","secondary")+'<button type="submit" class="primary">Publish locally</button></div></form>');
  const cancel=dialog.querySelector('[data-action="close-dialog"]:not(.close)');if(cancel)cancel.type="button";
}
function publish(form){const f=Object.fromEntries(new FormData(form)), kind=form.dataset.kind;const error=form.querySelector(".form-error");
  function fail(msg){error.textContent=msg;error.hidden=false}
  const title=f.title.trim(),body=f.body.trim();if(!title||!body)return fail("Please enter a title and description.");if(!categories[kind]?.includes(f.category))return fail("Select a valid category.");
  if((kind==="events"||kind==="lost")&&!f.location.trim())return fail("Enter a location.");if(kind==="resources"&&!f.subject.trim())return fail("Enter a subject.");if(kind==="events"&&(f.date<dayOffset(0)||!f.time))return fail("Choose today or a future event date.");if(f.url&&!safeURL(f.url))return fail("Use an http:// or https:// web address.");
  const id=(globalThis.crypto?.randomUUID?.()||"local-"+Date.now()+"-"+Math.random().toString(36).slice(2));
  const post={id,kind,category:f.category,title,body,author:"Student demo",created:new Date().toISOString(),mine:true};for(const k of ["date","time","location","subject","url"]){if(f[k])post[k]=f[k].trim()}if(kind==="lost")post.resolved=false;state.items.unshift(post);persist();dialog.close();location.hash=kind;query="";search.value="";filter="All";page=kind;render();notify("Post published locally");
}
function action(e){const b=e.target.closest("[data-action]");if(!b)return;const id=b.dataset.id,a=b.dataset.action;
  if(a==="close-dialog"){dialog.close();return}
  if(a==="details"){details(id);return}
  if(a==="new-kind"){compose(id);return}
  if(a==="filter"){filter=id;render();return}
  if(a==="clear-search"){query="";search.value="";render();return}
  if(a==="save")toggle("saved",id,"Added to saved items","Removed from saved items");
  if(a==="rsvp")toggle("going",id,"RSVP recorded on this device","RSVP cancelled");
  if(a==="join")toggle("joined",id,"Club added to your list","Club removed from your list");
  if(a==="resolve"){const x=item(id);if(x?.mine){x.resolved=true;persist();render();notify("Listing marked as resolved")}}
  if(a==="delete"){const x=item(id);if(!x?.mine)return;openDialog("Delete your post?","Confirm removal",'<p class="details-body">This removes the post and its saved, RSVP or club state from this device.</p><div class="details-actions">'+btn("details","Keep post",id)+btn("confirm-delete","Delete permanently",id,"primary")+'</div>');return}
  if(a==="confirm-delete"){if(!item(id)?.mine)return;state.items=state.items.filter(x=>x.id!==id);for(const k of ["saved","going","joined"])state[k]=state[k].filter(v=>v!==id);persist();dialog.close();render();notify("Post deleted");return}
  if(dialog.open&&dialog.dataset.details===id)details(id);
}
document.addEventListener("click",action);
document.addEventListener("submit",e=>{if(e.target.id==="composeForm"){e.preventDefault();publish(e.target)}});
document.addEventListener("change",e=>{if(e.target.id==="postType")compose(e.target.value)});
dialog.addEventListener("close",()=>{delete dialog.dataset.details});
document.querySelector("#newPost").addEventListener("click",()=>compose(categories[page]?page:"announcements"));
document.querySelector("#menuBtn").addEventListener("click",()=>{const expanded=document.querySelector("#sidebar").classList.toggle("open");document.querySelector("#menuBtn").setAttribute("aria-expanded",String(expanded));document.querySelector("#overlay").hidden=!expanded});
document.querySelector("#overlay").addEventListener("click",closeMenu);
search.addEventListener("input",()=>{query=search.value;render()});
document.addEventListener("keydown",e=>{if(e.key==="/"&&!dialog.open&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){e.preventDefault();search.focus()}if(e.key==="Escape"&&!dialog.open)closeMenu()});
window.addEventListener("hashchange",handleHash);
handleHash();
