/* Profile 2.0 progressive enhancements — non-blocking and dependency-free */
(()=>{
 const sections=[...document.querySelectorAll('.p20-reveal')];
 if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
   if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target)}
  }),{threshold:.08,rootMargin:'0px 0px -30px 0px'});
  sections.forEach(el=>observer.observe(el));
 }else sections.forEach(el=>el.classList.add('is-visible'));
 document.querySelectorAll('.surface,.project,.p20-card').forEach(card=>{
  card.addEventListener('pointermove',event=>{
   const r=card.getBoundingClientRect();
   card.style.setProperty('--pointer-x',((event.clientX-r.left)/r.width*100)+'%');
   card.style.setProperty('--pointer-y',((event.clientY-r.top)/r.height*100)+'%');
  },{passive:true});
 });
 // Native browser scroll restoration keeps the user's position on refresh and history navigation.
 if('scrollRestoration' in history) history.scrollRestoration='auto';
 const navLinks=[...document.querySelectorAll('.navlinks a[href^="#"]')];
 if(navLinks.length&&'IntersectionObserver' in window){
  const navObserver=new IntersectionObserver(entries=>{
   entries.forEach(entry=>{
    if(entry.isIntersecting) navLinks.forEach(link=>link.classList.toggle('active',link.hash==='#'+entry.target.id));
   });
  },{rootMargin:'-25% 0px -65% 0px'});
  document.querySelectorAll('main section[id]').forEach(section=>navObserver.observe(section));
 }
 document.querySelectorAll('.p20-case summary').forEach(summary=>summary.setAttribute('aria-label',summary.textContent.trim()+' — عرض تفاصيل دراسة الحالة'));
})();