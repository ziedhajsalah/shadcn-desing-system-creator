import ts from "typescript"

/** Replaces the text between two positions. */
export interface TextEdit {
  readonly start: number
  readonly end: number
  readonly text: string
}

/** One string literal that holds classes, and where it is in the file. */
export interface ClassLiteral {
  readonly text: string
  readonly start: number
  readonly end: number
  /** Where the next argument starts. Cut to here to remove this one. */
  readonly nextStart: number
  /**
   * What the text is part of. Code can take its place in an "expression" as it
   * is, and in an "attribute" with braces around it.
   */
  readonly place: "attribute" | "expression" | "cva"
}

/**
 * The literals that style one element together, such as all string arguments of
 * one `cn()` call. In `cva()`, the base and each option count as one each.
 */
export type ClassSlot = ReadonlyArray<ClassLiteral>

/**
 * Finds every place where a component sets classes, in source order. Throws on
 * any form that shadcn's `transformStyle` would not handle or that this script
 * could misread.
 */
export function findClassSlots(
  fileName: string,
  source: string
): Array<ClassSlot> {
  const file = parse(fileName, source)
  const slots: Array<ClassSlot> = []
  const found = new Set<ts.Node>()

  function addSlot(
    literals: ReadonlyArray<ts.StringLiteral>,
    place: ClassLiteral["place"]
  ) {
    if (literals.length === 0) return
    literals.forEach((literal) => found.add(literal))
    slots.push(literals.map((literal) => toClassLiteral(literal, place, file)))
  }

  function readClassName(value: ts.Expression) {
    if (ts.isIdentifier(value)) return
    if (ts.isStringLiteral(value)) {
      const isAttribute = ts.isJsxAttribute(value.parent)
      return addSlot([value], isAttribute ? "attribute" : "expression")
    }
    if (!isCallTo("cn", value)) throw unexpected(value, "className value")
    for (const [index, argument] of value.arguments.entries()) {
      if (
        !ts.isStringLiteral(argument) &&
        !ts.isIdentifier(argument) &&
        !ts.isCallExpression(argument)
      ) {
        throw unexpected(argument, "argument of cn()")
      }
      // shadcn puts the classes of a rule in front of the first argument,
      // wherever the name is.
      if (index > 0 && hasName(argument)) {
        throw unexpected(argument, "place for a cn-* name")
      }
    }
    addSlot(value.arguments.filter(ts.isStringLiteral), "expression")
  }

  function readCva(call: ts.CallExpression) {
    const [base, options] = call.arguments
    if (!base) throw unexpected(call, "call")
    addSlot([expectString(base)], "cva")
    if (!options) return
    for (const [name, value] of readProperties(options)) {
      if (name === "defaultVariants") continue
      if (name !== "variants") throw unexpected(value, "option of cva()")
      for (const [, choices] of readProperties(value)) {
        for (const [, classes] of readProperties(choices)) {
          addSlot([expectString(classes)], "cva")
        }
      }
    }
  }

  function visit(node: ts.Node) {
    if (isCallTo("cva", node)) {
      readCva(node)
    } else if (
      ts.isJsxAttribute(node) &&
      node.name.getText(file) === "className"
    ) {
      const value = node.initializer
      if (value && ts.isStringLiteral(value)) readClassName(value)
      else if (value && ts.isJsxExpression(value) && value.expression) {
        readClassName(value.expression)
      } else throw unexpected(node, "className value")
    } else if (
      ts.isPropertyAssignment(node) &&
      node.name.getText(file) === "className"
    ) {
      readClassName(node.initializer)
    } else if (hasName(node) && !found.has(node)) {
      throw unexpected(node, "place for a cn-* name")
    }
    ts.forEachChild(node, visit)
  }

  visit(file)
  return slots
}

/** Points every import of another file at the path `resolve` returns. */
export function rewriteImports(
  fileName: string,
  source: string,
  resolve: (specifier: string) => string
): string {
  const file = parse(fileName, source)
  const edits = file.statements
    .filter(ts.isImportDeclaration)
    .map(({ moduleSpecifier }) => {
      const { text } = expectString(moduleSpecifier)
      return {
        start: moduleSpecifier.getStart(file),
        end: moduleSpecifier.getEnd(),
        text: JSON.stringify(resolve(text)),
      }
    })
  return applyEdits(source, edits)
}

export function removeImports(fileName: string, source: string): string {
  const edits = parse(fileName, source)
    .statements.filter(ts.isImportDeclaration)
    .map((node) => ({ start: node.getStart(), end: node.getEnd(), text: "" }))
  return applyEdits(source, edits)
}

/** Adds an import after the others, below a "use client" at the top. */
export function addImport(
  fileName: string,
  source: string,
  statement: string
): string {
  const last = parse(fileName, source)
    .statements.filter(ts.isImportDeclaration)
    .at(-1)
  if (!last) throw new Error(`${fileName}: expected an import`)
  const end = last.getEnd()
  return applyEdits(source, [{ start: end, end, text: `\n${statement}` }])
}

/**
 * Reads the value of a constant without running the file. Only plain data is
 * accepted: objects, arrays, strings, numbers and booleans.
 */
export function readConstant(
  fileName: string,
  source: string,
  name: string
): unknown {
  const declaration = parse(fileName, source)
    .statements.filter(ts.isVariableStatement)
    .flatMap((statement) => [...statement.declarationList.declarations])
    .find((candidate) => candidate.name.getText() === name)
  if (!declaration?.initializer) {
    throw new Error(`${fileName}: expected a constant called ${name}`)
  }
  return readData(declaration.initializer)
}

export function applyEdits(
  source: string,
  edits: ReadonlyArray<TextEdit>
): string {
  // From the end, so that earlier positions stay correct.
  return [...edits]
    .sort((a, b) => b.start - a.start)
    .reduce(
      (text, edit) =>
        text.slice(0, edit.start) + edit.text + text.slice(edit.end),
      source
    )
}

function parse(fileName: string, source: string): ts.SourceFile {
  return ts.createSourceFile(
    fileName,
    source,
    ts.ScriptTarget.Latest,
    true,
    fileName.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS
  )
}

function readData(node: ts.Expression): unknown {
  if (ts.isAsExpression(node) || ts.isSatisfiesExpression(node)) {
    return readData(node.expression)
  }
  if (ts.isStringLiteral(node)) return node.text
  if (ts.isNumericLiteral(node)) return Number(node.text)
  if (node.kind === ts.SyntaxKind.TrueKeyword) return true
  if (node.kind === ts.SyntaxKind.FalseKeyword) return false
  if (ts.isArrayLiteralExpression(node)) return node.elements.map(readData)
  return Object.fromEntries(
    readProperties(node).map(([name, value]) => [name, readData(value)])
  )
}

function readProperties(node: ts.Node): Array<[string, ts.Expression]> {
  if (!ts.isObjectLiteralExpression(node)) throw unexpected(node, "object")
  return node.properties.map((property) => {
    if (
      !ts.isPropertyAssignment(property) ||
      !(ts.isIdentifier(property.name) || ts.isStringLiteral(property.name))
    ) {
      throw unexpected(property, "property")
    }
    return [property.name.text, property.initializer]
  })
}

function toClassLiteral(
  literal: ts.StringLiteral,
  place: ClassLiteral["place"],
  file: ts.SourceFile
): ClassLiteral {
  const siblings = ts.isCallExpression(literal.parent)
    ? literal.parent.arguments
    : undefined
  const next = siblings?.[siblings.indexOf(literal) + 1]
  return {
    start: literal.getStart(file),
    end: literal.getEnd(),
    nextStart: next?.getStart(file) ?? literal.getEnd(),
    text: literal.text,
    place,
  }
}

function expectString(node: ts.Node): ts.StringLiteral {
  if (ts.isStringLiteral(node)) return node
  throw unexpected(node, "string")
}

function isCallTo(name: string, node: ts.Node): node is ts.CallExpression {
  return (
    ts.isCallExpression(node) &&
    ts.isIdentifier(node.expression) &&
    node.expression.text === name
  )
}

/** Whether a text has a `cn-*` name. */
function hasName(node: ts.Node): boolean {
  return isText(node) && /\bcn-/.test(node.text)
}

function isText(node: ts.Node): node is ts.LiteralLikeNode {
  return (
    ts.isStringLiteralLike(node) ||
    ts.isTemplateHead(node) ||
    ts.isTemplateMiddleOrTemplateTail(node)
  )
}

function unexpected(node: ts.Node, expected: string): Error {
  const file = node.getSourceFile()
  const { line } = file.getLineAndCharacterOfPosition(node.getStart(file))
  return new Error(
    `${file.fileName}:${line + 1}: unrecognised ${expected}: ${node.getText(file)}`
  )
}
