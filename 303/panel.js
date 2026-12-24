import {BassVoice,defaults} from './voice.js'
import {DA_FUNK, defaultSound, bankName, names, noteName, blank, generate,original} from './patterns.js'
import {makeScope} from './scope.js'
export function mount303(root,api){
root.innerHTML='<link rel="stylesheet" href="./303/machine.css">'+"\n  <svg xmlns=\"http://www.w3.org/2000/svg\" class=\"icons\" aria-hidden=\"true\">\n    <symbol id=\"minus\" viewBox=\"0 0 24 24\"><path d=\"M5 12h14\"/></symbol>\n    <symbol id=\"plus\" viewBox=\"0 0 24 24\"><path d=\"M5 12h14M12 5v14\"/></symbol>\n    <symbol id=\"undo\" viewBox=\"0 0 24 24\"><path d=\"M8 5 3 10l5 5M3 10h11a6 6 0 0 1 6 6v3\"/></symbol>\n    <symbol id=\"redo\" viewBox=\"0 0 24 24\"><path d=\"m16 5 5 5-5 5m5-5H10a6 6 0 0 0-6 6v3\"/></symbol>\n    <symbol id=\"download\" viewBox=\"0 0 24 24\"><path d=\"M12 3v12m-5-5 5 5 5-5M4 15v4a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 20 19v-4\"/></symbol>\n    <symbol id=\"help\" viewBox=\"0 0 24 24\"><circle cx=\"12\" cy=\"12\" r=\"9.5\"/><path d=\"M9.3 9a2.78 2.78 0 1 1 4.3 2.38c-1.11.73-1.6 1.02-1.6 2.25M12 16.8v.02\" /></symbol>\n    <symbol id=\"close\" viewBox=\"0 0 24 24\"><path d=\"m6 6 12 12M6 18 18 6\"/></symbol>\n    <symbol id=\"random\" viewBox=\"0 0 24 24\"><g transform=\"rotate(-13 12 12)\"><rect x=\"3.25\" y=\"3.25\" width=\"17.5\" height=\"17.5\" rx=\"3.2\"/><path d=\"M8 8h.02M16 8h.02M8 16h.02M16 16h.02M12 12h.02\" stroke-width=\"2.8\"/></g></symbol>\n    <symbol id=\"clear\" viewBox=\"0 0 24 24\"><path d=\"M6.5 6.5 7.6 20q.1 1 1.2 1h6.4q1.1 0 1.2-1l1.1-13.5M4 6h16M9.2 6V3.3h5.6V6M10.35 10v6.8M13.65 10v6.8\"/></symbol>\n    <symbol id=\"saw\" viewBox=\"0 0 26 15\"><path d=\"M1 13 13 2v11L25 2v11\"/></symbol>\n    <symbol id=\"square\" viewBox=\"0 0 26 15\"><path d=\"M1 13V2h8v11h8V2h8\"/></symbol>\n    <symbol id=\"mark\" viewBox=\"0 0 200 34\">\n      <path d=\"M0 1h34c5 0 8.6 3.2 8.6 7.6 0 2.8-1.1 4.5-2.9 5.9H0v-3h32.9c3.9 0 3.9-4.9 0-4.9H0zM0 16h36c4.3 0 6.5 2.6 6.5 7v5.5c0 1.9.4 3.4 1.7 4.5H36c-.5-.8-.8-2-.8-3.8v-5c0-2-1.2-3-3.5-3H0zM0 22.8h7.6V33H0zM9.3 22.8h20.2c2.8 0 3.9 1.2 3.9 3.9V33H9.3z\"/>\n      <path fill-rule=\"evenodd\" d=\"M50 1h22.5C80 1 84 4.1 84 10c0 3.6-1.7 6.2-5.3 7.4 3.2 1.3 4.5 3.6 4.5 7.5 0 4.7.5 6.4 1.8 8.1h-8.2c-.9-1.2-1-3.9-1-7.4 0-3.7-1.9-5.1-6-5.1H57.6V33H50zM57.6 7v7.5h13.9c3.2 0 4.6-1.2 4.6-3.8S74.7 7 71.4 7zM99.4 9.8c9.7 0 14.2 4.7 14.2 12s-4.5 11.9-14.2 11.9-14.1-4.7-14.1-11.9 4.5-12 14.1-12zm0 5.3q-7 0-7 6.7t7 6.7 7-6.7-7-6.7zM115.6 1h7.3v32h-7.3zM126 17.4c.4-5.1 4.6-7.6 12-7.6 8.8 0 12.5 2.3 12.5 8v10c0 2 .3 3.8 1.2 5.2h-7.2l-.8-2.2c-2.4 2-5.8 2.9-9.9 2.9-5.7 0-9.1-2.4-9.1-7 0-5.2 3.9-6.9 9.9-7.3l5.5-.5c2.2-.2 3.4-.7 3.4-2.1 0-1.5-1.6-2.3-5.1-2.3-3.1 0-5 .6-5.4 2.9zM143.6 22q-1.5.7-5.5 1.1c-4.1.4-6.1 1-6.1 3.2 0 1.6 1.5 2.5 4.1 2.5 4.1 0 7.5-1.9 7.5-5.1zM153 10.4h7v2.7c2.2-2.3 4.7-3.3 8-3.3 6.4 0 9.7 3.4 9.7 9v14.2h-7.1V20.1c0-3.1-1.4-4.7-4.7-4.7-3.7 0-5.8 2.1-5.8 5.7V33H153z\" transform=\"translate(7 0) scale(.86 1)\"/>\n      <path fill-rule=\"evenodd\" d=\"M186 1v12q-2.8-3.2-8.6-3.2c-7.5 0-12.5 4.9-12.5 12 0 7 4.8 11.9 12.4 11.9q6 0 9.1-3.3V33h7.3V1zm-6.6 14.1q7 0 7 6.7t-7 6.7-7-6.7 7-6.7z\" transform=\"translate(-2.2 0)\"/>\n    </symbol>\n  </svg>\n\n  <main class=\"studio\">\n    <article class=\"instrument\" aria-label=\"Virtuele TB-303 Bass Line\">\n      <div class=\"rail left\"></div>\n      <div class=\"rail right\"></div>\n      <div class=\"face\">\n        <i class=\"screw tl\"></i><i class=\"screw tr\"></i>\n        <i class=\"screw bl\"></i><i class=\"screw br\"></i>\n        <header class=\"brand\">\n          <svg class=\"logo\" role=\"img\" aria-label=\"Roland\" viewBox=\"0 0 192 34\"><use href=\"#mark\" width=\"200\" height=\"34\"/></svg>\n          <div class=\"stripes\"></div>\n          <h1><span class=\"bass\">Bass Line</span> <span class=\"model\">TB-303</span></h1>\n        </header>\n        <section class=\"tone\" aria-label=\"Klankregeling\">\n          <div class=\"wave-section\">\n            <div class=\"label\">Waveform</div>\n            <button type=\"button\" class=\"wave\" id=\"wave\" aria-label=\"Golfvorm\" aria-pressed=\"false\">\n              <span class=\"waves\">\n                <svg class=\"icon\"><use href=\"#saw\"/></svg>\n                <svg class=\"icon\"><use href=\"#square\"/></svg>\n              </span>\n              <span class=\"slot\"><span class=\"slider\"></span></span>\n            </button>\n          </div>\n          <div id=\"dials\"></div>\n        </section>\n\n        <section class=\"console\" aria-label=\"Afspelen en patronen\">\n          <div class=\"unit start\">\n            <div class=\"label\"><i class=\"bulb\" id=\"runLamp\"></i>Run / Stop</div>\n            <button type=\"button\" class=\"cap orange\" id=\"run\" aria-pressed=\"false\" aria-label=\"Start\" title=\"Start of stop de sequencer (spatiebalk)\">\n              <svg viewBox=\"0 0 60 24\" class=\"transport\" aria-hidden=\"true\"><path class=\"play\" d=\"M5 2v20l17-10z\"/><path class=\"stop\" d=\"M38 4h16v16H38z\"/><path d=\"M29.5 2h1v20h-1z\" opacity=\".42\"/></svg>\n            </button>\n          </div>\n          <div class=\"unit tempo\">\n            <label for=\"tempoEdit\" class=\"label\">Tempo <span>(BPM)</span></label>\n            <div class=\"counter\">\n              <button type=\"button\" class=\"cap dark\" id=\"slower\" aria-label=\"Tempo verlagen\" title=\"1 BPM trager\"><svg class=\"icon\"><use href=\"#minus\"/></svg></button>\n              <div id=\"tempoDisplay\" class=\"display\">\n                <div class=\"digits\" id=\"tempoDigits\" aria-hidden=\"true\"></div>\n                <input type=\"text\" inputmode=\"numeric\" id=\"tempoEdit\" title=\"Klik om het tempo in te vullen (75–165 BPM)\" maxlength=\"3\" autocomplete=\"off\" spellcheck=\"false\">\n              </div>\n              <button type=\"button\" class=\"cap dark\" id=\"faster\" aria-label=\"Tempo verhogen\" title=\"1 BPM sneller\"><svg class=\"icon\"><use href=\"#plus\"/></svg></button>\n            </div>\n          </div>\n          <div class=\"unit pattern\">\n            <span class=\"label\">Pattern</span>\n            <div class=\"counter\">\n              <button type=\"button\" class=\"cap dark\" id=\"prevPattern\" aria-label=\"Vorig patroon\" title=\"Vorig patroon\"><svg class=\"icon\"><use href=\"#minus\"/></svg></button>\n              <button type=\"button\" id=\"patternDisplay\" class=\"display\" title=\"Patroon kiezen\">\n                <span class=\"digits\" id=\"patternDigits\" aria-hidden=\"true\"></span>\n              </button>\n              <button type=\"button\" class=\"cap dark\" id=\"nextPattern\" aria-label=\"Volgend patroon\" title=\"Volgend patroon\"><svg class=\"icon\"><use href=\"#plus\"/></svg></button>\n            </div>\n          </div>\n          <div class=\"scope\" title=\"Golfvorm van het audiosignaal\">\n            <canvas id=\"scope\" aria-label=\"Oscilloscoop\"></canvas>\n          </div>\n          <div class=\"unit dice\">\n            <span class=\"label\">Random</span>\n            <button type=\"button\" class=\"cap light\" id=\"randomize\" aria-label=\"Willekeurig patroon\" title=\"Genereer een nieuw patroon in deze bank\"><svg class=\"icon\"><use href=\"#random\"/></svg></button>\n          </div>\n          <div class=\"unit erase\">\n            <span class=\"label\">Clear</span>\n            <button type=\"button\" class=\"cap light\" id=\"clearPattern\" aria-label=\"Patroon wissen\" title=\"Wis dit patroon\"><svg class=\"icon\"><use href=\"#clear\"/></svg></button>\n          </div>\n        </section>\n\n        <section class=\"sequence\" aria-label=\"Sequencer\">\n          <div class=\"bar-title\">\n            <h2>Step Sequencer</h2><i></i>\n            <button type=\"button\" id=\"trackName\" aria-label=\"Da Funk van Daft Punk, patroon kiezen\" title=\"Patroon kiezen\" hidden>Da Funk<span> · Daft Punk</span></button>\n            <div class=\"legend\"><span><b class=\"acc-mark\"></b>Accent</span><span><b class=\"slide-mark\"></b>Slide</span></div>\n          </div>\n          <div id=\"steps\"></div>\n        </section>\n\n        <section class=\"program\" aria-label=\"Geselecteerde stap bewerken\">\n          <div class=\"pitch\">\n            <div class=\"bar-title\"><h2>Pitch</h2><i></i></div>\n            <div id=\"keys\" aria-label=\"Klavier\"></div>\n          </div>\n          <div class=\"octave\">\n            <div class=\"bar-title\"><h2>Octave</h2><i></i></div>\n            <div class=\"modifiers\">\n              <div class=\"mod\">\n                <span class=\"label\">Down</span>\n                <button type=\"button\" class=\"cap dark\" id=\"octDown\" aria-label=\"Octaaf omlaag\" title=\"Eén octaaf lager\"><svg class=\"icon\"><use href=\"#minus\"/></svg></button>\n              </div>\n              <div class=\"mod\">\n                <span class=\"label\">Up</span>\n                <button type=\"button\" class=\"cap dark\" id=\"octUp\" aria-label=\"Octaaf omhoog\" title=\"Eén octaaf hoger\"><svg class=\"icon\"><use href=\"#plus\"/></svg></button>\n              </div>\n            </div>\n          </div>\n          <div class=\"edit\">\n            <div class=\"bar-title\"><h2>Step Edit</h2><i></i></div>\n            <div class=\"modifiers\">\n              <div class=\"mod\">\n                <span class=\"label\">Rest</span><i class=\"bulb\"></i>\n                <button type=\"button\" class=\"cap light\" id=\"rest\" aria-label=\"Rust\" aria-pressed=\"false\" title=\"Wissel tussen noot en rust (R)\"></button>\n              </div>\n              <div class=\"mod\">\n                <span class=\"label\">Accent</span><i class=\"bulb\"></i>\n                <button type=\"button\" class=\"cap light\" id=\"accentStep\" aria-label=\"Accent\" aria-pressed=\"false\" title=\"Geef de noot meer nadruk (V)\"></button>\n              </div>\n              <div class=\"mod\">\n                <span class=\"label\">Slide</span><i class=\"bulb\"></i>\n                <button type=\"button\" class=\"cap light\" id=\"slideStep\" aria-label=\"Slide\" aria-pressed=\"false\" title=\"Glijd naar de volgende noot (B)\"></button>\n              </div>\n            </div>\n          </div>\n        </section>\n      </div>\n    </article>\n\n    <nav class=\"toolbelt\" aria-label=\"Gereedschap\">\n      <div class=\"tool-group\">\n <label>Gate <input type=\"range\" min=\"15\" max=\"200\" id=\"gate\" aria-label=\"Gate\"></label>\n <label>Drive <input type=\"range\" min=\"0\" max=\"100\" id=\"drive\" aria-label=\"Drive\"></label>\n</div>\n      <div class=\"tool-group\">\n        <button id=\"showHelp\"><svg class=\"icon\"><use href=\"#help\"/></svg><span>Handleiding</span></button>\n        <button id=\"daFunk\">Da Funk</button>\n      </div>\n    </nav>\n  </main>\n\n  <dialog id=\"dialog\" aria-labelledby=\"dialogTitle\">\n    <div class=\"dialogHead\"><h2 id=\"dialogTitle\"></h2><button class=\"dismiss\" id=\"dismiss\" title=\"Sluiten\" aria-label=\"Sluiten\"><svg class=\"icon\"><use href=\"#close\"/></svg></button></div>\n    <div id=\"details\"></div>\n  </dialog>\n  <template id=\"manual\">\n    <div class=\"guide\">\n      <p>Druk op <b>Run / Stop</b> of de <kbd>spatiebalk</kbd> om het patroon te horen. Verander de klank terwijl de bas loopt.</p>\n      <h3>Een baslijn maken</h3>\n      <p>Kies een stap in de sequencer en speel onderaan een noot. De oranje toets in de sequencer toont welke stap je bewerkt. De rode lampjes geven aan waar een noot staat. Klik nog eens op de gekozen stap om een rust in of uit te schakelen.</p>\n      <p>Met <b>Accent</b> maak je een noot luider en helderder. <b>Slide</b> verbindt ze met de volgende noot. Met <b>Octave</b> zet je de gekozen noot een octaaf hoger of lager.</p>\n      <h3>De klank aanpassen</h3>\n      <p>Sleep een draaiknop op of neer. Hou Shift ingedrukt voor kleine veranderingen. Dubbelklik om de beginwaarde te herstellen. Probeer een hoge <b>Resonance</b> en draai traag aan <b>Cutoff Freq</b>.</p>\n      <h3>Patronen en export</h3>\n      <p>Klik op het display onder <b>Pattern</b> om een patroon in de gekozen maat te laden. Met <b>Da Funk</b> krijg je de riff en de bijbehorende klank. Het tempo blijft gelijk tenzij je 111 BPM kiest. De klank geldt voor het hele spoor. <b>WAV</b> exporteert de huidige maat.</p>\n      <h3>Sneltoetsen</h3>\n      <div class=\"shortcuts\">\n        <span>Stap kiezen</span><span><kbd>←</kbd> <kbd>→</kbd></span>\n        <span>Witte toetsen</span><kbd>A S D F G H J K</kbd>\n        <span>Zwarte toetsen</span><kbd>W E T Y U</kbd>\n        <span>Octaaf lager of hoger</span><span><kbd>−</kbd> <kbd>+</kbd></span>\n        <span>Rust, accent, slide</span><span><kbd>R</kbd> <kbd>V</kbd> <kbd>B</kbd></span>\n      </div>\n      <p class=\"fine\">Onafhankelijke webversie geïnspireerd op de Roland TB-303. De klank wordt digitaal nagebootst.</p>\n      <button class=\"action secondary\" id=\"resetSound\">Herstel de klankinstellingen</button>\n    </div>\n  </template>\n"
const el=id=>root.getElementById(id)
const limit=(v,min,max)=>Math.min(max,Math.max(min,v))
let state,selected=0,currentStep=-1,upperC=false,lastKind=''
const pattern=()=>state.patterns[state.index],active=()=>pattern()[selected],isFunk=()=>state.index===DA_FUNK
function read(){
 const s=api.read(),a=s.bars[api.bar()].acid,index=a.bank??1
 const notes=a.pitch.map((p,i)=>({pitch:p==null?(a.rests?.[i]??a.root):a.root+p,on:p!=null,accent:!!a.accent[i],slide:!!a.slide[i]}))
 state={index,patterns:Array.from({length:9},(_,i)=>i===index?notes:original(i)),sound:{...defaults,...s.acid,resonance:s.acid.res,volume:s.level[3],bpm:s.bpm}}
}
read()
const drawScope=makeScope(el('scope'),{getState:()=>({sound:state.sound,pattern:pattern()})},()=>pattern()[currentStep]?.on?pattern()[currentStep]:active())
function change(mutate,key){
 mutate()
 api.change((s,b)=>{
  const t=state.sound,a=s.bars[b].acid
  s.level[3]=t.volume;s.bpm=t.bpm
  s.acid={model:'303',tuning:t.tuning,cutoff:t.cutoff,res:t.resonance,env:t.env,decay:t.decay,accent:t.accent,waveform:t.waveform,drive:t.drive||0,gate:t.gate??.65}
  a.bank=state.index;a.rests=pattern().map(n=>n.pitch)
  a.pitch=pattern().map(n=>n.on?n.pitch-a.root:null)
  a.accent=pattern().map(n=>+n.accent);a.slide=pattern().map(n=>+n.slide)
 },key)
 refresh()
}
function hear(){
 if(active().on&&!api.run()){
  const v=new BassVoice(44100,{sound:state.sound,pattern:pattern()})
  v.message({type:'note',note:{...active()},duration:.22})
  api.hear(v.render(new Float32Array(14000)))
 }
}
function select(index, play = true) {
  selected = (index + 16) % 16;
  upperC = false;
  lastKind = '';
  renderedNotes = null;
  paintNotes();
  drawScope();
  if (play) hear();
}
function stepAction(i) {
  if (i === selected) toggle('on');
  else select(i);
}
function toggle(k) {
  if (k !== 'on' && !active().on) return;
  change(() => {active()[k] = !active()[k];});
  if (k !== 'slide') hear();
}
function setNote(semitone) {
  const octave = limit(Math.floor(active().pitch / 12) - (upperC ? 1 : 0), 2, 5);
  change(() => {
    active().pitch = octave * 12 + semitone;
    active().on = true;
    upperC = semitone === 12;
  });
  hear();
}
function octaveShift(delta) {
  const next = active().pitch + 12 * delta;
  if (next < 24 || next > 72) return;
  change(() => {active().pitch = next; active().on = true; upperC = upperC && next > 24;});
  hear();
}
el('rest').onclick = () => toggle('on');
el('accentStep').onclick = () => toggle('accent');
el('slideStep').onclick = () => toggle('slide');
el('octDown').onclick = () => octaveShift(-1);
el('octUp').onclick = () => octaveShift(1);

const steps = [], keys = [];
for (let g=0; g<4; g++) {
  const group = document.createElement('div');
  group.className = 'group';
  el('steps').append(group);
  for (let s=0; s<4; s++) {
    const i = g*4+s;
    const key = document.createElement('button');
    key.className = 'step';
    key.innerHTML = '<span class="num">'+(i+1)+'</span><i class="bulb"></i><span class="cap"><span></span><i class="acc-mark"></i><i class="slide-mark"></i></span>';
    key.onclick = () => stepAction(i);
    key.oncontextmenu = event => {
      event.preventDefault();
      select(i, false); toggle('on');
    };
    group.append(key);
    steps.push(key);
  }
}
const keyMap = 'awsedftgyhujk';
for (let i=0; i<13; i++) {
  const key = document.createElement('button');
  const label = names[i%12];
  const black = label.endsWith('#');
  key.className = 'key cap ' + (black ? 'dark' : 'light');
  key.style.setProperty('--col', [1,2,3,4,5,7,8,9,10,11,12,13,15][i]);
  key.textContent = label;
  key.title = label + ' (' + keyMap[i].toUpperCase()+')';
  key.setAttribute('aria-label',i===12 ? 'Hoge C' : label);
  key.onclick = () => setNote(i);
  el('keys').append(key); keys.push(key);
}
function paintNotes() {
  for (const [i, node] of steps.entries()) {
    const note = pattern()[i], pos = i===selected;
    const text = note.on ? noteName(note.pitch) : '–';
    node.classList.toggle('muted', !note.on);
    node.classList.toggle('selected', pos);
    node.setAttribute('aria-pressed', pos);
    node.setAttribute('aria-label', 'Stap ' + (i+1) + ', ' + (note.on ? text + (note.accent?', accent':'') + (note.slide?', slide':'') : 'rust'));
    node.title = pos ? (note.on ? 'Maak van deze stap een rust' : 'Zet deze noot aan') : 'Bewerk stap '+(i+1);
    node.querySelector('.bulb').classList.toggle('on',note.on);
    node.querySelector('.cap span').textContent = text;
    node.querySelector('.acc-mark').style.visibility = note.on && note.accent ? 'visible':'hidden';
    node.querySelector('.slide-mark').style.visibility = note.on && note.slide ? 'visible':'hidden';
  }
  const note = active();
  const pitch = note.pitch === 72 || upperC ? 12 : note.pitch % 12;
  keys.forEach((key, semitone) => key.setAttribute('aria-pressed', note.on && pitch===semitone));
  for (const [id, on] of [['rest', !note.on], ['accentStep',note.on && note.accent], ['slideStep',note.on && note.slide]]) {
    el(id).previousElementSibling.classList.toggle('on',on);
    el(id).setAttribute('aria-pressed',on);
    el(id).disabled = id!=='rest' && !note.on;
  }
  el('octUp').disabled = note.pitch > 60;
  el('octDown').disabled = note.pitch < 36;
}
function setPlayhead(i) {
  if (i === currentStep) return;
  steps[currentStep]?.classList.remove('current');
  currentStep = i;
  steps[currentStep]?.classList.add('current');
}

function transportState(running) {
  el('run').setAttribute('aria-pressed', running);
  el('run').setAttribute('aria-label', running ? 'Stop' : 'Start');
  el('runLamp').classList.toggle('on', running);
}

el('run').onclick=api.solo
// LEDs for tempo and pattern number. Each position is an actual seven-segment digit.
const litSegments = ['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'];
const segments = [
  '3,1 19,1 17,3.8 5,3.8',
  '20,2 20,17.4 18.5,19 17,17.2 17,5.2',
  '20,38 20,22.6 18.5,21 17,22.8 17,34.8',
  '3,39 19,39 17,36.2 5,36.2',
  '2,38 2,22.6 3.5,21 5,22.8 5,34.8',
  '2,2 2,17.4 3.5,19 5,17.2 5,5.2',
  '4.4,20 6,18.5 16,18.5 17.6,20 16,21.5 6,21.5'
];
function showDigits(node, value) {
  if (node.dataset.value === value) return;
  node.dataset.value = value;
  node.innerHTML = [...value].map(c => {
    const set = ({A:'abcefg', B:'cdefg', D:'bcdeg', F:'aefg'})[c] ?? litSegments[c] ?? '';
    const svg = segments.map((s,n) => '<polygon points="'+s+'" class="'+(set.includes('abcdefg'[n]) ? 'lit':'')+'"/>').join('');
    return '<svg viewBox="0 0 22 40" xmlns="http://www.w3.org/2000/svg">'+svg+'</svg>';
  }).join('');
}
function bpm(value) {
  const num = limit(Math.round(value),75,165);
  if (!Number.isFinite(num)) return;
  change(() => { state.sound.bpm = num; },'tempo');
  el('tempoEdit').value = state.sound.bpm;
}
const bpmInput = el('tempoEdit');
bpmInput.onfocus = () => bpmInput.select();
bpmInput.onblur = () => {
  if (/^\d+$/.test(bpmInput.value.trim())) bpm(Number(bpmInput.value));
  bpmInput.value = state.sound.bpm;
};
bpmInput.onkeydown = event => {
  if (event.key === 'Enter' || event.key === 'Escape') {
    if (event.key === 'Escape') bpmInput.value = state.sound.bpm;
    bpmInput.blur();
  } else if (['ArrowDown','ArrowUp'].includes(event.key)) {
    event.preventDefault();
    bpm(state.sound.bpm + (event.key==='ArrowDown' ? -1 : 1));
  }
};
function hold(button, action) {
  let timer, interval, repeated = false;
  function cancel() {clearTimeout(timer);clearInterval(interval);}
  button.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    repeated = false;
    button.setPointerCapture(e.pointerId);
    timer = setTimeout(() => {
      repeated = true; action(); interval = setInterval(action,80);
    },350);
  });
  button.onlostpointercapture = cancel;
  button.onpointerup = cancel;
  button.onpointercancel = cancel;
  button.onclick = event => {
    if (!repeated || !event.detail) action();
    repeated = false;
  };

}
hold(el('slower'), () => bpm(state.sound.bpm - 1));
hold(el('faster'), () => bpm(state.sound.bpm + 1));
el('tempoDisplay').addEventListener('wheel', e => {
  e.preventDefault(); bpm(state.sound.bpm-Math.sign(e.deltaY));
}, {passive:false});


function bank(i,tempo=false){
 const index=(i+9)%9
 change(()=>{
  state.index=index;state.patterns[index]=original(index);selected=0;upperC=false
  state.sound={...defaultSound(index),volume:state.sound.volume,drive:index===0?.74:0,bpm:tempo?111:state.sound.bpm,gate:.65}
 })
}
el('daFunk').onclick=()=>bank(0)
el('prevPattern').onclick=()=>bank(state.index-1)
el('nextPattern').onclick=()=>bank(state.index+1)
el('drive').oninput=e=>change(()=>state.sound.drive=+e.target.value/100,'acidDrive')
el('gate').oninput=e=>change(()=>state.sound.gate=+e.target.value/100,'acidGate')
function replacePattern(notes) {
  change(() => {
    state.patterns[state.index] = notes;
    selected = 0; upperC = false;
  });
}
el('randomize').onclick = () => replacePattern(generate());
el('wave').onclick = () => change(() => {
  state.sound.waveform = state.sound.waveform === 'saw' ? 'square':'saw';
});

// Rotary encoders respond to drags, mouse wheels and keyboard input.
const parameters = [
  ['tuning','Tuning','Stemming'],['cutoff','Cutoff Freq','Afsnijfrequentie'],
  ['resonance','Resonance','Resonantie'],['env','Env Mod','Filtermodulatie'],
  ['decay','Decay','Uitsterftijd'],['accent','Accent','Sterkte van de accenten'],
  ['volume','Volume','Hoofdvolume']
];
function dialScale() {
  let d = '';
  for (let i=0; i<=40; i++) {
    const rotation = i * 6.75 - 135;
    const r = i%4 === 0;
    d += '<path transform="rotate('+rotation+' 50 50)" stroke-width="'+(r?1.84:1.04)+'" d="M50 0v'+(r ? 8:4.15)+'"/>';
  }
  return '<svg class="scale" viewBox="0 0 100 100">'+d+'</svg>';
}
function setDial(id, value, kind=id) {
  const v = limit(Math.round(value),0,100);
  if (v !== state.sound[id]) change(() => {state.sound[id] = v;},kind);
}
function dialText(id,v) {
  if (id === 'tuning') return (v>50?'+':'')+(v-50)*2+' ct';
  return v+'%';
}
const dials = {};
for (const [id,label,desc] of parameters) {
  const node = document.createElement('div');
  dials[id] = node;
  node.className = 'dial'; node.tabIndex = 0;
  node.setAttribute('role','slider');
  node.setAttribute('aria-valuemin','0');
  node.setAttribute('aria-valuemax','100');
  node.setAttribute('aria-label',label);
  node.setAttribute('aria-orientation','vertical');
  node.setAttribute('aria-description',desc+'. Sleep op of neer. Dubbelklik om te herstellen.');
  node.innerHTML = '<div class="label">'+label+'</div><div class="dial-body">'+dialScale()+
    '<div class="knob"><div class="knob-core"></div><div class="pointer"></div></div>'+
    '<span class="foot min">'+(id==='tuning'?'−':'0')+'</span><span class="foot max">'+(id==='tuning'?'+':'10')+
    '</span></div><div class="dialValue"></div>';
  el('dials').append(node);
  let drag, dismissTimer;
  function show() {
    clearTimeout(dismissTimer);
    node.classList.add('moving');
  }
  function hide() { dismissTimer=setTimeout(() => node.classList.remove('moving'),460); }
  node.onpointerdown = e => {
    if (drag || e.button !== 0) return;
    e.preventDefault();
    if (root.activeElement===bpmInput) bpmInput.blur();
    node.setPointerCapture(e.pointerId);
    drag = {x:e.clientX, y:e.clientY, value:state.sound[id],pointer:e.pointerId};
    show(); lastKind = '';
  };
  node.onpointermove = e => {
    if (!drag || e.pointerId!==drag.pointer) return;
    const delta = drag.y - e.clientY + (e.clientX - drag.x) * .66;
    drag.value = limit(drag.value + delta * (e.shiftKey ? .12 : .61),0,100);
    drag.x = e.clientX; drag.y = e.clientY;
    setDial(id,drag.value,'drag:'+id);
  };
  node.onlostpointercapture = () => {drag=null;hide();};
  node.ondblclick = () => {setDial(id,defaultSound(state.index)[id]);show();hide();};
  node.addEventListener('wheel', e => {
    e.preventDefault();
    setDial(id,state.sound[id] - Math.sign(e.deltaY) * (e.shiftKey ? 1:3));
    show();hide();
  },{passive:false});
  node.onkeydown = e => {
    const step = e.shiftKey ? 1 : 2;
    const delta = {ArrowUp:step,ArrowDown:-step,ArrowRight:step,ArrowLeft:-step,PageUp:10,PageDown:-10,Home:-100,End:100}[e.key];
    if (delta !== undefined) {
      e.preventDefault(); e.stopPropagation();
      setDial(id,state.sound[id]+delta);
    }
  };
}
let renderedNotes;
function refresh() {

  drawScope();
  const notesKey = JSON.stringify([pattern(),selected,upperC]);
  if (renderedNotes !== notesKey) {
    paintNotes();
    renderedNotes = notesKey;
  }
  for (const [id,node] of Object.entries(dials)) {
    const v = state.sound[id];
    if (node.getAttribute('aria-valuenow') === String(v)) continue;
    const num = dialText(id,v);
    node.style.setProperty('--angle', (v*2.7-135)+'deg');
    node.setAttribute('aria-valuenow',v);
    node.setAttribute('aria-valuetext',num);
    node.querySelector('.dialValue').textContent = num;
  }
  const square = state.sound.waveform === 'square';
  el('wave').setAttribute('aria-pressed', square);
  el('wave').title = square ? 'Blokgolf · klik voor zaagtand' : 'Zaagtand · klik voor blokgolf';
  el('wave').setAttribute('aria-label',el('wave').title);
  showDigits(el('tempoDigits'), String(state.sound.bpm).padStart(3,' '));
  if (root.activeElement !== bpmInput) bpmInput.value = state.sound.bpm;
  showDigits(el('patternDigits'),bankName(state.index));
  const currentName = isFunk() ? 'Da Funk · Daft Punk' : bankName(state.index);
  el('patternDisplay').setAttribute('aria-label','Patroon kiezen, nu '+currentName);
  el('patternDisplay').title = currentName+' · Klik om van patroon te wisselen';
  el('trackName').hidden = !isFunk();

 el('drive').value=Math.round((state.sound.drive||0)*100)
 el('gate').value=Math.round((state.sound.gate??.65)*100)
}
const dialog = el('dialog'), details = el('details');
function openDialog(title) {
  details.replaceChildren();
  el('dialogTitle').textContent = title;
  dialog.showModal();
  dialog.scrollTop = 0;
}
function action(text, callback, secondary=false) {
  const button = document.createElement('button');
  button.className = 'action' + (secondary ? ' secondary' : '');
  button.textContent = text;
  button.onclick = () => {dialog.close(); callback?.();};
  return button;
}
function confirm(title, text, cta, handler) {
  openDialog(title);
  const p = document.createElement('p'); p.textContent = text;
  const actions = document.createElement('div'); actions.className='actions';
  actions.append(action('Annuleren',null,true), action(cta,handler));
  details.append(p, actions);
}
el('dismiss').onclick = () => dialog.close();
dialog.addEventListener('click', event => {
  if (event.target!==dialog) return;
  const r = dialog.getBoundingClientRect();
  if (event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom) dialog.close();
});
el('patternDisplay').onclick = () => {
  openDialog('Patroon kiezen');
  const box = document.createElement('div');
  box.className='banks';
  state.patterns.forEach((p,i) => {
    const key = action(i === DA_FUNK ? 'Da Funk · Daft Punk' : bankName(i), () => bank(i), i!==state.index);
    if (i === DA_FUNK) key.classList.add('funkBank');
    key.setAttribute('aria-pressed', i===state.index);
    box.append(key);
  });
  const info = document.createElement('p');
  info.className='info';

 info.textContent='Een patroon vervangt de gekozen maat. De klank geldt voor alle maten. Behoud je projecttempo of laad de riff en zet de hele track op 111 BPM.'
 details.append(box,info,action('Da Funk + 111 BPM',()=>bank(0,true),true))
}
el('trackName').onclick = () => el('patternDisplay').click();
el('clearPattern').onclick = () => confirm('Patroon '+(isFunk() ? 'Da Funk' : bankName(state.index))+' wissen?',
  'Alle zestien stappen worden rusten. De andere patronen en je klank blijven behouden.',
  'Wissen',() => replacePattern(Array.from({length:16},blank)));
el('showHelp').onclick = () => {
  openDialog('Handleiding');
  details.append(el('manual').content.cloneNode(true));
  el('resetSound').onclick = () => {
    change(() => { state.sound = { ...defaultSound(state.index), bpm:state.sound.bpm, volume:state.sound.volume }; });
    dialog.close();
  };
};

function keysDown(e){
 const k=e.key.toLowerCase()
  const action = {
    arrowleft: () => select(selected-1),
    arrowright: () => select(selected+1),
    r: () => toggle('on'), v: () => toggle('accent'), b: () => toggle('slide'),
    '-':() => octaveShift(-1), '+':() => octaveShift(1), '=':() => octaveShift(1)
  }[k];
  if (typeof action === 'function') {
    e.preventDefault();
    if (!e.repeat || k==='arrowleft' || k==='arrowright') action();
  } else if (k.length===1 && keyMap.includes(k)) {
    e.preventDefault();
    const i = keyMap.indexOf(k);
    if (!e.repeat) {keys[i].classList.add('held'); setNote(i);}
  }
}
refresh()
return {sync(){read();refresh()},tick(i){if(i!==currentStep){setPlayhead(i);drawScope()} transportState(api.playing())},keys:keysDown,up(e){keys[keyMap.indexOf(e.key.toLowerCase())]?.classList.remove('held')}}
}
