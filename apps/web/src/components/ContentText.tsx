import {Children, cloneElement, isValidElement, type HTMLAttributes, type ReactNode} from 'react';
import Markdown, {defaultUrlTransform, type Components} from 'react-markdown';
import MathFraction from './MathFraction';
import MathText from './MathText';

// Keep links local to the current site or use explicit web/mail URLs.
export function contentUrl(url: string) {
  const safe = defaultUrlTransform(url);
  if (/^[\\/]{2}|\\/.test(safe)) return '';
  if (/^[a-z][a-z\d+.-]*:/i.test(safe) && !/^(https?:|mailto:)/i.test(safe)) return '';
  return safe;
}

function mathNodes(children: ReactNode): ReactNode {
  return Children.map(children, child => {
    if (typeof child === 'string') return child.split(/(\d+\/\d+)/g).map((part, i) => {
      const fraction = part.match(/^(\d+)\/(\d+)$/);
      return fraction ? <MathFraction key={i} n={fraction[1]} d={fraction[2]}/> : <MathText key={i} text={part}/>;
    });
    if (isValidElement<{children?: ReactNode}>(child)) return cloneElement(child, {}, mathNodes(child.props.children));
    return child;
  });
}

function components(math: boolean, inline: boolean): Components {
  const render = (children: ReactNode) => math ? mathNodes(children) : children;
  return {
    p: ({children}) => inline ? <>{render(children)}</> : <p>{render(children)}</p>,
    strong: ({children}) => <strong>{render(children)}</strong>,
    em: ({children}) => <em>{render(children)}</em>,
    a: ({href, children}) => href ? <a href={href}>{render(children)}</a> : <>{render(children)}</>,
    li: ({children}) => <li>{render(children)}</li>,
  };
}

const blockElements = ['p', 'strong', 'em', 'a', 'ul', 'ol', 'li', 'br'];
const inlineElements = ['p', 'strong', 'em', 'a', 'br'];
const hasMarkdown = (text: string) => /[\n*_[\]<>`#]/.test(text) || /^\s*(?:[-+]|\d+[.)])\s/.test(text);

/** Inline labels cannot contain list blocks. Full prose uses ContentParagraph. */
export function ContentInline({text, math = false, links = true}: {text: string; math?: boolean; links?: boolean}) {
  if (!hasMarkdown(text)) return <>{math ? mathNodes(text) : text}</>;
  return <Markdown allowedElements={links ? inlineElements : inlineElements.filter(tag => tag !== 'a')}
    unwrapDisallowed urlTransform={contentUrl} components={components(math, true)}>{text}</Markdown>;
}

export function ContentLabel({children, links = true}: {children: ReactNode; links?: boolean}) {
  return <>{Children.map(children, child => typeof child === 'string' ? <ContentInline text={child} links={links}/> : child)}</>;
}

function inlineChildren(children: ReactNode, links = true): ReactNode {
  return Children.map(children, child => {
    if (typeof child === 'string') return <ContentInline text={child} links={links}/>;
    if (isValidElement<{children?: ReactNode}>(child) && typeof child.type === 'string' && !['a', 'code', 'svg'].includes(child.type)) {
      return cloneElement(child, {}, inlineChildren(child.props.children, links));
    }
    return child;
  });
}

/** A paragraph for ordinary text; a block container when Markdown needs lists/paragraphs. */
export default function ContentParagraph({children, math = false, compact = false, links = true, className, ...props}: HTMLAttributes<HTMLElement> & {math?: boolean; compact?: boolean; links?: boolean}) {
  if (compact) return <p className={className} {...props}>{typeof children === 'string' ? <ContentInline text={children} math={math} links={false}/> : inlineChildren(children, false)}</p>;
  if (typeof children !== 'string') return <p className={className} {...props}>{inlineChildren(children)}</p>;
  if (!hasMarkdown(children)) return <p className={className} {...props}>{math ? mathNodes(children) : children}</p>;
  return <div className={['content-markdown', className].filter(Boolean).join(' ')} {...props}>
    <Markdown allowedElements={links ? blockElements : blockElements.filter(tag => tag !== 'a')} unwrapDisallowed urlTransform={contentUrl}
      components={components(math, false)}>{children}</Markdown>
  </div>;
}
