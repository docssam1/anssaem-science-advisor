'use strict';
const find = id => document.getElementById(id);
const video = document.querySelector('video');
const cards = [
  '초등 3~6학년, 한 학년마다 실전 모의고사 2회와 유사문제 240문항',
  '회당 객관식 20문항과 서술형 4문항, 문항별 풀이 강의',
  '3D 개념 실험실. 자석에 붙으면 다 자석일까? 같은 극끼리 밀어 내는지 확인합니다.',
  '왜 0.5점 감점일까? 같은 극을 마주 본다고 썼지만 서로 밀어 내는 힘을 설명하지 않았습니다.',
  '모의고사 진단지로 영역별 정답과 사고 과정별 정답 확인',
  '오답 맞춤 연습. 틀린 문제 하나에 새로운 문제 다섯 개',
  '한 회 전체를 고르면 유사문제 120문항. 객관식 100문항과 서술형 20문항',
  '한 학년에 모의고사 48문항과 유사문제 240문항. 풀이 강의, 3D 개념, 서술형 첨삭과 오답 진단'
];
let current = 1;
if (location.protocol !== 'file:') {
  document.querySelectorAll('.home').forEach(a => a.href = '../');
}
function display() {
  const match = /^#card-([1-8])$/.exec(location.hash);
  const reading = !!match || location.hash === '#cards';
  const poster = location.hash === '#poster';
  if (match) current = Number(match[1]);
  if (reading || poster) video.pause();
  for (const [link, panel, active] of [
    ['filmLink','film',!reading && !poster],
    ['cardsLink','cardsPanel',reading],
    ['posterLink','posterPanel',poster]
  ]) {
    if (active) find(link).setAttribute('aria-current','page');
    else find(link).removeAttribute('aria-current');
    find(panel).hidden = !active;
  }
  if (reading) {
    const name = 'card-0' + current + '.png';
    find('card').alt = cards[current - 1];
    find('card').src = name;
    find('zoom').href = name;
    find('count').textContent = current + ' / ' + cards.length;
    find('prev').disabled = current === 1;
    find('next').disabled = current === cards.length;
  }
  if (poster && !find('posterPanel').querySelector('img').hasAttribute('src')) {
    find('posterPanel').querySelector('img').src = 'poster.png';
  }
  find('pdf').hidden = !poster;
  const [src, label, type] = reading ? ['cards.zip','카드뉴스 8장 받기','ZIP'] :
    poster ? ['poster.png','포스터 저장','PNG'] : ['video.mp4','영상 저장','MP4'];
  find('file').href = src;
  find('file').download = '안쌤-과학-창의사고력-' + src;
  find('file').firstChild.textContent = label + ' ';
  find('file').querySelector('small').textContent = type;
}
function turn(by) {
  if (find('cardsPanel').hidden || current + by < 1 || current + by > cards.length) return;
  const focused = document.activeElement;
  const next = '#card-' + (current + by);
  try {
    history.replaceState(null, '', next);
    display();
  } catch {
    location.hash = next;
  }
  if (focused.disabled) find(by > 0 ? 'prev' : 'next').focus({preventScroll:true});
}
find('prev').onclick = () => turn(-1);
find('next').onclick = () => turn(1);
document.addEventListener('keydown', e => {
  if (e.altKey || e.ctrlKey || e.metaKey || find('cardsPanel').hidden) return;
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    e.preventDefault();
    turn(e.key === 'ArrowRight' ? 1 : -1);
  }
});
let touch;
const deck = find('zoom');
deck.addEventListener('touchstart', e => {
  touch = e.touches.length === 1 ? e.touches[0] : null;
}, {passive:true});
deck.addEventListener('touchend', e => {
  if (!touch) return;
  const dx = e.changedTouches[0].clientX - touch.clientX;
  const dy = e.changedTouches[0].clientY - touch.clientY;
  touch = null;
  if (Math.abs(dx) > 38 && Math.abs(dx) > Math.abs(dy) * 1.5) {
    if (e.cancelable) e.preventDefault();
    turn(dx < 0 ? 1 : -1);
  }
}, {passive:false});
function showCover() {
  video.controls = false;
  find('start').hidden = false;
}
showCover();
find('start').onclick = async () => {
  find('start').hidden = true;
  video.controls = true;
  try {
    await video.play();
    if (find('film').hidden) video.pause();
    else video.focus({preventScroll:true});
  } catch {
    if (!video.error && video.currentTime === 0) showCover();
  }
};
video.addEventListener('ended', () => {
  video.currentTime = 0;
  showCover();
});
window.addEventListener('pagehide', () => video.pause());
window.addEventListener('hashchange', display);
display();
