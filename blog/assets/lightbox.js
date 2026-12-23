"use strict";
(()=>{
const selector=".article-hero img,.prose figure img,.prose > img,.photoessay img,.prose .gallery img";
let dialog,list=[],index=0,returnFocus=null,touchStart=null;
const make=(tag,cls,text)=>{let e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
function control(label,text,act){const b=make("button","lightbox-control",text);b.type="button";b.setAttribute("aria-label",label);b.addEventListener("click",act);return b}
function init(){
 dialog=make("dialog","photo-lightbox");dialog.setAttribute("aria-label","Full-screen photograph");
 const bar=make("div","lightbox-bar"),controls=make("div","lightbox-controls"),counter=make("span","lightbox-count");counter.setAttribute("aria-live","polite");
 const prev=control("Previous photograph","‹",()=>show(index-1)),next=control("Next photograph","›",()=>show(index+1)),close=control("Close photograph","×",()=>dialog.close());
 controls.append(prev,counter,next);bar.append(controls,close);
 const stage=make("div","lightbox-stage"),image=make("img","lightbox-image");stage.append(image);
 const caption=make("p","lightbox-caption");dialog.append(bar,stage,caption);
 dialog.components={prev,next,counter,image,caption};document.body.append(dialog);
 dialog.addEventListener("close",()=>{document.body.classList.remove("lightbox-open");dialog.components.image.removeAttribute("src");if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});returnFocus=null});
 dialog.addEventListener("keydown",e=>{if(e.key==="ArrowLeft"){e.preventDefault();show(index-1)}else if(e.key==="ArrowRight"){e.preventDefault();show(index+1)}else if(e.key==="Escape"){e.preventDefault();dialog.close()}});
 stage.addEventListener("click",e=>{if(e.target===stage)dialog.close()});
 stage.addEventListener("touchstart",e=>{if(e.touches.length===1)touchStart={x:e.touches[0].clientX,y:e.touches[0].clientY};else touchStart=null},{passive:true});
 stage.addEventListener("touchend",e=>{if(!touchStart||!e.changedTouches.length)return;const x=e.changedTouches[0].clientX-touchStart.x,y=e.changedTouches[0].clientY-touchStart.y;touchStart=null;if(Math.abs(x)>55&&Math.abs(x)>Math.abs(y)*1.3)show(index+(x<0?1:-1))},{passive:true});
}
function show(i){if(i<0||i>=list.length)return;index=i;const item=list[i],img=item.querySelector("img"),c=dialog.components;
 c.image.src=img.currentSrc||img.src;c.image.alt=img.alt||"Photograph";
 const text=img.closest("figure")?.querySelector("figcaption")?.textContent?.trim()||"";c.caption.textContent=text;c.caption.hidden=!text;
 c.counter.textContent=(index+1)+" / "+list.length;c.prev.disabled=index===0;c.next.disabled=index===list.length-1;
}
function open(button){if(!dialog)init();list=[...document.querySelectorAll(".photo-zoom")].filter(n=>n.getClientRects().length>0);const i=list.indexOf(button);if(i<0)return;returnFocus=button;show(i);document.body.classList.add("lightbox-open");dialog.showModal();dialog.querySelector('[aria-label="Close photograph"]').focus()}
function prepare(){
 for(const img of document.querySelectorAll(selector)){
  if(img.dataset.viewerReady||img.closest("a,button,.photo-lightbox"))continue;
  img.dataset.viewerReady="true";const b=make("a","photo-zoom");b.href=img.currentSrc||img.src;b.setAttribute("aria-label",img.alt?"Enlarge photograph: "+img.alt:"Enlarge photograph");img.before(b);b.append(img);b.addEventListener("click",e=>{if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();open(b)});
 }
}
prepare();let queued=false;
new MutationObserver(()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;prepare()})}}).observe(document.body,{childList:true,subtree:true});
})();

/* Add links on existing articles without rewriting their saved content. */
(()=>{const f=document.querySelector("footer.wrap.footer");if(!f||f.querySelector(".footer-social"))return;const n=document.createElement("nav");n.className="footer-social";n.setAttribute("aria-label","Social media");const link=(label,url)=>{const a=document.createElement("a");a.textContent=label;a.href=url;a.target="_blank";a.rel="noopener noreferrer";return a};const dot=document.createElement("span");dot.textContent=" · ";dot.setAttribute("aria-hidden","true");n.append(link("Instagram","https://instagram.com/importedlens"),dot,link("YouTube","https://www.youtube.com/@importedlens"));const credit=f.querySelector(".ai-credit");if(credit)f.insertBefore(n,credit);else f.append(n)})();

/* Consistent human credit on existing articles. */
(()=>{const c=document.querySelector("footer.wrap.footer .ai-credit");if(c&&c.textContent.trim()==="Website built with a little AI. Photographs made by a very real human.")c.textContent="Site built with AI. Photos shot by a human."})();

/* Private notes for the photographer, not public comments. */
(()=>{
 const path=location.pathname.replace(/^\//,"").replace(/\/index\.html$/,"").replace(/\/$/,"")+"/index.html";
 if(!/^blog\/\d{4}\/\d{2}\/\d{2}\/[a-z0-9][a-z0-9-]*\/index\.html$/.test(path))return;
 const main=document.querySelector("main");if(!main||main.querySelector(".reader-feedback"))return;
 const details=document.createElement("details");details.className="reader-feedback";
 details.innerHTML='<summary>Leave me a note</summary><form class="reader-note-form"><p>Your note goes privately to Joe and won’t appear on the blog.</p><label for="reader-name">Your name <span>(optional)</span></label><input id="reader-name" name="name" type="text" maxlength="80" autocomplete="given-name"><label for="reader-message">Your note</label><textarea id="reader-message" name="message" rows="4" required minlength="2" maxlength="1500"></textarea><div class="reader-note-trap" aria-hidden="true"><label for="reader-website">Leave this empty</label><input id="reader-website" name="website" tabindex="-1" autocomplete="off"></div><div class="reader-note-actions"><button type="submit">Send note</button><span role="status" aria-live="polite"></span></div></form>';
 const form=details.querySelector("form"), button=form.querySelector("button"),status=form.querySelector("[role=status]");
 form.addEventListener("submit",async event=>{
  event.preventDefault();if(button.disabled)return;
  const data={post:path,name:form.elements.name.value.trim(),message:form.elements.message.value.trim(),website:form.elements.website.value};
  if(data.message.length<2){status.textContent="Please write a note first.";return}
  button.disabled=true;status.textContent="Sending…";
  try{const r=await fetch("https://writer.joet.uk/api/reader-note",{method:"POST",mode:"cors",credentials:"omit",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});const result=await r.json();if(!r.ok||!result.ok)throw Error(result.error||"Couldn’t send the note.");form.reset();status.textContent="Thank you. Your note has been sent privately."}
  catch(e){status.textContent=e.message==="Failed to fetch"?"Couldn't send your note just now. Please try again.":e.message}
  finally{button.disabled=false}
 });
 const nav=main.querySelector(".adjacent-posts");if(nav)main.insertBefore(details,nav);else main.append(details);
})();

/* Navigation thumbnails must load reliably even after fast scrolling in Safari. */
(()=>{
 for(const img of document.querySelectorAll(".adjacent-posts .adjacent-thumb img")){
  const original=new URL(img.getAttribute("src")||"",document.baseURI);
  if(original.origin!==location.origin||!original.pathname.startsWith("/blog/assets/"))continue;
  let attempts=0;
  const retry=()=>{
   if(attempts===0){attempts++;const fresh=new URL(original);fresh.searchParams.set("nav-thumb-retry","1");img.src=fresh.href;return}
   img.removeEventListener("error",retry);
   // Keep the existing logo placeholder style if the photograph cannot load.
   if(!img.closest(".no-photo")){const placeholder=document.createElement("span");placeholder.className="no-photo";placeholder.setAttribute("aria-hidden","true");img.before(placeholder);placeholder.append(img);img.src="/blog/assets/imported-lens-icon.png"}
  };
  img.addEventListener("error",retry);
  img.loading="eager";img.decoding="auto";
  if(img.complete&&!img.naturalWidth)retry();
 }
})();
