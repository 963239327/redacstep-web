// The help page's contact block (#79). The mail subject names the version, browser and plan that the extension's
// Help & feedback link passed (?v=&b=&p=), keeping only values of the expected shape, and the body asks three
// questions. Copy address puts the address on the clipboard. Nothing is sent or stored.
(function () {
  'use strict';

  var ADDRESS = 'icodewoods@gmail.com';
  var BROWSERS = { chrome: 'Chrome', edge: 'Edge', firefox: 'Firefox' };
  var PLANS = { free: 'Free', pro: 'Pro' };

  function pick(map, key) {
    return Object.prototype.hasOwnProperty.call(map, key) ? map[key] : '';
  }

  var query = new URLSearchParams(location.search);
  var version = /^\d+(\.\d+){1,3}$/.test(query.get('v') || '') ? query.get('v') : '';
  var about = [pick(BROWSERS, query.get('b')), pick(PLANS, query.get('p'))].filter(Boolean);
  var subject = 'RedacStep ' + (version ? version + ' ' : '') + 'feedback' + (about.length ? ' (' + about.join(', ') + ')' : '');
  var body = [
    'What were you trying to do?', '', '',
    'What happened?', '', '',
    'What did you expect?', '', '',
    '(Please describe any customer data in words; don\'t attach a screenshot of it.)'
  ].join('\r\n');
  document.getElementById('mailLink').href = 'mailto:' + ADDRESS + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);

  var note = document.getElementById('copyNote');
  function copied() { note.textContent = 'Copied.'; }
  function failed() { note.textContent = 'Select the address and copy it.'; }
  document.getElementById('copyAddress').addEventListener('click', function () {
    if (!navigator.clipboard || !navigator.clipboard.writeText) return failed();
    navigator.clipboard.writeText(ADDRESS).then(copied, failed);
  });
})();
