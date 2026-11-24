import sqlite3

con = sqlite3.connect("foodstore.db")
for (tabla,) in con.execute("SELECT name FROM sqlite_master WHERE type='table'"):
    columnas = [col[1] for col in con.execute(f"PRAGMA table_info({tabla})")]
    print(f"{tabla}: {columnas}")