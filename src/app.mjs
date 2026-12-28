import {DEFAULT,normalize,easing,graph,timedProgress} from './model.mjs';
const $=s=>document.querySelector(s);
const menu=$('[data-menu]'),nav=$('[data-nav]');menu.hidden=false;menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));nav.dataset.open=String(open)});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.dataset.open==='true'){menu.setAttribute('aria-expanded','false');nav.dataset.open='false';menu.focus()}});
const bench=$('[data-bench]');
if(bench){
 const names={linear:'Linear','ease-in':'Ease in','ease-out':'Ease out','ease-in-out':'Ease in out'};
 const params=new URLSearchParams(location.search);let state=normalize({...DEFAULT,curve:params.get('curve')}),running=false,frame=null;
 const media=matchMedia('(prefers-reduced-motion: reduce)'),play=$('[data-play]'),status=$('[data-status]'),curve=$('#curve'),progress=$('#progress'),duration=$('#duration');
 function render(){
  curve.value=state.curve;progress.value=String(Math.round(state.progress));duration.value=String(state.duration);
  const x=state.progress/100,y=easing(state.curve,x),round=n=>Math.round(n*100)/100;
  $('[data-curve-line]').setAttribute('points',graph(state.curve).map(p=>p.join(',')).join(' '));
  $('[data-graph-dot]').setAttribute('cx',String(round(40+320*x)));$('[data-graph-dot]').setAttribute('cy',String(round(280-240*y)));
  $('[data-linear-dot]').setAttribute('cx',String(round(40+520*x)));$('[data-eased-dot]').setAttribute('cx',String(round(40+520*y)));
  $('[data-input-value]').textContent=round(state.progress)+'%';$('[data-output-value]').textContent=round(y*100)+'%';$('[data-duration-value]').textContent=state.duration+' ms';
  $('[data-summary]').textContent=names[state.curve]+' / input '+round(state.progress)+'% / output '+round(y*100)+'%';
  play.textContent=running?'Pause':'Play once';play.disabled=media.matches;
 }
 function stop(message){if(frame!==null)cancelAnimationFrame(frame);frame=null;running=false;render();if(message)status.textContent=message}
 function playOnce(){
  if(media.matches){stop('Reduced motion enabled. Manual scrubbing remains available.');return}
  if(running){stop('Paused at the current position.');return}
  if(state.progress===100)state=normalize({...state,progress:0});
  const initial=state.progress,start=performance.now();running=true;render();status.textContent='Playing once. Pause or scrub to stop.';
  function tick(now){if(!running)return;state=normalize({...state,progress:timedProgress(initial,now-start,state.duration)});render();if(state.progress>=100){stop('Motion study complete.');return}frame=requestAnimationFrame(tick)}
  frame=requestAnimationFrame(tick);
 }
 for(const [el,key] of [[curve,'curve'],[progress,'progress'],[duration,'duration']])el.addEventListener('input',()=>{const value=key==='curve'?el.value:Number(el.value);if(running){if(frame!==null)cancelAnimationFrame(frame);frame=null;running=false}state=normalize({...state,[key]:value});render();status.textContent='Manual setting changed.'});
 play.addEventListener('click',playOnce);$('[data-reset]').addEventListener('click',()=>{state=normalize(DEFAULT);stop('Original study restored.')});
 media.addEventListener('change',()=>stop(media.matches?'Reduced motion enabled. Manual scrubbing remains available.':'Motion playback is available by request.'));
 render();if(media.matches)status.textContent='Reduced motion enabled. Manual scrubbing remains available.';bench.hidden=false;
}
