import json

INPUT_FILE = "fruits_2.json"
OUTPUT_FILE = "fruits.sql"

def quote(value):
    # Postgres escapes a single quote by doubling it
    return "'" + value.replace("'", "''") + "'" if value else "NULL"

with open(INPUT_FILE, encoding="utf-8") as f:
    fruits = json.load(f)

rows = ",\n".join(
    f"({quote(x['name'])}, {quote(x.get('desc'))}, {quote(x.get('imgurl'))})"
    for x in fruits
)

with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
    f.write("SET client_encoding = 'UTF8';\n"
            "INSERT INTO food (food_name, food_desc, img_url) VALUES\n"
            f"{rows}\nON CONFLICT (food_name) DO NOTHING;\n")