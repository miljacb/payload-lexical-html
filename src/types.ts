/**
 * Minimal Lexical / Payload node shapes used by the converters.
 * Intentionally decoupled from `lexical` and `@payloadcms/richtext-lexical` packages.
 */

export type SerializedLexicalNode = {
  type: string
  version?: number
  format?: number | string
  indent?: number
  direction?: string | null
  children?: SerializedLexicalNode[]
  [key: string]: unknown
}

export type SerializedEditorState = {
  root: SerializedLexicalNode & {
    type: 'root' | string
    children: SerializedLexicalNode[]
  }
}

export type SerializedLexicalNodeWithParent = SerializedLexicalNode & {
  parent?: SerializedLexicalNodeWithParent
}

export type HTMLConverterArgs<T extends SerializedLexicalNode = SerializedLexicalNode> = {
  childIndex: number
  converters: HTMLConverters
  node: T
  nodesToHTML: (args: {
    converters?: HTMLConverters
    disableIndent?: boolean | string[]
    disableTextAlign?: boolean | string[]
    nodes: SerializedLexicalNode[]
    parent?: SerializedLexicalNodeWithParent
  }) => string[]
  parent: SerializedLexicalNodeWithParent
  providedCSSString: string
  providedStyleTag: string
}

export type HTMLConverter<T extends SerializedLexicalNode = SerializedLexicalNode> =
  | ((args: HTMLConverterArgs<T>) => string)
  | string

export type HTMLConverters = {
  [key: string]: HTMLConverter | Record<string, HTMLConverter> | undefined
  blocks?: Record<string, HTMLConverter>
  inlineBlocks?: Record<string, HTMLConverter>
  unknown?: HTMLConverter
}

export type HTMLConvertersFunction = (args: {
  defaultConverters: HTMLConverters
}) => HTMLConverters

export type PlaintextConverterArgs<T extends SerializedLexicalNode = SerializedLexicalNode> = {
  childIndex: number
  converters: PlaintextConverters
  node: T
  nodesToPlaintext: (args: {
    converters?: PlaintextConverters
    nodes: SerializedLexicalNode[]
    parent?: SerializedLexicalNodeWithParent
  }) => string[]
  parent: SerializedLexicalNodeWithParent
}

export type PlaintextConverter<T extends SerializedLexicalNode = SerializedLexicalNode> =
  | ((args: PlaintextConverterArgs<T>) => string)
  | string

export type PlaintextConverters = {
  [key: string]: PlaintextConverter | Record<string, PlaintextConverter> | undefined
  blocks?: Record<string, PlaintextConverter>
  inlineBlocks?: Record<string, PlaintextConverter>
}
