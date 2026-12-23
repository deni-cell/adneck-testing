/* The menu that comes along. It only reads the scroll. */
{
  const bar = document.querySelector('.bar'), links = [...bar.querySelectorAll('nav a[href^="#"]')], spots = links.map(a => document.querySelector(a.hash));
  let last = scrollY, turn = scrollY, id = 0;
  const read = () => { id = 0; const y = scrollY, up = y < last - .5, down = y > last + .5; if (up && !bar.classList.contains('came') || down && bar.classList.contains('came')) { if (Math.abs(y - turn) > (up ? 40 : 12)) bar.classList.toggle('came', up && y > 300); } else turn = y; if (y < 120) bar.classList.remove('came'); last = y;
    const H = innerHeight;
    let here = -1; spots.forEach((s, i) => { if (s && s.getBoundingClientRect().top < H * .5) here = i; }); links.forEach((a, i) => a.classList.toggle('here', i === here)); bar.inert = !bar.classList.contains('came'); };
  const ask = () => { if (!id) id = requestAnimationFrame(read); }; addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); read();
}
