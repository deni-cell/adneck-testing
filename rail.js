/* The menu that comes along, and the dot on the left line. Both only read the scroll. */
{
  const bar = document.querySelector('.bar'), ride = document.querySelector('.ride'), links = [...bar.querySelectorAll('nav a[href^="#"]')], spots = links.map(a => document.querySelector(a.hash)), light = document.querySelector('.learn'), night = document.querySelector('.night'), top_ = document.querySelector('.hero');
  let last = scrollY, turn = scrollY, id = 0;
  const read = () => { id = 0; const y = scrollY, up = y < last - .5, down = y > last + .5; if (up && !bar.classList.contains('came') || down && bar.classList.contains('came')) { if (Math.abs(y - turn) > (up ? 40 : 12)) bar.classList.toggle('came', up && y > 300); } else turn = y; if (y < 120) bar.classList.remove('came'); last = y;
    const H = innerHeight, l = light.getBoundingClientRect(), dusk = light.querySelector('.dusk').getBoundingClientRect(), day = night.classList.contains('day') && night.getBoundingClientRect().top < 0 && night.getBoundingClientRect().bottom > 40 || l.top <= 40 && dusk.top > 0; bar.classList.toggle('day', day);
    const p = y / (document.documentElement.scrollHeight - H); ride.style.setProperty('--p', Math.min(1, p).toFixed(4)); ride.classList.toggle('came', y > top_.offsetHeight * .7);
    let here = -1; spots.forEach((s, i) => { if (s && s.getBoundingClientRect().top < H * .5) here = i; }); links.forEach((a, i) => a.classList.toggle('here', i === here)); bar.inert = !bar.classList.contains('came'); };
  const ask = () => { if (!id) id = requestAnimationFrame(read); }; addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); read();
}
