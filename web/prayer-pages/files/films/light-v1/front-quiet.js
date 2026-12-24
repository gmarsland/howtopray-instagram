/* The two neighbours sleep until the visitor puts the light on. Then they wake, one after the other. */
(()=>{const n=[...document.querySelectorAll('.row1 .win.b.on')],l=document.getElementById('light'),f=document.getElementById('nameform');if(!n.length||!l)return;
n.forEach(w=>w.classList.remove('on'));let woke=0;const wake=()=>{if(woke)return;woke=1;n.forEach((w,i)=>setTimeout(()=>w.classList.add('on'),1400+900*i))};
l.addEventListener('click',wake);if(f)f.addEventListener('submit',wake)})();
