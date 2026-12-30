local expected = {"Waffenname", "K", "TP", "RW", "WM", "Härte", "Eigenschaften"}
local widths = {0.22, 0.06, 0.10, 0.06, 0.08, 0.08, 0.40}

function Link(link)
  if link.target == "Waffen_nach_Talent.md" then
    link.target = "#waffen-nach-talent"
    return link
  end
end

local function weapon_table(tbl)
  local row = tbl.head.rows[1]
  if not row or #row.cells ~= #expected then return false end
  for i, cell in ipairs(row.cells) do
    if pandoc.utils.stringify(cell.contents):gsub("%s+", " "):match("^%s*(.-)%s*$") ~= expected[i] then return false end
  end
  return true
end

local function separate_links(inlines)
  local result = pandoc.List()
  for i, inline in ipairs(inlines) do
    result:insert(inline)
    local next_inline = inlines[i + 1]
    if inline.t == "Str" and inline.text:match(",$") and next_inline and next_inline.t == "Link" then
      result:insert(pandoc.Space())
    end
  end
  return result
end

function Table(tbl)
  if not weapon_table(tbl) then return nil end
  for i, spec in ipairs(tbl.colspecs) do
    tbl.colspecs[i] = {(i == 1 or i == #widths) and "AlignLeft" or spec[1], widths[i]}
  end
  return tbl:walk({ Inlines = separate_links })
end
