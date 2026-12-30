// Install buttons that fit the visitor (#70). Desktop Chromium browsers get the Chrome Web Store button first. Desktop Edge
// gets the Edge button first, since Edge Add-ons serves the build Chrome serves (#196). Set EDGE_BEHIND to true if Edge Add-ons
// falls far behind again (#263): Edge visitors then get the Chrome Web Store first, Edge Add-ons second and a line on Edge's
// "Allow extensions from other stores" prompt. Safari and Firefox read which browsers work; phones and tablets, which cannot install an extension, get
// a way to send the homepage to a computer, tagged ?ref=<incoming ref, else site>-mobile so the stores count those
// visits (#44). No request, cookie or storage: like the rest of the site, it sends nothing.
(function () {
  var HOME = 'https://963239327.github.io/redacstep-web/';
  var EDGE_BEHIND = false;
  var nav = navigator;
  var ua = nav.userAgent || '';
  var hints = nav.userAgentData;
  var brands = hints && hints.brands ? hints.brands.map(function (b) { return b.brand; }).join(',') : '';
  // An Android tablet reports hints.mobile false, and iPadOS Safari sends a Mac user agent with touch points.
  var mobile = Boolean(hints && hints.mobile) || /Android|iPhone|iPad|iPod|Mobi/.test(ua) || (/Macintosh/.test(ua) && nav.maxTouchPoints > 1);
  var edge = /Edg\//.test(ua) || /Microsoft Edge/.test(brands);
  var chromium = edge || /Chrom(e|ium)\//.test(ua);

  var query = new URLSearchParams(location.search);
  var ref = query.get('ref') || query.get('utm_source') || '';
  ref = /^[\w.-]{1,64}$/.test(ref) ? ref.replace(/-mobile$/, '').slice(0, 57) : '';
  var link = HOME + '?ref=' + (ref || 'site') + '-mobile';

  var groups = [];
  document.querySelectorAll('a.btn[href^="https://chromewebstore.google.com/"], a.btn[href^="https://microsoftedge.microsoft.com/"]').forEach(function (a) {
    var group = groups.filter(function (g) { return g.parent === a.parentNode; })[0];
    if (!group) groups.push(group = { parent: a.parentNode, links: [] });
    group.links.push(a);
  });

  function button(text, onClick) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn btn-primary';
    b.textContent = text;
    b.addEventListener('click', function () { onClick(b); });
    return b;
  }

  function phone(group) {
    var box = document.createElement('div');
    box.className = 'install-mobile';
    var text = document.createElement('p');
    text.textContent = 'RedacStep is an extension for desktop Chrome and Edge. Send yourself the link and install it on your computer.';
    box.appendChild(text);
    if (typeof nav.share === 'function') {
      box.appendChild(button('Send the link', function () { nav.share({ title: 'RedacStep', url: link }).catch(function () {}); }));
    }
    if (nav.clipboard && typeof nav.clipboard.writeText === 'function') {
      box.appendChild(button('Copy link', function (b) { nav.clipboard.writeText(link).then(function () { b.textContent = 'Link copied'; }, function () {}); }));
    }
    var mail = document.createElement('a');
    mail.className = 'btn btn-secondary';
    mail.href = 'mailto:?subject=' + encodeURIComponent('RedacStep for my computer') + '&body=' + encodeURIComponent(link);
    mail.textContent = 'Email me the link';
    box.appendChild(mail);
    // A row that opens with another button, such as the homepage's sample guide (#311), keeps it first.
    var leads = group.links.indexOf(group.parent.firstElementChild) < 0;
    group.parent.parentNode.insertBefore(box, leads ? group.parent.nextSibling : group.parent);
    // Removed, not hidden: a store page cannot install anything on a phone or tablet.
    group.links.forEach(function (a) { a.remove(); });
    if (!group.parent.children.length) group.parent.remove();
  }

  // Inside the store note under the buttons where there is one, else a note of its own after them.
  function edgeNote(group) {
    var after = group.parent.nextElementSibling;
    var note = after && after.classList.contains('store-note') ? after : null;
    if (note) {
      note.appendChild(document.createElement('br'));
    } else {
      note = document.createElement('p');
      note.className = 'install-note';
      group.parent.parentNode.insertBefore(note, after);
    }
    var tip = document.createElement('span');
    tip.className = 'edge-note';
    var button = document.createElement('em');
    button.textContent = 'Allow extensions from other stores';
    tip.appendChild(document.createTextNode('In Edge, press '));
    tip.appendChild(button);
    tip.appendChild(document.createTextNode(' when the Chrome Web Store asks.'));
    note.appendChild(tip);
  }

  groups.forEach(function (group) {
    if (mobile) return phone(group);
    if (!chromium) {
      var note = document.createElement('p');
      note.className = 'install-note';
      note.textContent = 'RedacStep runs in desktop Chrome, Edge, Brave, Arc and other Chromium browsers.';
      return group.parent.parentNode.insertBefore(note, group.parent);
    }
    var host = edge && !EDGE_BEHIND ? 'microsoftedge.microsoft.com' : 'chromewebstore.google.com';
    var first = group.links.filter(function (a) { return a.getAttribute('href').indexOf('https://' + host + '/') === 0; })[0];
    if (!first) return;
    if (first !== group.links[0]) group.parent.insertBefore(first, group.links[0]);
    group.links.forEach(function (a) {
      if (a !== first) a.classList.replace('btn-primary', 'btn-secondary');
    });
    if (edge && EDGE_BEHIND) edgeNote(group);
  });
})();
