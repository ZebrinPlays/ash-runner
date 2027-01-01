// What changed, newest first. Shown by "What's new" on the title screen. Every version needs an entry: the publishing script checks.
const NOTES=[
  {v:29,t:'A new view',l:['You now see your car from behind, with the whole screen for the road. To get the dash back, pause and tap Change view.','Let go of the speed and you roll to a stop. Put your thumb back to carry on at the speed you are doing. You can turn this off in Settings, under Controls.','The first car is much slower. Upgrades and new vehicles now make a real difference to speed.','The speedometer is exact: it matches the distance you cover.','Wheels turn and steer, dust flies, and boost leaves flames.','Storm clocks give you more time, to match the new speeds.']},
  {v:28,t:'Feel every hit',l:['The edge of the screen glows red on the side a hit came from.','Bullets crack the windscreen, and every hit has a heavy thud.','The health gauge flashes red and shows how much you lost.','The screen pulses red while the storm, fire or a harpoon drains you, and when you are nearly wrecked.','Softer flashes in Settings tones it down.']},
  {v:27,t:'Haven opens up',l:['Haven is now a town. Tap a building to go in.','The bounty board has 13 kinds of job. Each tells you what to do, what it pays and how long until the storm.','Five new vehicles at the car lot, each with its own trick.','The map is twice as wide. Easy near Haven, harder and richer the farther you go. The first car will not survive the edges.','The ash storm blinds you and eats a full health bar in 20 seconds. Be home before it lands.','Jumps are now wrecks, fallen signs, broken road and rock.','Real recorded sounds: rain heard from inside the car, and a different engine for every vehicle.','New lighting. Turn it down in Settings, under Screen.','Stop at the gate to give up a job and keep your scrap.']},
  {v:26,t:'Hit the jumps',l:['Far more jumps, on the roads and out in the desert. Some are big.','Each has scrap in the air and a small bonus: one missile, a splash of boost, a little health or more scrap.']},
  {v:25,t:"Settings and what's new",l:["Settings now has sliders for volume, engine and effects, and music.","Tune how fast you steer and how far you slide for speed, or swap thumbs.","Soften bright flashes, choose the picture, and keep radio messages up longer.","This page. It is here whenever you want it, and it never pops up by itself.","Playing with no signal now always gives you the newest version you have downloaded."]},
  {v:24,t:'Boost on your terms',l:['When the boost tank runs dry, the speed gauge drops back to normal speed.','A chime tells you when boost is ready. Push up again to use it.']},
  {v:23,t:'Bigger tyres, tinted glass',l:['The car sits higher on bigger tyres, so they no longer cut into the body.','The cab has windows. They start cracked and dusty, and end up dark and clean.']},
  {v:22,t:'Menus that fit',l:['Every menu now scales to your screen, including small phones and zoomed displays.']},
  {v:21,t:'A calmer radio',l:['Each upgrade tells you what the next level gives you.','The radio says less, stays up longer, and shows your next goal when it is quiet.','Scrap you earn flashes on the scrap counter.','Pause shows the last few radio messages.']},
  {v:20,t:'Fair play',l:['Raiders now come for you if you park or drive in circles.','War rigs have to be fought up close.','Long drifts pay by distance, not by time.']},
  {v:19,t:'Ramming',l:['Boost into a raider to smash straight through it and win some boost back.']},
  {v:18,t:'Driving lesson',l:['A short lesson teaches you to drive, fight and repair.','The dash guide explains every dial. Find it on the pause screen.']},
  {v:16,t:'A real cabin',l:['A new dashboard with working dials.','Your car starts as a scrap heap and is rebuilt as you upgrade it.']},
  {v:15,t:'Boost and bosses',l:['Fuel is gone. Now there is a boost tank that refills.','Guns never run out. Only missiles are counted.','Twisters, lightning, wildlife and new music.']},
  {v:14,t:'Jobs and crew',l:['Strongholds to take, and jobs over the radio.','Rescue survivors and they join your crew.','Paint jobs and badges.']},
  {v:13,t:'A bigger desert',l:['A huge map to explore, with repair shops and free roam.']}
];
// Remembers the newest version this player has read about. Kept apart from the save, so starting a new game does not reset it.
const News=(()=>{const KEY='ash.notes',now=NOTES[0].v,$_=id=>document.getElementById(id);let seen=now;
  try{const s=parseInt(localStorage.getItem(KEY),10);
    // never been here: nothing is new. Played before this page existed: only the latest is
    seen=s>0?s:localStorage.getItem('ash.save')?now-1:now;if(!(s>0))localStorage.setItem(KEY,seen)}catch(e){}
  const fresh_=()=>NOTES.filter(n=>n.v>seen).length;
  function badge(){const n=fresh_();$_('newsDot').hidden=!n;$_('newsDot').textContent=n}
  function open(){const n=fresh_();$_('newsSince').textContent=n?n+(n===1?' update':' updates')+' since you last looked':'Nothing new since you last looked';
    $_('newsList').innerHTML=NOTES.map(q=>`<article${q.v>seen?' class="new"':''}><h3>${q.t}<span>${q.v>seen?'<b>New</b> ':''}Version ${q.v}</span></h3><ul>${q.l.map(t=>`<li>${t}</li>`).join('')}</ul></article>`).join('');
    show('news');$_('newsList').scrollTop=0;seen=now;try{localStorage.setItem(KEY,now)}catch(e){}badge()}
  return{open,badge,get unread(){return fresh_()}}})();
