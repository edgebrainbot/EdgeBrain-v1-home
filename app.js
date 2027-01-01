'use strict';
// Replace this with './' after replacing media paths with your local assets.
const MEDIA_BASE = 'https://luckykantnayak.github.io/mimic-agent/';
const media = window.MEDIA;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const heroVideo = document.querySelector('.hero-background');
heroVideo.muted = false;
// If audible autoplay is blocked, keep the background moving silently.
async function playVisibleVideo(video) {
  try {
    await video.play();
  } catch (error) {
    if (video === heroVideo && !video.muted && error.name === 'NotAllowedError') {
      video.muted = true;
      video.play().catch(() => {});
    }
  }
}
// A normal page interaction can unlock sound without adding a control.
function enableHeroAudio(event) {
  if (!event.isTrusted) return;
  const bounds = heroVideo.getBoundingClientRect();
  if (bounds.bottom <= 0 || bounds.top >= innerHeight) return;
  heroVideo.muted = false;
  loadVideo(heroVideo);
  heroVideo.play().then(() => {
    document.removeEventListener('click', enableHeroAudio);
    document.removeEventListener('keydown', enableHeroAudio);
  }).catch(() => { heroVideo.muted = true; });
}
document.addEventListener('click', enableHeroAudio);
document.addEventListener('keydown', enableHeroAudio);
// Start loading the background before building the other video galleries.
if (!reducedMotion) {
  heroVideo.src = heroVideo.dataset.src;
  heroVideo.load();
}
function url(path) { return new URL(path, new URL(MEDIA_BASE, location.href)).href; }
function makeVideo(item) {
  const figure = document.createElement('figure');
  const video = document.createElement('video');
  video.setAttribute('width', '640');
  video.setAttribute('height', '480');
  video.dataset.src = item.local ? new URL(item.src, document.baseURI).href : url(item.src);
  video.classList.add('video-loading');
  video.addEventListener('loadeddata', () => video.classList.remove('video-loading'), {once: true});
  video.addEventListener('error', () => video.classList.remove('video-loading'), {once: true});
  if (item.poster) video.poster = url(item.poster);
  video.muted = true; video.loop = item.loop === true; video.playsInline = true;
  video.controls = true; video.preload = 'metadata';
  video.addEventListener('error', () => {
    caption.textContent = item.title + '  -  Video unavailable. Check the URL or replace with a local file.';
    caption.classList.add('media-error');
  });
  const videoStats = {
    'Ours': ['0/20', '1/20', '19/20'],
    'Model Predictive Shielding': ['12/20', '5/20', '3/20'],
    'Real-DRL': ['6/20', '2/20', '12/20'],
    'Neural Simplex': ['9/20', '1/20', '10/20'],
    'Dynamic Residual': ['9/20', '0/20', '11/20'],
    'Fixed Residual': ['6/20', '2/20', '12/20']
  };
  if (item.stats) videoStats[item.title] = item.stats;
  if (videoStats[item.title]) {
    const stats = document.createElement('div');
    stats.className = 'video-stats';
    [
      ['marker-safety', '×', videoStats[item.title][0], 'Safety Violation'],
      ['marker-dead-zone', '—', videoStats[item.title][1], 'Dead-Zone Encounter'],
      ['marker-completion', '✓', videoStats[item.title][2], 'Task Completion']
    ].forEach(([className, symbol, count, label]) => {
      const stat = document.createElement('span');
      stat.setAttribute('aria-label', `${label}: ${count}`);
      const marker = document.createElement('span');
      marker.className = className; marker.textContent = symbol;
      marker.setAttribute('aria-hidden', 'true');
      stat.append(marker, `: ${count}`);
      stats.append(stat);
    });
    figure.append(stats);
  }
  figure.append(video);
  video.setAttribute('aria-label', item.title);
  const caption = document.createElement('figcaption');
  caption.textContent = item.captionText || item.title;
  if (item.captionBelow || (item.showCaption !== false && !['Ours', 'Model Predictive Shielding', 'Real-DRL', 'Neural Simplex', 'Dynamic Residual', 'Fixed Residual', 'Side view of skating on two legs', 'Back view of skating on two legs'].includes(item.title))) figure.append(caption);
  return figure;
}

const baselines = media.filter(x => x.group === 'comparison' || x.src.startsWith('Survey_videos/'));
const skillNames = ['Ours', 'Model Predictive Shielding', 'Real-DRL', 'Neural Simplex', 'Dynamic Residual', 'Fixed Residual'];
document.querySelectorAll('#comparison, #comparison-repeat').forEach(comparison => {
const skeletonRows = [...comparison.querySelectorAll('.comparison-skeleton')];
let skeletonIndex = 0;
for (let row = 0; row < skillNames.length; row++) {
  if (comparison.id === 'comparison-repeat' && skillNames[row] === 'Fixed Residual') continue;
  const tr = skeletonRows[skeletonIndex++] || document.createElement('tr');
  tr.replaceChildren();
  tr.className = '';
  const ablationNames = ['Blending+Cognitive+Switching', 'Cognitive+Switching', 'Blending+Switching', 'Blending+Cognitive', 'Blending+Random'];
  const captionText = comparison.id === 'comparison-repeat'
    ? (ablationNames[row] || skillNames[row]) : skillNames[row];
  baselines.slice(row * 3, row * 3 + 1).forEach(item => {
    const videoItem = comparison.id === 'comparison-repeat' && row === 0
      ? {...item, local: false, src: 'https://www.dropbox.com/scl/fi/cnbnpsnrc01ldti2n4pje/ed_Bledning-cognitive-switching.mp4?rlkey=tfj9j6zaf299zk37rdu0w2p01&raw=1'}
      : comparison.id === 'comparison-repeat' && row === 1
        ? {...item, stats: ['12/20', '0/20', '8/20'], local: false, src: 'https://www.dropbox.com/scl/fi/zoog7pgeblnlbkm7lry87/ed_cognitive-switching.mp4?rlkey=0fn421cjlqsi6bnynhs09cjel&raw=1'}
        : comparison.id === 'comparison-repeat' && row === 2
          ? {...item, stats: ['3/20', '1/20', '16/20'], local: false, src: 'https://www.dropbox.com/scl/fi/04bfnr484rnqsdjbi3mrv/ed_blending-switching.mp4?rlkey=kiwurlnybzjxx3roti6uo014u&raw=1'}
          : comparison.id === 'comparison-repeat' && row === 3
            ? {...item, stats: ['4/20', '2/20', '14/20'], local: false, src: 'https://www.dropbox.com/scl/fi/9mtn03bg5ybrfsbhllain/ed_blending-cognitive.mp4?rlkey=0yvkshy5reljubgjrh670bkkd&raw=1'}
            : comparison.id === 'comparison-repeat' && row === 4
              ? {...item, stats: ['15/20', '2/20', '3/20'], local: false, src: 'https://www.dropbox.com/scl/fi/lg2li48a0del238s18b9i/ed_blending-random.mp4?rlkey=10zmd4g6phi64k9hheomr9i6z&raw=1'}
              : item;
    const td = document.createElement('td');
    td.append(makeVideo({...videoItem, captionText, captionBelow: true}));
    tr.append(td);
  });
  if (!tr.isConnected) comparison.append(tr);
}
});
const groups = {skills:'LLM_Skills/',humanoid:'g1_skills/',hardware:'hw/'};
document.querySelectorAll('.carousel').forEach(container => {
  const track = document.createElement('div'); track.className = 'track';
  track.tabIndex = 0; track.setAttribute('aria-label', container.dataset.group + ' video gallery');
  media.filter(x => x.group === container.dataset.group || x.src.startsWith(groups[container.dataset.group])).forEach(item => track.append(makeVideo({...item, loop: container.dataset.group === 'skills'})));
  const controls = document.createElement('div'); controls.className = 'carousel-controls';
  [-1,1].forEach(direction => {
    const button = document.createElement('button'); button.type = 'button';
    button.textContent = direction < 0 ? '<' : '>'; 
    button.setAttribute('aria-label', direction < 0 ? 'Previous video' : 'Next video');
    button.addEventListener('click', () => track.scrollBy({left:direction * (track.firstElementChild.getBoundingClientRect().width + 20),behavior:reducedMotion?'instant':'smooth'}));
    controls.append(button);
  }); container.append(track,controls);
});
// Loading and playback are separate: load near the viewport, play when visible.
function loadVideo(video) {
  if (!video.src) {
    video.preload = 'metadata';
    video.src = video.dataset.src;
  }
}
const videos = [...document.querySelectorAll('video[data-src]')];
document.querySelectorAll('video').forEach(video => {
  if (!video.classList.contains('video-loading') && video.dataset.src) video.classList.add('video-loading');
  video.addEventListener('loadeddata', () => video.classList.remove('video-loading'), {once: true});
  video.addEventListener('error', () => video.classList.remove('video-loading'), {once: true});
  video.addEventListener('contextmenu', event => event.preventDefault());
});
if ('IntersectionObserver' in window) {
  const loader = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { loadVideo(e.target); loader.unobserve(e.target); }
  }), {rootMargin:'250px'});
  const playback = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting && !reducedMotion && !e.target.ended) { loadVideo(e.target); playVisibleVideo(e.target); }
    else e.target.pause();
  }), {threshold:.2});
  videos.forEach(v => {loader.observe(v); playback.observe(v);});
} else videos.forEach(loadVideo);
const toc = document.querySelector('.toc');
const sections = [...document.querySelectorAll('main section')];
const tocLinks = [...document.querySelectorAll('.toc a[href^="#"]')];
function updateNavigation() {
  toc.classList.toggle('visible', scrollY > document.querySelector('.hero').offsetHeight - 80);
  const targets = tocLinks
    .map(link => ({ link, target: document.querySelector(link.hash) }))
    .filter(item => item.target)
    .filter(item => item.target.getBoundingClientRect().top < innerHeight * .4);
  const current = targets.pop();
  tocLinks.forEach(link => {
    const active = current && link === current.link;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
addEventListener('scroll',updateNavigation,{passive:true}); addEventListener('resize',updateNavigation);updateNavigation();
const humanoidVideos = document.querySelectorAll('#humanoid-robot video[data-src]');
humanoidVideos.forEach(video => {
  video.preload = 'metadata';
  if (!video.src) {
    video.src = video.dataset.src;
  }
});
const fixedVideoRatios = [
  ['#baseline-repeat video', 1080, 1350],
  ['#runtime-learning-clutter + .teaser video', 1080, 1920],
  ['#performance-gain + .gain-videos video', 1080, 1350],
  ['#runtime-learning-process + .gain-videos video', 1080, 1620],
  ['#humanoid .teaser video', 1920, 1080],
  ['#baseline video', 640, 480],
  ['#switching-vs-blending video', 640, 480],
  ['#original-baseline video', 640, 360],
  ['#across-environments video', 640, 360]
];
fixedVideoRatios.forEach(([selector, width, height]) => {
  document.querySelectorAll(selector).forEach(video => {
    video.setAttribute('width', String(width));
    video.setAttribute('height', String(height));
  });
});
const fixedImageSizes = {
  'media/590725351-d7fc5080-ddd6-4ab1-8325-51bb40f616c3.png': [1626, 1444],
  'media/open-world/env1.jpg': [1702, 1276],
  'media/open-world/env2.jpg': [1279, 1706],
  'media/open-world/env3.jpg': [1440, 1080],
  'media/open-world/env4jpg.jpg': [1000, 600],
  'media/open-world/env5.jpg': [1920, 1440],
  'media/open-world/env6.jpg': [1440, 1085],
  'media/open-world/env7.jpg': [1350, 900],
  'media/nonlearning-navigation-pipeline.png': [1893, 742],
  'media/learning-navigation-pipeline.png': [1708, 796],
  'media/low-end-device.png': [1498, 2000],
  'media/high-end-device.png': [2000, 1125],
  'media/baseline-comparisons/actor-com.png': [1049, 899],
  'media/baseline-comparisons/critic-com.png': [1049, 899],
  'media/baseline-comparisons/reward-com.png': [1049, 899],
  'media/ablation-comparisons/alaactor.png': [1155, 899],
  'media/ablation-comparisons/alacritic.png': [1155, 899],
  'media/ablation-comparisons/alareward.png': [1155, 899],
  'media/re-ercom-actor.png': [2310, 1800],
  'media/re-ercom-critic.png': [2310, 1800],
  'media/re-ercom-reward-tensorboard.png': [2310, 1800]
};
document.querySelectorAll('img').forEach(image => {
  image.loading = 'eager';
  image.decoding = 'sync';
  const source = image.getAttribute('src')?.split('?')[0];
  const size = fixedImageSizes[source];
  if (size) {
    image.setAttribute('width', String(size[0]));
    image.setAttribute('height', String(size[1]));
  }
});
