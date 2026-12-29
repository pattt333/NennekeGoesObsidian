function Div(div)
  if not div.classes:includes("pdf-design-principles") then return nil end
  local result = pandoc.List({pandoc.RawBlock("typst", [[#block(width: 100%, breakable: true, fill: rgb("#f1f3f5"), inset: 12pt, radius: 3pt)[
#set block(breakable: true)]])})
  for _, block in ipairs(div.content) do
    if block.t == "Header" then
      result:insert(pandoc.Para({pandoc.Strong(block.content)}))
    elseif block.t == "BlockQuote" then
      result:extend(block.content)
    else
      result:insert(block)
    end
  end
  result:insert(pandoc.RawBlock("typst", "]"))
  return result
end

local function keep_short_row(row)
  for _, cell in ipairs(row.cells) do
    if cell.row_span ~= 1 or #pandoc.utils.stringify(cell.contents) > 300 then return end
  end
  for _, cell in ipairs(row.cells) do
    if #cell.contents > 0 then
      cell.contents:insert(1, pandoc.RawBlock("typst", "#block(breakable: false)["))
      cell.contents:insert(pandoc.RawBlock("typst", "]"))
    end
  end
end

function Table(tbl)
  for _, body in ipairs(tbl.bodies) do
    for _, row in ipairs(body.body) do keep_short_row(row) end
  end
  return tbl
end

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
