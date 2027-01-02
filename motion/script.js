const films={
 'one-minute':{title:'One Minute',detail:'60 seconds | 3D motion graphics explainer | independent concept'},
 countdown:{title:'The Countdown',detail:'60 seconds · AIDO product explainer · independent concept',drive:'https://drive.google.com/file/d/1FGAQm9nKP0wUc12a-WlahQa7qaXZUByV/view'},
 'travel-simplified':{title:'Travel, Simplified.',detail:'16.5 seconds · Product motion · independent concept',drive:'https://drive.google.com/file/d/1jspnGtPlx9v_85_EQjydJP1gBrMM3tQi/view'},
 'clock-out':{title:'Clock Out. Take Off.',detail:'15 seconds · Short-form advertising · independent concept',drive:'https://drive.google.com/file/d/1_zo2uXsUQC_TzBbDlpJsELQFkb-GTHA2/view'},
 'one-sentence':{title:'One Sentence',detail:'17.5 seconds · Cinematic advertising · independent concept'},
 interview:{title:'Open Knowledge',detail:'7 seconds · Practice interview edit · CC BY-SA 3.0'}
};
const dialog=document.getElementById('film-dialog'), player=document.getElementById('player'),close=document.getElementById('close'),link=document.getElementById('open-original');
let lastTrigger;
for(const button of document.querySelectorAll('.play')) button.addEventListener('click',()=>{
 const key=button.dataset.film, film=films[key]; if(!film)return;lastTrigger=button;
 document.getElementById('film-title').textContent=film.title;document.getElementById('film-detail').textContent=film.detail;
 link.hidden=!film.drive;if(film.drive)link.href=film.drive;else link.removeAttribute('href');
 player.poster='media/'+key+'.jpg';player.src='media/'+key+'.mp4';dialog.showModal();close.focus();player.play().catch(()=>{});
});
function dismiss(){dialog.close()}
close.addEventListener('click',dismiss);
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect(); if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss()}});
dialog.addEventListener('close',()=>{player.pause();player.removeAttribute('src');player.removeAttribute('poster');player.load();lastTrigger?.focus()});
