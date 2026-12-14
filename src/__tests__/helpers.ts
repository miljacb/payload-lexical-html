import type { SerializedEditorState, SerializedLexicalNode } from '../types.js'

export function textNode(text: string, format = 0): SerializedLexicalNode {
  return {
    type: 'text',
    detail: 0,
    format,
    mode: 'normal',
    style: '',
    text,
    version: 1,
  }
}

export function paragraphNode(
  children: SerializedLexicalNode[],
  format: string | number = '',
): SerializedLexicalNode {
  return {
    type: 'paragraph',
    children,
    direction: 'ltr',
    format,
    indent: 0,
    textFormat: 0,
    version: 1,
  }
}

export function headingNode(
  children: SerializedLexicalNode[],
  tag = 'h1',
): SerializedLexicalNode {
  return {
    type: 'heading',
    children,
    direction: 'ltr',
    format: '',
    indent: 0,
    textFormat: 0,
    tag,
    version: 1,
  }
}

export function linebreakNode(): SerializedLexicalNode {
  return { type: 'linebreak', version: 1 }
}

export function tabNode(): SerializedLexicalNode {
  return {
    type: 'tab',
    detail: 0,
    format: 0,
    mode: 'normal',
    style: '',
    text: '',
    version: 1,
  }
}

export function listItemNode(children: SerializedLexicalNode[]): SerializedLexicalNode {
  return {
    type: 'listitem',
    children,
    checked: false,
    direction: 'ltr',
    format: '',
    indent: 0,
    value: 0,
    version: 1,
  }
}

export function listNode(children: SerializedLexicalNode[]): SerializedLexicalNode {
  return {
    type: 'list',
    children,
    direction: 'ltr',
    format: '',
    indent: 0,
    listType: 'bullet',
    start: 0,
    tag: 'ul',
    version: 1,
  }
}

export function tableCellNode(children: SerializedLexicalNode[]): SerializedLexicalNode {
  return {
    type: 'tablecell',
    children,
    direction: 'ltr',
    format: '',
    indent: 0,
    headerState: 0,
    version: 1,
  }
}

export function tableRowNode(children: SerializedLexicalNode[]): SerializedLexicalNode {
  return {
    type: 'tablerow',
    children,
    direction: 'ltr',
    format: '',
    indent: 0,
    version: 1,
  }
}

export function tableNode(children: SerializedLexicalNode[]): SerializedLexicalNode {
  return {
    type: 'table',
    children,
    direction: 'ltr',
    format: '',
    indent: 0,
    version: 1,
  }
}

export function linkNode(
  children: SerializedLexicalNode[],
  url: string,
  opts?: { newTab?: boolean; linkType?: string },
): SerializedLexicalNode {
  return {
    type: 'link',
    children,
    fields: {
      url,
      newTab: opts?.newTab ?? false,
      linkType: opts?.linkType ?? 'custom',
    },
    version: 1,
  }
}

export function rootNode(nodes: SerializedLexicalNode[]): SerializedEditorState {
  return {
    root: {
      type: 'root',
      children: nodes,
      direction: 'ltr',
      format: '',
      indent: 0,
      version: 1,
    },
  }
}
