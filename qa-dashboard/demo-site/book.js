document.getElementById('booking').addEventListener('submit', function (e) {
  e.preventDefault();
  var f = e.target, ok = true, first = null;
  function check(id, msg, bad) {
    var el = document.getElementById(id + '-err');
    el.textContent = bad ? msg : '';
    if (bad) { ok = false; first = first || document.getElementById(id); }
  }
  check('name', 'Please enter your name.', !f.name.value.trim());
  check('email', 'Please enter a valid email address.', !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.value.trim()));
  check('service', 'Please choose a service.', !f.service.value);
  check('date', 'Please choose a date.', !f.date.value);
  if (!ok) { first.focus(); return; }
  var c = document.getElementById('confirm');
  c.textContent = 'Thanks, ' + f.name.value.trim() + '. Your booking request for ' + f.service.value + ' is noted. (Demo: nothing was sent.)';
  c.hidden = false; f.hidden = true;
});
