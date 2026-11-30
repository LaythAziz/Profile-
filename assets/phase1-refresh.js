/* Phase 1 — progressive entrance polish; never blocks content or user interaction */
(()=>{
 const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(reduce)return;
 const hero=document.querySelector('.hero');
 if(hero){
  hero.classList.add('phase1-ready');
  requestAnimationFrame(()=>hero.classList.add('phase1-entered'));
 }
 const targets=document.querySelectorAll('.hero-copy > *, .visual, .content-section .section-head, .about-grid > *, .projects > *, .skills-grid > *, .service-card, .contact-grid > *');
 if(!('IntersectionObserver' in window)){targets.forEach(el=>el.classList.add('phase1-in'));return;}
 const observer=new IntersectionObserver(entries=>{
  entries.forEach(entry=>{
   if(entry.isIntersecting){entry.target.classList.add('phase1-in');observer.unobserve(entry.target);}
  });
 },{threshold:.08,rootMargin:'0px 0px -4% 0px'});
 targets.forEach((el,i)=>{el.classList.add('phase1-out');el.style.setProperty('--phase1-delay',Math.min(i%5,4)*65+'ms');observer.observe(el);});
})();
