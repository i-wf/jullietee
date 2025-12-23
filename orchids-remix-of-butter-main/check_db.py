import sqlite3
import json

def check_schema():
    conn = sqlite3.connect('local.db')
    cursor = conn.cursor()
    cursor.execute("PRAGMA table_info(users)")
    columns = cursor.fetchall()
    conn.close()
    return columns

if __name__ == "__main__":
    print(json.dumps(check_schema()))
