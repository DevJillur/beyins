const fs = require('fs');
const path = require('path');
const { Liquid } = require('liquidjs');
const { marked } = require('marked');
const sanitize = require('sanitize-html');
const { read } = require('./data');
const root = path.join(__dirname, '..');
const theme = path.join(root, 'themes/starter');
const engine = new Liquid({root: [path.join(theme, 'sections'), path.join(theme, 'templates')], extname: '.liquid'});
const markdown = text => sanitize(marked.parse(text || ''), {allowedTags: sanitize.defaults.allowedTags.concat(['img']), allowedAttributes: {...sanitize.defaults.allowedAttributes, img: ['src','alt','title']}});
async function render(template, context) {
  const source = fs.readFileSync(path.join(theme, 'templates', template + '.liquid'), 'utf8');
  const content = await engine.parseAndRender(source, context);
  return engine.parseAndRender(fs.readFileSync(path.join(theme, 'layout/default.liquid'), 'utf8'), {...context, content});
}
async function build(out = path.join(root, 'dist'), data = read()) {
  const posts = data.posts.filter(p => p.status === 'published').sort((a,b) => (b.published_at || '').localeCompare(a.published_at || ''));
  const pages = data.pages.filter(p => p.status === 'published');
  const used = new Set(['blog','assets','404','uploads']);
  for (const item of [...posts, ...pages]) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.slug)) throw new Error(`Invalid slug: ${item.slug}`);
    if (data.pages.includes(item)) { if (used.has(item.slug)) throw new Error(`Reserved or duplicate page slug: ${item.slug}`); used.add(item.slug); }
  }
  if (new Set(posts.map(p => p.slug)).size !== posts.length) throw new Error('Duplicate post slug');
  if (!/^#[0-9a-fA-F]{6}$/.test(data.settings.accent)) throw new Error('Invalid accent color');
  const tmp = out + '-building'; fs.rmSync(tmp,{recursive:true,force:true}); fs.mkdirSync(tmp,{recursive:true});
  const base = {settings:data.settings, posts};
  const output = async (file, template, ctx = {}) => { const target = path.join(tmp,file); fs.mkdirSync(path.dirname(target),{recursive:true}); fs.writeFileSync(target, await render(template,{...base,...ctx})); };
  try {
    await output('index.html','index'); await output('blog/index.html','blog-list'); await output('404.html','404');
    for (const post of posts) await output(`blog/${post.slug}/index.html`,'post',{post,body:markdown(post.body),seo_title:post.seo?.title || post.title,seo_description:post.seo?.description || post.excerpt});
    for (const page of pages) await output(`${page.slug}/index.html`,'page',{page,body:markdown(page.body),seo_title:page.seo?.title || page.title,seo_description:page.seo?.description});
    fs.cpSync(path.join(theme,'assets'),path.join(tmp,'assets'),{recursive:true});
    const uploads = path.join(root,'content/uploads'); if(fs.existsSync(uploads)) fs.cpSync(uploads,path.join(tmp,'uploads'),{recursive:true});
    fs.rmSync(out,{recursive:true,force:true}); fs.renameSync(tmp,out);
  } catch(e) { fs.rmSync(tmp,{recursive:true,force:true}); throw e; }
  return {posts:posts.length,pages:pages.length};
}
if (require.main === module) build().then(result => console.log('Built static site:', result)).catch(e => {console.error(e);process.exitCode=1;});
module.exports = {build, render, markdown};
