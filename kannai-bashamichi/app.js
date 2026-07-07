/* Kannai Bashamichi — light theme · slideshow · smooth scroll · booking */
(function(){
  "use strict";
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function qs(s,e){return (e||document).querySelector(s);}
  function qsa(s,e){return [].slice.call((e||document).querySelectorAll(s));}

  /* 1 · Preloader (percentage, once per session, never blocks) */
  function initPreloader(){
    var pre=qs("#preloader"); if(!pre) return;
    var noload=location.search.indexOf("noload")>=0, seen=false;
    try{ seen=sessionStorage.getItem("kb_seen")==="1"; }catch(e){}
    if(noload||seen){ if(pre.parentNode) pre.parentNode.removeChild(pre); return; }
    var num=qs(".pl-num",pre), bar=qs(".pl-bar i",pre);
    var imgs=[].slice.call(document.images), total=imgs.length+2, done=0, shown=0, fin=false;
    function inc(){ done=Math.min(done+1,total); }
    imgs.forEach(function(im){ if(im.complete) inc(); else { im.addEventListener("load",inc); im.addEventListener("error",inc);} });
    if(document.fonts&&document.fonts.ready) document.fonts.ready.then(inc); else inc();
    function paint(){ if(num)num.textContent=Math.round(shown); if(bar)bar.style.transform="scaleX("+(shown/100)+")"; }
    function tick(){ if(fin)return; var t=Math.min(99,Math.round(done/total*100)); shown+=(t-shown)*.12; if(t-shown<.6)shown=t; paint(); requestAnimationFrame(tick); }
    function finish(){ if(fin)return; fin=true; try{sessionStorage.setItem("kb_seen","1");}catch(e){}
      shown=100; paint(); pre.classList.add("out"); setTimeout(function(){ if(pre.parentNode)pre.parentNode.removeChild(pre); },750); }
    requestAnimationFrame(tick);
    if(document.readyState==="complete") setTimeout(finish,300);
    else window.addEventListener("load",function(){ setTimeout(finish,300); });
    setTimeout(finish,6000);
  }

  /* 2 · Hero slideshow */
  function initSlideshow(){
    var wrap=qs(".hero .slides"); if(!wrap) return;
    var slides=qsa(".hero .slide"), dotsWrap=qs("#dots");
    if(!dotsWrap) return;
    var i=0, timer=null, dur=5000;
    slides.forEach(function(_,n){
      var b=document.createElement("button"); b.setAttribute("aria-label","Slide "+(n+1));
      b.innerHTML="<i></i>"; if(n===0)b.className="on";
      b.addEventListener("click",function(){ go(n); restart(); });
      dotsWrap.appendChild(b);
    });
    var dots=qsa("button",dotsWrap);
    function go(n){
      if(slides.length<2) return;
      slides[i].classList.remove("active"); if(dots[i])dots[i].classList.remove("on");
      i=(n+slides.length)%slides.length;
      slides[i].classList.add("active"); if(dots[i]){ dots[i].classList.add("on");
        var f=qs("i",dots[i]); if(f){ f.style.animation="none"; void f.offsetWidth; f.style.animation=""; } }
    }
    function next(){ go(i+1); }
    function restart(){ if(timer)clearInterval(timer); if(!reduce&&slides.length>1) timer=setInterval(next,dur); }
    restart();
    document.addEventListener("visibilitychange",function(){ if(document.hidden){if(timer)clearInterval(timer);} else restart(); });
    if("IntersectionObserver" in window){
      new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting) restart(); else if(timer) clearInterval(timer); }); },{threshold:.12})
        .observe(qs(".hero"));
    }
  }

  /* 3 · Nav (mobile menu + dropdown reachability) */
  function initNav(){
    var head=qs("#head"), burger=qs(".burger");
    if(burger) burger.addEventListener("click",function(){
      var open=head.classList.toggle("open"); burger.textContent=open?"×":"☰";
      document.body.style.overflow=open?"hidden":"";
    });
    qsa(".nav-links a").forEach(function(a){ a.addEventListener("click",function(){
      head.classList.remove("open"); if(burger)burger.textContent="☰"; document.body.style.overflow="";
    });});
  }

  /* 4 · Motion: header state, FAB, smooth scroll, reveals */
  function showAll(){
    qsa(".reveal").forEach(function(el){ el.style.opacity="1"; el.style.transform="none"; });
    qsa("[data-img]").forEach(function(el){ el.style.clipPath="none"; });
  }
  function initMotion(){
    var head=qs("#head"), fab=qs("#fab"), hero=qs(".hero");
    function onScroll(){
      var y=window.scrollY||window.pageYOffset;
      if(head) head.classList.toggle("scrolled", y>40);
      if(fab){ var past = hero ? y > hero.offsetHeight*0.6 : y>500; fab.classList.toggle("show", past); }
    }
    onScroll(); window.addEventListener("scroll",onScroll,{passive:true});
    if(reduce || typeof gsap==="undefined"){ showAll(); return; }
    var nosmooth = location.search.indexOf("nosmooth")>=0;
    if(!nosmooth && typeof Lenis!=="undefined"){
      var lenis=new Lenis({duration:1.1,easing:function(t){return 1-Math.pow(1-t,4);}});
      function raf(t){ lenis.raf(t); requestAnimationFrame(raf); } requestAnimationFrame(raf);
      document.documentElement.classList.add("lenis");
      if(window.ScrollTrigger) lenis.on("scroll",ScrollTrigger.update);
    }
    if(window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
    // hero entrance
    var tl=gsap.timeline({defaults:{ease:"power4.out"}});
    tl.from(".hero h1 .line",{y:34,opacity:0,duration:1.05,stagger:.12},0)
      .from(".hero-kana",{y:16,opacity:0,duration:.8},.15)
      .from(".hero .sub",{y:18,opacity:0,duration:.9},.4)
      .from(".hero-cta",{y:18,opacity:0,duration:.9},.55)
      .from(".dots,.scrollcue",{opacity:0,duration:.8},.8);
    // scroll reveals
    qsa(".reveal").forEach(function(el){
      gsap.to(el,{opacity:1,y:0,duration:.9,ease:"power3.out",
        scrollTrigger:{trigger:el,start:"top 88%"}});
    });
    qsa("[data-img]").forEach(function(el){
      gsap.fromTo(el,{clipPath:"inset(0 0 100% 0)"},{clipPath:"inset(0 0 0% 0)",duration:1.1,ease:"power3.out",
        scrollTrigger:{trigger:el,start:"top 84%"}});
    });
  }

  /* 5 · Treatments interactive index (hub pages) */
  function initTreatments(){
    var tx=qs(".tx"); if(!tx) return;
    var rows=qsa(".tx-row",tx), pvs=qsa(".tx-preview .pv",tx), cap=qs(".tx-preview .cap",tx);
    function show(n){
      rows.forEach(function(r,k){ r.classList.toggle("active",k===n); });
      pvs.forEach(function(p,k){ p.classList.toggle("show",k===n); });
      if(cap&&rows[n]) cap.textContent=rows[n].getAttribute("data-name")||"";
    }
    rows.forEach(function(r,n){
      r.addEventListener("mouseenter",function(){ show(n); });
      r.addEventListener("focus",function(){ show(n); });
    });
    if(pvs.length) show(0);
  }

  /* 6 · Booking modal */
  function initBooking(){
    if(qs("#bkbg")) return;
    var bg=document.createElement("div"); bg.className="bk-bg"; bg.id="bkbg";
    var m=document.createElement("div"); m.className="bk"; m.id="bk"; m.setAttribute("role","dialog"); m.setAttribute("aria-modal","true");
    m.innerHTML='<button class="x" aria-label="Close">×</button>'+
      '<div id="bkbody"></div>';
    document.body.appendChild(bg); document.body.appendChild(m);

    // open days: next 14 days, skip Wed(3) & Sun(0)
    var days=[]; var d=new Date(); var add=0;
    while(days.length<8 && add<21){ var t=new Date(d.getTime()+add*864e5); var w=t.getDay(); if(w!==3&&w!==0) days.push(t); add++; }
    var dn=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"], mn=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    function times(date){ return date.getDay()===6 ? ["11:00","13:00","16:00","17:00","18:00"] : ["10:00","11:00","13:00","16:00","17:00","18:00","19:00"]; }
    var sel={day:null,time:null};
    function form(){
      var h='<h3>Book an appointment</h3><p class="sb">Pick a time and we’ll confirm by phone or LINE — usually same day. The first consultation is free.</p>';
      h+='<label>Choose a day</label><div class="chips" id="cd">';
      days.forEach(function(t,k){ h+='<button class="chip" data-d="'+k+'">'+dn[t.getDay()]+' '+t.getDate()+' '+mn[t.getMonth()]+'</button>'; });
      h+='</div><div id="timewrap" style="display:none"><label>Choose a time</label><div class="chips" id="ct"></div></div>';
      h+='<label>Your name</label><input id="bn" type="text" placeholder="Name" autocomplete="name">';
      h+='<label>Phone or email</label><input id="bp" type="text" placeholder="So we can confirm" autocomplete="tel">';
      h+='<button class="btn btn-primary go" id="bsubmit">Request this appointment</button>';
      h+='<div class="alt">or message us on <a href="https://line.me/R/ti/p/@kabashika" target="_blank" rel="noopener">LINE</a> · call <a href="tel:+81452990488">045-299-0488</a></div>';
      qs("#bkbody").innerHTML=h;
      qsa("#cd .chip").forEach(function(c){ c.addEventListener("click",function(){
        qsa("#cd .chip").forEach(function(x){x.classList.remove("sel");}); c.classList.add("sel");
        sel.day=days[+c.getAttribute("data-d")]; sel.time=null;
        var tw=qs("#timewrap"); tw.style.display="block";
        var ct=qs("#ct"); ct.innerHTML=""; times(sel.day).forEach(function(tm){
          var b=document.createElement("button"); b.className="chip"; b.textContent=tm;
          b.addEventListener("click",function(){ qsa("#ct .chip").forEach(function(x){x.classList.remove("sel");}); b.classList.add("sel"); sel.time=tm; });
          ct.appendChild(b);
        });
      });});
      qs("#bsubmit").addEventListener("click",function(){
        var nm=qs("#bn").value.trim(), ph=qs("#bp").value.trim();
        if(!sel.day){ alert("Please choose a day."); return; }
        if(!sel.time){ alert("Please choose a time."); return; }
        if(!nm||!ph){ alert("Please add your name and a way to reach you."); return; }
        done(nm);
      });
    }
    function done(nm){
      var t=sel.day, ds=dn[t.getDay()]+" "+t.getDate()+" "+mn[t.getMonth()];
      qs("#bkbody").innerHTML='<div class="ok"><div class="ic">✓</div>'+
        '<h3>Thank you'+(nm?", "+nm.split(" ")[0]:"")+'</h3>'+
        '<p class="sb">We’ll confirm <b>'+ds+' at '+sel.time+'</b> by phone or LINE shortly. If you’d like to reach us first:</p>'+
        '<div class="btns" style="justify-content:center"><a class="btn btn-line" href="https://line.me/R/ti/p/@kabashika" target="_blank" rel="noopener">Message on LINE</a>'+
        '<a class="btn btn-ghost" href="tel:+81452990488">Call 045-299-0488</a></div></div>';
    }
    function open(){ form(); sel={day:null,time:null}; bg.classList.add("open"); m.classList.add("open"); document.body.style.overflow="hidden"; }
    function close(){ bg.classList.remove("open"); m.classList.remove("open"); document.body.style.overflow=""; }
    bg.addEventListener("click",close); qs(".x",m).addEventListener("click",close);
    document.addEventListener("keydown",function(e){ if(e.key==="Escape") close(); });
    qsa("[data-book]").forEach(function(b){ b.addEventListener("click",function(e){ e.preventDefault(); open(); }); });
  }

  document.addEventListener("DOMContentLoaded",function(){
    initPreloader(); initSlideshow(); initNav(); initTreatments(); initBooking(); initMotion();
  });
})();
