"""Additional trust, portfolio, product, contact, and SEO content for Beyin Software."""
from pathlib import Path
import html, re, shutil
ROOT=Path(__file__).resolve().parents[1]
BASE='https://beyinsoftware.com'

def page(title, intro, inner):
    return f'''<section class="content-page mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24"><div class="max-w-3xl"><p class="mb-4 font-semibold uppercase tracking-widest text-primary">Beyin Software · Chuadanga, Bangladesh</p><h1 class="mb-6 text-4xl font-bold tracking-tight dark:text-white sm:text-5xl">{title}</h1><p class="text-xl text-muted">{intro}</p></div>{inner}</section>'''
def set_content(file, title, desc, inner):
    p=ROOT/file;s=p.read_text(errors='ignore')
    main='<main class="flex-1">'+page(title,desc,inner)+'</main>'
    s=re.sub(r'<main\b[^>]*>.*?</main>',main,s,count=1,flags=re.S)
    s=re.sub(r'<title>.*?</title>',f'<title>{html.escape(title)} | Beyins</title>',s,count=1,flags=re.S)
    s=re.sub(r'<meta\b(?=[^>]*\bname="description")[^>]*>',lambda m:re.sub(r'content="[^"]*"',f'content="{html.escape(desc,quote=True)}"',m.group(0)),s,count=1)
    url='/'+str(Path(file).parent).replace('\\','/')+'/'
    if url=='//':url='/'
    s=re.sub(r'<link href="[^"]+" rel="canonical">',f'<link href="{BASE+url}" rel="canonical">',s,count=1)
    s=re.sub(r'<link rel="stylesheet" href="[^"]*assets/css/beyins.css">','<link rel="stylesheet" href="/assets/css/beyins.css">',s,count=1)
    s=re.sub(r'(<meta content=")[^"]*(" property="og:url")',lambda m:m.group(1)+BASE+url+m.group(2),s,count=1)
    s=re.sub(r'<meta content="[^"]*" property="og:title">',f'<meta content="{html.escape(title,quote=True)}" property="og:title">',s,count=1)
    s=re.sub(r'<meta content="[^"]*" property="og:description">',f'<meta content="{html.escape(desc,quote=True)}" property="og:description">',s,count=1)
    p.write_text(s)
def shell_for(file):
    p=ROOT/file;p.parent.mkdir(parents=True,exist_ok=True)
    if not p.exists():shutil.copyfile(ROOT/'services/index.html',p)

products=[
('web-iptv','Web IPTV','A web-based IPTV product direction focused on clear navigation and a viewing experience that works across screen sizes.','We are shaping a simple, browser-first viewing experience. Contact Beyins to discuss current availability, supported use cases, and product requirements.','/products/web-iptv/'),
('wordpress-themes','WordPress Themes','Purposeful WordPress themes for business websites, publishers, and online stores.','Explore a theme direction aligned to your brand and editorial workflow. We can discuss customization, accessibility, performance, and fit for your WordPress setup.','/products/wordpress-themes/'),
('wordpress-plugins','WordPress Plugins','Focused WordPress plugins designed to solve practical publishing and business needs.','We develop and explore plugin ideas around specific workflows. Get in touch to discuss functionality, compatibility requirements, and current availability.','/products/wordpress-plugins/'),
('shopify-themes','Shopify Themes','Distinctive Shopify storefront themes that make product discovery straightforward.','Discuss a storefront theme tailored to your catalog, brand, and customer journey, including responsive layouts and merchant-friendly customization.','/products/shopify-themes/'),
('shopify-apps','Shopify Apps','Shopify app concepts and custom development for practical merchant workflows.','Tell us about the task you want to improve. We can discuss whether an existing product or a custom app is the right fit for your store.','/products/shopify-apps/'),
]
product_cards='<div class="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">'+''.join(f'<article class="rounded-lg border border-gray-200 p-6 dark:border-slate-700"><p class="mb-3 text-sm font-semibold uppercase tracking-wide text-primary">Beyins product</p><h2 class="mb-3 text-xl font-bold dark:text-white"><a href="{url}">{name}</a></h2><p class="text-muted">{summary}</p><a class="mt-5 inline-block font-semibold text-primary" href="{url}">Explore product →</a></article>' for _,name,summary,_,url in products)+'</div><p class="mt-8 text-sm text-muted">Product availability and specifications may vary. Contact us to confirm current details.</p>'
set_content('products/index.html','Products and apps','Explore Beyins product directions for streaming, WordPress publishing, and Shopify commerce.',product_cards)
for slug,name,summary,details,url in products:
    file='products/'+slug+'/index.html';shell_for(file)
    inner=f'<div class="product-detail mt-12 grid gap-8 md:grid-cols-[1.2fr_.8fr]"><article class="rounded-lg border border-gray-200 p-8 dark:border-slate-700"><p class="mb-4 text-sm font-semibold uppercase tracking-widest text-primary">Product overview</p><p class="text-lg text-muted">{details}</p><h2 class="mt-8 text-2xl font-bold dark:text-white">Designed around your use case</h2><p class="mt-3 text-muted">We focus on practical requirements, a clear user experience, and maintainable implementation. Scope and supported features are confirmed directly for each product or project.</p></article><aside class="rounded-lg bg-slate-100 p-8 dark:bg-slate-800"><h2 class="text-xl font-bold dark:text-white">Ask about this product</h2><p class="mt-3 text-muted">Contact Beyin Software for current availability, pricing, or a custom solution.</p><a class="mt-6 inline-block rounded bg-primary px-5 py-3 font-semibold text-white" href="/contact/?product={slug}">Contact us →</a></aside></div>'
    set_content(file,name,summary,inner)

cases=[
('wordpress-publishing','WordPress publishing experience','A concept exploration for a content-rich business website.','The concept focuses on clear information architecture, accessible article layouts, and a publishing workflow that can be maintained by a small team. The proposed approach prioritizes readable typography, useful category navigation, and responsive performance.','Potential measures to define with a real client include editor task completion, page performance, and how easily visitors find core information.'),
('woocommerce-checkout','WooCommerce checkout refinement','A concept exploration for reducing friction in an online store checkout.','This concept maps a shorter path from product selection to order confirmation. It emphasizes transparent delivery costs, guest checkout visibility, understandable field validation, and mobile-first payment steps.','Any implementation should be evaluated with the store’s actual analytics and customer feedback. No client engagement or performance result is claimed here.'),
('shopify-storefront','Shopify storefront and product discovery','A concept exploration for a growing product catalog.','The proposed storefront combines clear collection navigation, useful filtering, straightforward product details, and a consistent mobile purchase experience. Theme decisions are based on the merchant’s catalog and customer needs.','The final architecture, integrations, and measures of success would be agreed with a real merchant before implementation.'),
]
case_cards='<div class="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">'+''.join(f'<article class="rounded-lg border border-gray-200 p-6 dark:border-slate-700"><p class="mb-3 text-sm font-semibold uppercase tracking-wide text-primary">Concept exploration · Not client work</p><h2 class="mb-3 text-xl font-bold dark:text-white"><a href="/work/{slug}/">{title}</a></h2><p class="text-muted">{intro}</p><a class="mt-5 inline-block font-semibold text-primary" href="/work/{slug}/">Read the concept →</a></article>' for slug,title,intro,*_ in cases)+'</div>'
shell_for('work/index.html');set_content('work/index.html','Selected work and concept studies','Examples of the kind of product thinking and engineering Beyin Software can bring to web and commerce projects. These are illustrative concepts, not claimed client engagements.',case_cards)
for slug,title,intro,approach,measure in cases:
  file=f'work/{slug}/index.html';shell_for(file)
  inner=f'<article class="prose dark:prose-invert mt-12 max-w-3xl"><p class="rounded-lg bg-violet-50 p-4 text-sm font-semibold text-violet-900 dark:bg-slate-800 dark:text-violet-200">Illustrative concept study — not a client project or a claim of delivered results.</p><h2>Challenge</h2><p>{intro}</p><h2>Proposed approach</h2><p>{approach}</p><h2>What success could look like</h2><p>{measure}</p><p>Have a similar challenge? <a href="/contact/">Discuss it with Beyin Software.</a></p></article>'
  set_content(file,title,intro,inner)

# Add visible concept work to the homepage without presenting it as real client work.
home=ROOT/'index.html';hs=home.read_text(errors='ignore')
if 'home-work-preview' not in hs:
  preview='<section class="home-work-preview"><div class="section-heading"><p class="section-kicker">Selected thinking</p><h2 class="section-title">A glimpse of how we solve problems.</h2><p>Illustrative concept studies—not client engagements or claimed results.</p></div><div class="work-preview-grid">'+''.join(f'<a href="/work/{slug}/"><span>Concept study · {tag}</span><strong>{title}</strong><em>Explore approach →</em></a>' for slug,title,tag,*_ in cases)+'</div><p class="work-all"><a href="/work/">Explore all concept studies →</a></p></section>'
  hs=hs.replace('<div class="mt-16"><p class="section-kicker">From the journal</p>',preview+'<div class="mt-16"><p class="section-kicker">From the journal</p>',1)
  home.write_text(hs)

# Improve contact with a labeled, static-host-friendly mailto form and honest fallback.
contact=ROOT/'contact/index.html';s=contact.read_text(errors='ignore')
form='''<article class="rounded-lg bg-slate-100 p-8 dark:bg-slate-800"><h2 class="mb-2 text-2xl font-bold dark:text-white">Tell us about your project</h2><p class="mb-6 text-muted">Submitting opens your email app with the details filled in. You can also email us directly.</p><form id="project-enquiry" class="enquiry-form"><div class="form-grid"><div><label for="enquiry-name">Your name</label><input id="enquiry-name" name="name" autocomplete="name" required></div><div><label for="enquiry-email">Email address</label><input id="enquiry-email" name="email" type="email" autocomplete="email" required></div></div><div class="form-field"><label for="enquiry-service">What do you need help with?</label><select id="enquiry-service" name="service"><option>Full-stack web solution</option><option>WordPress theme or plugin</option><option>Shopify theme or app</option><option>Other project</option></select></div><div class="form-field"><label for="enquiry-message">A few project details</label><textarea id="enquiry-message" name="message" rows="5" required></textarea></div><button type="submit">Prepare email enquiry <span aria-hidden="true">→</span></button><p id="form-status" class="form-status" aria-live="polite"></p></form></article>'''
if 'id="project-enquiry"' not in s:
  s=s.replace('</div></section></main>',form+'</div></section></main>',1)
if 'assets/js/contact-form.js' not in s:
  s=s.replace('</body>', '<script src="/assets/js/contact-form.js" defer></script></body>',1)
contact.write_text(s)

# Set clear delivery/support expectations instead of broad guarantees.
service_page=ROOT/'services/index.html';sv=service_page.read_text(errors='ignore')
if 'service-expectations' not in sv:
  block='<section class="service-expectations mx-auto max-w-7xl px-4 pb-16 sm:px-6"><div class="rounded-xl bg-slate-100 p-8 dark:bg-slate-800"><h2 class="text-2xl font-bold dark:text-white">A clear process, from brief to handover.</h2><p class="mt-3 max-w-3xl text-muted">We agree on scope, milestones, responsibilities, and delivery details before work begins. Ongoing maintenance or support is discussed and agreed separately for each project.</p><a class="mt-5 inline-block font-semibold text-primary" href="/contact/">Discuss your requirements →</a></div></section>'
  sv=sv.replace('</main>',block+'</main>',1);service_page.write_text(sv)

# Remove inherited template-specific GitHub links; point resources to real Beyins pages.
for p in [ROOT/'index.html',*ROOT.glob('**/index.html'),ROOT/'404.html']:
    s=p.read_text(errors='ignore')
    for old,new in {
      'AstroWind':'Beyins','Tailwind CSS':'modern CSS','arthelokyo/astrowind':'DevJillur/beyins',
      'Arthelokyo':'Beyin Software','@arthelokyo':'@DevJillur','https://x.com/arthelokyo':'https://github.com/DevJillur',
      'Astro + modern CSS':'web and software','Astro +':'web development and',
      'Free template for creating websites':'Web and software solutions',
      'Template for creating websites':'Web and software solutions',
      'AstroWind Hero Image':'Beyin Software digital solutions',
      'https://github.com/DevJillur#readme':'https://github.com/DevJillur',
      'https://github.com/DevJillur/tree/main/.agents/skills':'/services/',
      'https://github.com/DevJillur/releases':'/products/',
      'https://github.com/DevJillur/discussions':'/contact/',
      'https://github.com/DevJillur/issues':'/contact/',
      'https://github.com/DevJillur/blob/main/LICENSE.md':'/terms/',
    }.items():s=s.replace(old,new)
    s=s.replace('>Skills for AI agents</a>','>Services</a>').replace('>Releases</a>','>Products</a>').replace('>Discussions</a>','>Contact us</a>').replace('>Report an issue</a>','>Contact us</a>').replace('>License</a>','>Terms</a>')
    s=s.replace('Product Details (or Services)','Products').replace('Features (Anchor Link)','Our work').replace('href="/#features"','href="/work/"').replace('href="/landing/product"','href="/products/"')
    for fragment,target in {'#features':'/services/','#download':'/products/','#about':'/about/','#resume':'/about/','#portfolio':'/work/','#blog':'/blog/'}.items():s=s.replace(f'href="{fragment}"',f'href="{target}"')
    s=re.sub(r'<div class="relative dark:border-slate-800 bg-slate-900.*?</div>\s*','',s,count=1,flags=re.S)
    s=re.sub(r'<script\b(?=[^>]*src="[^"]*ClientRouter[^"]*")[^>]*>\s*</script>','',s,count=1,flags=re.S)
    s=re.sub(r'<meta\b(?=[^>]*name="astro-view-transitions-[^"]*")[^>]*>','',s,count=0,flags=re.S)
    s=re.sub(r' data-astro-transition-persist="[^"]*"','',s)
    s=s.replace('href="../assets/js/contact-form.js"','href="/assets/js/contact-form.js"').replace('src="../assets/js/contact-form.js"','src="/assets/js/contact-form.js"')
    s=re.sub(r'<link rel="stylesheet" href="[^"]*assets/css/beyins.css">','<link rel="stylesheet" href="/assets/css/beyins.css">',s)
    if 'assets/css/beyins.css' not in s:
      s=s.replace('</head>','<link rel="stylesheet" href="/assets/css/beyins.css"></head>',1)
    s=re.sub(r'tailwind css', 'web design', s, flags=re.I)
    s=re.sub(r'<meta\b(?=[^>]*\bname="description")[^>]*>',lambda m: (m.group(0) if not re.search(r'template|astro|web design|demo|tagged|documentation',m.group(0),re.I) else re.sub(r'content="[^"]*"','content="Beyin Software builds full-stack web solutions, WordPress themes and plugins, and Shopify themes and apps in Chuadanga, Bangladesh."',m.group(0))),s,count=1)
    if p == ROOT/'homes/saas/index.html' and 'data-aw-toggle-color-scheme' not in s:
      toggle='<aw-theme-toggle><button class="theme-toggle-missing" type="button" aria-label="Toggle between Dark and Light mode" data-aw-toggle-color-scheme>◐</button></aw-theme-toggle>'
      s=s.replace('</nav>',toggle+'</nav>',1)
    s=re.sub(r'^[ \t]+$', '', s, flags=re.M)
    p.write_text(s)

# Add sitemap URLs for the new product and concept-study routes.
sitemap=ROOT/'sitemap-0.xml';xml=sitemap.read_text(errors='ignore')
for path in ['/work/']+[f'/work/{x[0]}/' for x in cases]+[x[4] for x in products]:
    if BASE+path not in xml:xml=xml.replace('</urlset>',f'<url><loc>{BASE+path}</loc></url></urlset>')
sitemap.write_text(xml)
