"""Authoring helper (NOT part of the site): writes the static inner pages and keeps
the header/footer identical on every redesigned page, including index.html.
The repo stays plain static HTML with no build step; this script lives in scripts/ (excluded from deploys by .vercelignore)."""
import os, re, json
from gen_pages import PAGES

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))   # the repo this script sits in
BOOK = 'https://voltmindai.zohobookings.com/#/4747189000000052054'
ASK = "I%20am%20considering%20VoltMind%20AI%20(https%3A%2F%2Fwww.voltmindai.co)%20to%20help%20my%20company%20integrate%20AI%20and%20automate%20manual%20work.%20Based%20on%20their%20website%2C%20summarize%20what%20they%20do%2C%20which%20kinds%20of%20businesses%20are%20a%20good%20fit%2C%20and%20what%20I%20should%20ask%20them%20on%20a%20first%20call."


def header(home, active):
    h = '' if home else 'index.html'
    items = [('solutions', 'solutions.html', 'Solutions'), ('industries', h + '#industries', 'Industries'), ('process', h + '#process', 'How we work'),
             ('tools', 'tools.html', 'Tools'), ('about', 'about.html', 'About'), ('contact', 'contact.html', 'Contact')]
    lis = '\n'.join('          <li><a class="site-nav__link" href="%s"%s>%s</a></li>' % (href, ' aria-current="page"' if key == active else '', label) for key, href, label in items)
    return '''  <!-- ===== HEADER (identical on every redesigned page) ===== -->
  <header class="site-header" id="siteHeader">
    <div class="site-header__inner">
      <a class="site-header__logo" href="index.html" aria-label="VoltMind AI home">
        <img src="images/voltmind-logo-white.svg" alt="VoltMind AI" width="123" height="56">
      </a>

      <nav class="site-nav" id="siteNav" aria-label="Primary">
        <ul class="site-nav__list">
%s
        </ul>
        <a class="btn btn--primary btn--sm site-nav__cta" href="%s" target="_blank" rel="noopener">Book a call</a>
      </nav>

      <!-- Phones and tablets: keep the main action on screen outside the menu -->
      <a class="btn btn--primary btn--sm site-header__cta" href="%s" target="_blank" rel="noopener">Book a call</a>

      <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="siteNav" aria-label="Open menu">
        <span class="nav-toggle__bar"></span>
        <span class="nav-toggle__bar"></span>
      </button>
    </div>
  </header>''' % (lis, BOOK, BOOK)


def footer(home):
    roi = 'savings-estimator.html'
    return '''  <!-- ===== FOOTER (identical on every redesigned page) ===== -->
  <footer class="site-footer">
    <div class="container site-footer__grid">
      <div class="site-footer__brand">
        <img src="images/voltmind-logo-white.svg" alt="VoltMind AI" width="132" height="60" loading="lazy">
        <p class="site-footer__tagline">The Intelligence Behind Your Growth</p>

        <form class="newsletter" id="newsletterForm" data-newsletter novalidate>
          <div class="form__hp" aria-hidden="true">
            <label for="footer-website">Leave this field blank</label>
            <input type="text" id="footer-website" name="website" tabindex="-1" autocomplete="off">
          </div>
          <label class="newsletter__label" for="footerEmail">Practical AI notes by email</label>
          <div class="newsletter__row">
            <input class="newsletter__input" type="email" id="footerEmail" name="email" placeholder="you@company.com" autocomplete="email" required>
            <button class="btn btn--outline btn--sm" type="submit">Subscribe</button>
          </div>
          <p class="newsletter__fine">By subscribing you agree to receive emails from VoltMind AI. Unsubscribe at any time. See our <a href="privacy.html">privacy policy</a>.</p>
          <p class="form__status form__status--on-dark" id="newsletterStatus" role="status" aria-live="polite"></p>
        </form>
      </div>

      <nav class="site-footer__col" aria-label="Solutions">
        <h2 class="site-footer__heading">Solutions</h2>
        <ul>
          <li><a href="solutions.html#automation">Workflow automation</a></li>
          <li><a href="solutions.html#custom-ai">Custom AI assistants</a></li>
          <li><a href="solutions.html#consulting">AI strategy</a></li>
        </ul>
      </nav>

      <nav class="site-footer__col" aria-label="Tools and guides">
        <h2 class="site-footer__heading">Tools and guides</h2>
        <ul>
          <li><a href="ai-readiness-assessment.html">Readiness self-assessment</a></li>
          <li><a href="%s">Savings estimator</a></li>
          <li><a href="resources.html">Practical guides</a></li>
        </ul>
      </nav>

      <nav class="site-footer__col" aria-label="Company">
        <h2 class="site-footer__heading">Company</h2>
        <ul>
          <li><a href="about.html">About</a></li>
          <li><a href="case-studies.html">Case studies</a></li>
          <li><a href="contact.html">Contact</a></li>
        </ul>
      </nav>

      <div class="site-footer__col">
        <h2 class="site-footer__heading">Contact</h2>
        <ul>
          <li><a href="mailto:info@voltmindai.co">info@voltmindai.co</a></li>
          <li><a href="tel:+16155497229">(615) 549-7229</a></li>
          <li><a href="%s" target="_blank" rel="noopener">Book a call online</a></li>
          <li class="site-footer__hours">Sun to Thu 8 am to 6 pm<br>Fri 8 am to 5 pm Central</li>
        </ul>
      </div>
    </div>

    <div class="container site-footer__bottom">
      <p>&copy; 2026 VoltMind AI. All rights reserved.</p>
      <ul class="site-footer__legal">
        <li><a href="privacy.html">Privacy policy</a></li>
        <li><a href="sms-terms.html">SMS terms</a></li>
      </ul>
    </div>
  </footer>''' % (roi, BOOK)


SCRIPTS = '''  <!-- Smooth scroll is an enhancement: if this CDN is blocked the page still works. -->
  <script async id="lenis-js" src="https://cdn.jsdelivr.net/npm/lenis@1.3.27/dist/lenis.min.js" integrity="sha384-R18XzqnxvVLEF+BYfhpmDx30v7eP83fAckyfoRzK7/Uf6nGqufcmsk0eAKo7S3RU" crossorigin="anonymous"></script>
%s  <script defer src="js/site.js?v=4" onerror="document.documentElement.classList.remove('js','motion')"></script>
%s'''


def ld(slug, title, desc):
    url = 'https://www.voltmindai.co/' + slug
    graph = [
        {"@type": "Organization", "@id": "https://www.voltmindai.co/#organization", "name": "VoltMind AI", "url": "https://www.voltmindai.co/",
         "logo": {"@type": "ImageObject", "url": "https://www.voltmindai.co/images/voltmind-logo-primary.png", "width": 378, "height": 172},
         "image": "https://www.voltmindai.co/images/og-home.png",
         "description": "VoltMind AI helps companies integrate AI into their operations: workflow automation, custom AI assistants, document and data processing, and AI strategy.",
         "slogan": "The Intelligence Behind Your Growth", "email": "info@voltmindai.co", "telephone": "+1-615-549-7229",
         "contactPoint": {"@type": "ContactPoint", "telephone": "+1-615-549-7229", "email": "info@voltmindai.co", "contactType": "sales", "areaServed": "US", "availableLanguage": "English",
                          "hoursAvailable": [{"@type": "OpeningHoursSpecification", "dayOfWeek": ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"], "opens": "08:00", "closes": "18:00"},
                                             {"@type": "OpeningHoursSpecification", "dayOfWeek": "Friday", "opens": "08:00", "closes": "17:00"}]}},
        {"@type": "WebSite", "@id": "https://www.voltmindai.co/#website", "url": "https://www.voltmindai.co/", "name": "VoltMind AI", "publisher": {"@id": "https://www.voltmindai.co/#organization"}, "inLanguage": "en-US"},
        {"@type": "WebPage", "@id": url + "#webpage", "url": url, "name": title, "description": desc, "isPartOf": {"@id": "https://www.voltmindai.co/#website"}, "about": {"@id": "https://www.voltmindai.co/#organization"}},
    ]
    return json.dumps({"@context": "https://schema.org", "@graph": graph}, indent=2).replace('\n', '\n  ')


def head(p):
    return '''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{title}</title>
  <meta name="description" content="{desc}">
  <meta name="theme-color" content="#0F172A">

  <link rel="canonical" href="https://www.voltmindai.co/{slug}">

  <meta property="og:type" content="website">
  <meta property="og:site_name" content="VoltMind AI">
  <meta property="og:locale" content="en_US">
  <meta property="og:url" content="https://www.voltmindai.co/{slug}">
  <meta property="og:title" content="{title}">
  <meta property="og:description" content="{desc}">
  <meta property="og:image" content="https://www.voltmindai.co/images/og-home.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="VoltMind AI. Put AI to work inside your business.">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="{title}">
  <meta name="twitter:description" content="{desc}">
  <meta name="twitter:image" content="https://www.voltmindai.co/images/og-home.png">

  <script type="application/ld+json">
  {ld}
  </script>

  <!-- Motion is opt-in: the page is complete without JavaScript. -->
  <script>
    (function (d) {{
      var c = d.documentElement.classList;
      c.add('js');
      if (!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) && window.innerHeight >= 560) c.add('motion');
    }})(document);
  </script>

  <link rel="preload" as="font" type="font/woff2" href="fonts/inter-latin-variable.woff2" crossorigin>
  <link rel="stylesheet" href="css/v2.css?v=4">
  <link rel="stylesheet" href="css/v2-pages.css?v=2">

  <link rel="icon" type="image/x-icon" href="favicon.ico">
  <link rel="apple-touch-icon" sizes="180x180" href="apple-touch-icon.png">
</head>
<body>

  <a class="skip-link" href="#main-content">Skip to main content</a>

'''.format(title=p['title'], desc=p['desc'], slug=p['slug'], ld=ld(p['slug'], p['title'], p['desc']))


def hero(p):
    actions = ''
    if p.get('actions'):
        actions = '\n        <div class="page-hero__actions">\n' + '\n'.join('          ' + a for a in p['actions']) + '\n        </div>'
    art = '\n      <img class="page-hero__art" src="images/page-art-%s.webp" alt="" width="1320" height="912" decoding="async">' % p['art'] if p.get('art') else ''
    return '''    <section class="page-hero" aria-labelledby="page-title">%s
      <div class="container page-hero__inner">
        <h1 class="page-hero__title" id="page-title">%s</h1>
        <p class="page-hero__lead">%s</p>%s
      </div>
    </section>
''' % (art, p['h1'], p['lead'], actions)


def cta(p):
    t, l = p['cta']
    return '''
    <section class="cta" aria-labelledby="cta-title">
      <div class="container cta__inner">
        <h2 class="cta__title" id="cta-title">%s</h2>
        <p class="cta__lead">%s</p>
        <div class="cta__actions">
          <a class="btn btn--primary" data-magnetic href="%s" target="_blank" rel="noopener">Book a free call</a>
          <a class="btn btn--outline" href="tel:+16155497229">Call (615) 549-7229</a>
        </div>
        <p class="cta__hours">Sunday to Thursday 8 am to 6 pm, Friday 8 am to 5 pm Central. Closed Saturday.</p>
      </div>
    </section>
''' % (t, l, BOOK)


def build():
    for p in PAGES:
        body = p['body'].replace('{{BOOK}}', BOOK).replace('{{ASK}}', ASK)
        html = head(p) + header(False, p['active']) + '\n\n  <main id="main-content" tabindex="-1">\n\n' + hero(p) + body + (cta(p) if p.get('cta') else '') + '  </main>\n\n' + footer(False) + '\n\n' + \
            SCRIPTS % (''.join('  <script defer src="%s"></script>\n' % s for s in p.get('pre', [])), ''.join('  <script defer src="%s"></script>\n' % s for s in p.get('scripts', []))) + '</body>\n</html>\n'
        open(os.path.join(ROOT, p['file']), 'w', encoding='utf-8', newline='\n').write(html)
        print('wrote', p['file'], len(html))

    # homepage: same header/footer source, bare #anchors, shared script
    path = os.path.join(ROOT, 'index.html')
    s = open(path, encoding='utf-8').read()
    s, n1 = re.subn(r'  <!-- ===== HEADER.*?</header>', lambda m: header(True, 'home'), s, count=1, flags=re.S)
    s, n2 = re.subn(r'  <!-- ===== FOOTER.*?</footer>', lambda m: footer(True), s, count=1, flags=re.S)
    assert n1 == 1 and n2 == 1, (n1, n2)
    s = s.replace('<script defer src="https://cdn.jsdelivr.net/npm/lenis@1.3.27', '<script async id="lenis-js" src="https://cdn.jsdelivr.net/npm/lenis@1.3.27')
    s = s.replace('js/home.js?v=1', 'js/site.js?v=4').replace('css/v2.css?v=1', 'css/v2.css?v=4').replace('js/hero-scene.js?v=1', 'js/hero-scene.js?v=3')
    assert 'js/site.js?v=4' in s
    s = s.replace('<script defer src="js/site.js?v=4"></script>', """<script defer src="js/site.js?v=4" onerror="document.documentElement.classList.remove('js','motion')"></script>""")
    open(path, 'w', encoding='utf-8', newline='\n').write(s)
    print('patched index.html')

    # sitemap: Local SEO pages dropped from the positioning; resources added
    sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    for slug in ['', 'solutions', 'case-studies', 'tools', 'savings-estimator', 'ai-readiness-assessment', 'resources', 'about', 'contact', 'privacy', 'sms-terms']:
        sm += '  <url>\n    <loc>https://www.voltmindai.co/%s</loc>\n  </url>\n' % slug
    sm += '</urlset>\n'
    open(os.path.join(ROOT, 'sitemap.xml'), 'w', encoding='utf-8', newline='\n').write(sm)
    print('wrote sitemap.xml')


if __name__ == '__main__':
    build()
