function RawBlock(block)
  if block.format ~= "html" or not block.text:lower():match("^%s*<table[%s>]") then return nil end
  local parsed = pandoc.read(block.text, "html")
  local found = false
  for _, item in ipairs(parsed.blocks) do
    if item.t == "Table" then found = true; break end
  end
  if not found then error("HTML-Tabelle konnte nicht als Tabelle eingelesen werden") end
  return parsed.blocks
end
