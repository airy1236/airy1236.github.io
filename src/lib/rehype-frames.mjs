/**
 * Wraps code blocks and standalone images in the manuscript frame defined by
 * ui-spec-v2 §5.1–5.2. Runs at build time so the result works without JS.
 */

const pad = (n) => String(n).padStart(2, '0');
const el = (tagName, properties = {}, children = []) => ({ type: 'element', tagName, properties, children });
const txt = (value) => ({ type: 'text', value: String(value) });

function classList(node) {
  const value = node?.properties?.className;
  return Array.isArray(value) ? value : typeof value === 'string' ? value.split(/\s+/) : [];
}

export default function rehypeFrames() {
  return (tree) => {
    let code = 0;
    let figure = 0;
    let firstFigure = true;

    const walk = (node) => {
      if (!node || !Array.isArray(node.children)) return;
      const next = [];
      for (const child of node.children) {
        if (child.type === 'element' && child.tagName === 'pre') {
          code += 1;
          const label = `CODE ${pad(code)}`;
          const codeEl = child.children?.find((item) => item.type === 'element' && item.tagName === 'code');
          const classes = classList(codeEl);
          const langClass = classes.find((item) => item.startsWith('language-'));
          const lang = (child.properties?.['data-language'] || langClass?.replace('language-', '') || '').toString();
          const lineNodes = (codeEl?.children || []).filter(
            (item) => item.type === 'element' && classList(item).includes('line')
          );
          const lineCount = lineNodes.length || (codeEl ? String(codeEl.children?.map((c) => c.value || '').join('')).split('\n').length : 0);

          lineNodes.forEach((line, index) => {
            line.properties = line.properties || {};
            line.properties['data-line'] = String(index + 1);
          });

          next.push(
            el(
              'figure',
              {
                className: ['frame', 'frame-code'],
                'data-fence': 'code',
                'data-fence-state': 'ready',
                role: 'group',
                'aria-label': label
              },
              [
                el('span', { className: ['frame-tag'], 'aria-hidden': 'true' }, [txt(label)]),
                el('div', { className: ['code-head'] }, [
                  el('span', { className: ['code-lang'] }, [txt(lang ? lang.toUpperCase() : 'CODE')]),
                  el('button', { className: ['code-copy'], type: 'button', 'aria-label': 'Copy code' }, [txt('Copy')])
                ]),
                el(
                  'div',
                  {
                    className: ['code-body'],
                    tabindex: '0',
                    role: 'region',
                    'aria-label': 'Code, scrollable horizontally'
                  },
                  [child]
                ),
                el('div', { className: ['frame-foot'] }, [
                  el('span', { className: ['src'] }, [txt('Source: excerpt')]),
                  el('span', {}, [txt(`${lineCount} lines`)])
                ])
              ]
            )
          );
          continue;
        }

        if (
          child.type === 'element' &&
          child.tagName === 'p' &&
          child.children.length === 1 &&
          child.children[0].type === 'element' &&
          child.children[0].tagName === 'img'
        ) {
          figure += 1;
          const img = child.children[0];
          const label = `FIGURE ${pad(figure)}`;
          const caption = img.properties?.title || img.properties?.alt || '';
          const src = img.properties?.src || '';
          if (img.properties) delete img.properties.title;
          img.properties = img.properties || {};
          img.properties.loading = firstFigure ? 'eager' : 'lazy';
          img.properties.decoding = 'async';
          if (firstFigure) img.properties.fetchpriority = 'high';
          firstFigure = false;

          next.push(
            el(
              'figure',
              {
                className: ['frame', 'frame-figure'],
                'data-fence': 'figure',
                'data-fence-state': 'ready',
                role: 'group',
                'aria-label': label
              },
              [
                el('span', { className: ['frame-tag'], 'aria-hidden': 'true' }, [txt(label)]),
                el('div', { className: ['frame-canvas'] }, [img]),
                ...(caption ? [el('div', { className: ['frame-cap'] }, [txt(caption)])] : []),
                el('div', { className: ['frame-foot'] }, [
                  el('span', { className: ['src'] }, [txt('Figure by —')]),
                  src
                    ? el('a', { href: src, target: '_blank', rel: 'noopener noreferrer' }, [
                        txt('Open full size ↗')
                      ])
                    : el('span', {}, [])
                ])
              ]
            )
          );
          continue;
        }

        walk(child);
        next.push(child);
      }
      node.children = next;
    };

    walk(tree);
  };
}
