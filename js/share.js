// Send the game to a friend: the phone's own share sheet, a link to copy, a code to scan, and the trailer. Apps that show link previews read the trailer from the tags at the top of index.html.
const Share=(()=>{
  const URL_='https://zebrinplays.github.io/ash-runner/',film=$('film'),vid=film.querySelector('video'),SAY=$('shareSay').textContent;let from='title',brag='';
  const words=()=>brag||'Ash Runner: mow down monsters, build your car and outrun the storm. Free, and it plays right from this link.';
  function stop(){vid.pause();film.classList.remove('on')}
  function close(){stop();from==='title'?title():show(from)}
  function open(id){from=id;brag=id==='result'&&run.kills>0?'I killed '+run.kills+(run.kills===1?' monster':' monsters')+' on my last run in Ash Runner. Can you beat that? It is free and plays right from this link.':'';$('shareSay').textContent=SAY;$('shareCopy').textContent='Copy the link';
    $('shareGo').textContent=navigator.share?'Send the link':'Copy the link';$('shareCopy').hidden=!navigator.share;show('share')}
  // no clipboard: put the address on the card, so it can be pressed and copied
  function copy(b){const ok=()=>{b.textContent='Copied'},no=()=>{$('shareSay').textContent=URL_};try{navigator.clipboard.writeText(URL_).then(ok,no)}catch(e){no()}}
  // closing the share sheet without sending is not a fault
  function send(){stop();if(!navigator.share)return copy($('shareGo'));try{navigator.share({title:'Ash Runner',text:words(),url:URL_}).catch(e=>{if(e.name!=='AbortError'&&e.name!=='InvalidStateError')copy($('shareCopy'))})}catch(e){copy($('shareCopy'))}}
  $('filmGo').onclick=()=>{if(!vid.paused)return stop();if(!vid.src)vid.src='trailer.mp4';film.classList.add('on');vid.volume=1;const r=vid.play();if(r&&r.catch)r.catch(stop)};
  addEventListener('visibilitychange',()=>{if(document.hidden)stop()});vid.onerror=()=>{if(vid.src){stop();$('shareSay').textContent='The trailer needs a connection to play.'}};
  for(const b of document.querySelectorAll('.send'))b.onclick=()=>{Sound.init();Sound.play.click();open(b.closest('.screen').id)};
  $('shareGo').onclick=send;$('shareCopy').onclick=()=>copy($('shareCopy'));$('shareBack').onclick=()=>{Sound.play.click();close()};
  return{open,close,words}})();
