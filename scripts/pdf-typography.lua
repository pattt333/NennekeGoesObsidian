function Pandoc(document)
  local typography = pandoc.RawBlock("typst", [[
#set par(leading: 0.8em, spacing: 1.4em)
#show heading.where(level: 1): set block(above: 2.4em, below: 1em)
#show heading.where(level: 2): set block(above: 2.3em, below: 0.9em)
#show heading.where(level: 3): set block(above: 2em, below: 0.75em)
#show list: set block(above: 0.8em, below: 1em)
#show table: set table(stroke: 0.5pt + luma(150))
#show table.cell: set par(justify: false)
#show figure.where(kind: table): it => block(width: 100%, breakable: true, above: 2em, below: 1.2em, inset: (left: -1.175cm, right: -1.175cm))[
  #set block(breakable: true)
  #it
]
]])
  table.insert(document.blocks, 1, typography)
  return document
end
