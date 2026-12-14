# GPT written



import json
import re

INPUT_FILE = "food.txt"
OUTPUT_FILE = "foods.json"

data = []

with open(INPUT_FILE, "r", encoding="utf-8") as file:
    for line in file:
        line = line.strip()

        if not line:
            continue

        # Match: Thing name [description]
        match = re.fullmatch(r"(.*?)\s*\[(.*)\]", line)

        if match:
            name = match.group(1).strip()
            desc = match.group(2).strip()
        else:
            name = line
            desc = ""

        data.append({
            "name": name,
            "desc": desc,
            "imgurl": ""
        })

with open(OUTPUT_FILE, "w", encoding="utf-8") as file:
    json.dump(data, file, ensure_ascii=False, indent=4)

print(f"Successfully converted {len(data)} entries to {OUTPUT_FILE}")
