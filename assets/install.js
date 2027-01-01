// Install buttons that fit the visitor (#70). Desktop Chromium browsers get the Chrome Web Store button first. Desktop Edge
// gets the Edge button first, since Edge Add-ons serves the build Chrome serves (#196). Set EDGE_BEHIND to true if Edge Add-ons
// falls far behind again (#263): Edge visitors then get the Chrome Web Store first, Edge Add-ons second and a line on Edge's
// "Allow extensions from other stores" prompt. Desktop Firefox gets the Firefox Add-ons button first (#72). Safari reads which
// browsers work; phones and tablets, which cannot install an extension, get a way to send the homepage (a translated page:
// itself, #367) to a computer, tagged ?ref=<incoming ref, else site>-mobile so the stores count those visits (#44). No
// request, cookie or storage: like the rest of the site, it sends nothing.

// A post links to any page that loads this script with ?ref=<site> (or utm_* tags): pass them on to the store and Pro
// buttons, in place of the page's own redacstep-web or seo-<page> source, so the Chrome Web Store and Gumroad count each
// post's visits (#44, #352). Links to the other pages with install buttons carry them along.
(function () {
  // The sample guide's footer links home as ?ref=sample-guide. The tags the visitor first came with went along on the
  // sample's own address, so they are in the referrer: put them back, for the install buttons below too (#311).
  var from = (document.referrer || '').split('?');
  if (from[1] && from[0] === new URL('./sample-guide.html', location.href).href) history.replaceState(null, '', '?' + from[1] + location.hash);
  var query = new URLSearchParams(location.search);
  var valid = /^[\w.-]{1,64}$/;
  var tags = [];
  var kept = [];
  [['ref', 'utm_source'], ['utm_source', 'utm_source'], ['utm_medium', 'utm_medium'], ['utm_campaign', 'utm_campaign']].forEach(function (pair) {
    var value = query.get(pair[0]);
    if (!value || !valid.test(value)) return;
    tags.push([pair[1], value]);
    kept.push(pair[0] + '=' + value);
  });
  if (!tags.length) return;
  document.querySelectorAll('a[href^="https://"][href*="utm_source="]').forEach(function (link) {
    var href = link.getAttribute('href');
    tags.forEach(function (tag) {
      var param = new RegExp('([?&]' + tag[0] + '=)[^&#]*');
      href = param.test(href) ? href.replace(param, function (match, name) { return name + tag[1]; }) : href + '&' + tag[0] + '=' + tag[1];
    });
    link.setAttribute('href', href);
  });
  // The homepage, the sample guide, the how-to and the comparison pages; the site's other pages have no use for the tags.
  document.querySelectorAll('a[href^="./"], a[href^="../"]').forEach(function (link) {
    var parts = link.getAttribute('href').split('#');
    if (!/\/(sample-guide\.html|(how-to|vs)\/[\w-]+\.html)?$/.test(new URL(parts[0], location.href).pathname)) return;
    link.setAttribute('href', parts[0] + '?' + kept.join('&') + (parts.length > 1 ? '#' + parts[1] : ''));
  });
})();

(function () {
  var HOME = 'https://963239327.github.io/redacstep-web/';
  // What this script writes, in the languages the site has pages in (#367).
  var TEXT = {
    en: {
      phone: 'RedacStep is an extension for desktop Chrome, Edge and Firefox. Send yourself the link and install it on your computer.',
      send: 'Send the link', copy: 'Copy link', copied: 'Link copied', mail: 'Email me the link', subject: 'RedacStep for my computer',
      browsers: 'RedacStep runs in desktop Chrome, Edge, Brave, Arc and other Chromium browsers, and in Firefox.'
    },
    de: {
      phone: 'RedacStep ist eine Erweiterung für Chrome, Edge und Firefox auf dem Computer. Senden Sie sich den Link und installieren Sie sie dort.',
      send: 'Link senden', copy: 'Link kopieren', copied: 'Link kopiert', mail: 'Link per E-Mail', subject: 'RedacStep für meinen Computer',
      browsers: 'RedacStep läuft auf dem Computer in Chrome, Edge, Brave, Arc und anderen Chromium-Browsern sowie in Firefox.'
    },
    ja: {
      phone: 'RedacStep はパソコン版の Chrome、Edge、Firefox 用の拡張機能です。リンクを自分に送って、パソコンでインストールしてください。',
      send: 'リンクを送る', copy: 'リンクをコピー', copied: 'コピーしました', mail: 'リンクをメールで送る', subject: 'RedacStep をパソコンに入れる',
      browsers: 'RedacStep はパソコン版の Chrome、Edge、Brave、Arc などの Chromium 系ブラウザーと Firefox で動きます。'
    },
    fr: {
      phone: "RedacStep est une extension pour Chrome, Edge et Firefox sur ordinateur. Envoyez-vous le lien et installez-la sur votre ordinateur.",
      send: 'Envoyer le lien', copy: 'Copier le lien', copied: 'Lien copié', mail: 'Recevoir le lien par e-mail', subject: 'RedacStep pour mon ordinateur',
      browsers: 'RedacStep fonctionne sur ordinateur dans Chrome, Edge, Brave, Arc et les autres navigateurs Chromium, ainsi que dans Firefox.'
    },
    es: {
      phone: 'RedacStep es una extensión para Chrome, Edge y Firefox en el ordenador. Envíate el enlace e instálala allí.',
      send: 'Enviar el enlace', copy: 'Copiar enlace', copied: 'Enlace copiado', mail: 'Enviar por correo', subject: 'RedacStep para mi ordenador',
      browsers: 'RedacStep funciona en el ordenador con Chrome, Edge, Brave, Arc y otros navegadores Chromium, y también con Firefox.'
    },
    'pt-BR': {
      phone: 'O RedacStep é uma extensão para o Chrome, o Edge e o Firefox no computador. Envie o link para você mesmo e instale por lá.',
      send: 'Enviar o link', copy: 'Copiar link', copied: 'Link copiado', mail: 'Enviar por e-mail', subject: 'RedacStep para o meu computador',
      browsers: 'O RedacStep funciona no computador com Chrome, Edge, Brave, Arc e outros navegadores Chromium, e também com o Firefox.'
    }
  };
  var lang = document.documentElement.getAttribute('lang');
  var text = TEXT[lang] || TEXT.en;
  var EDGE_BEHIND = false;
  var nav = navigator;
  var ua = nav.userAgent || '';
  var hints = nav.userAgentData;
  var brands = hints && hints.brands ? hints.brands.map(function (b) { return b.brand; }).join(',') : '';
  // An Android tablet reports hints.mobile false, and iPadOS Safari sends a Mac user agent with touch points.
  var mobile = Boolean(hints && hints.mobile) || /Android|iPhone|iPad|iPod|Mobi/.test(ua) || (/Macintosh/.test(ua) && nav.maxTouchPoints > 1);
  var edge = /Edg\//.test(ua) || /Microsoft Edge/.test(brands);
  var chromium = edge || /Chrom(e|ium)\//.test(ua);
  var firefox = /Firefox\//.test(ua);

  var query = new URLSearchParams(location.search);
  var ref = query.get('ref') || query.get('utm_source') || '';
  ref = /^[\w.-]{1,64}$/.test(ref) ? ref.replace(/-mobile$/, '').slice(0, 57) : '';
  // A translated page sends itself, so the visitor reads on in the same language.
  var page = text === TEXT.en ? HOME : document.querySelector('link[rel="canonical"]').getAttribute('href');
  var link = page + '?ref=' + (ref || 'site') + '-mobile';

  var groups = [];
  document.querySelectorAll('a.btn[href^="https://chromewebstore.google.com/"], a.btn[href^="https://microsoftedge.microsoft.com/"], a.btn[href^="https://addons.mozilla.org/"]').forEach(function (a) {
    var group = groups.filter(function (g) { return g.parent === a.parentNode; })[0];
    if (!group) groups.push(group = { parent: a.parentNode, links: [] });
    group.links.push(a);
  });

  function button(label, onClick) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn btn-primary';
    b.textContent = label;
    b.addEventListener('click', function () { onClick(b); });
    return b;
  }

  function phone(group) {
    var box = document.createElement('div');
    box.className = 'install-mobile';
    var intro = document.createElement('p');
    intro.textContent = text.phone;
    box.appendChild(intro);
    if (typeof nav.share === 'function') {
      box.appendChild(button(text.send, function () { nav.share({ title: 'RedacStep', url: link }).catch(function () {}); }));
    }
    if (nav.clipboard && typeof nav.clipboard.writeText === 'function') {
      box.appendChild(button(text.copy, function (b) { nav.clipboard.writeText(link).then(function () { b.textContent = text.copied; }, function () {}); }));
    }
    var mail = document.createElement('a');
    mail.className = 'btn btn-secondary';
    mail.href = 'mailto:?subject=' + encodeURIComponent(text.subject) + '&body=' + encodeURIComponent(link);
    mail.textContent = text.mail;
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
    if (!chromium && !firefox) {
      var note = document.createElement('p');
      note.className = 'install-note';
      note.textContent = text.browsers;
      return group.parent.parentNode.insertBefore(note, group.parent);
    }
    var host = firefox ? 'addons.mozilla.org' : edge && !EDGE_BEHIND ? 'microsoftedge.microsoft.com' : 'chromewebstore.google.com';
    var first = group.links.filter(function (a) { return a.getAttribute('href').indexOf('https://' + host + '/') === 0; })[0];
    if (!first) return;
    if (first !== group.links[0]) group.parent.insertBefore(first, group.links[0]);
    group.links.forEach(function (a) {
      if (a !== first) a.classList.replace('btn-primary', 'btn-secondary');
    });
    if (edge && EDGE_BEHIND) edgeNote(group);
  });
})();
