(() => {
  const showVideo = false;
  document.documentElement.classList.toggle('video-content-enabled', showVideo);
  if (/\/(?:studio|tva)\/project-chronex(?:\.html)?\/?$/i.test(location.pathname)) {
    location.replace('/' + location.pathname.split('/')[1] + '/work');
  }
  if (!showVideo && /\/(?:studio|tva)\/project-echoes(?:\.html)?\/?$/i.test(location.pathname)) {
    location.replace('/' + location.pathname.split('/')[1] + '/work');
  }
})();
