from flask import Flask, jsonify
import psycopg2, os

app = Flask(__name__)

def get_db():
    return psycopg2.connect(
        host=os.getenv("DB_HOST", "user-db"),
        database=os.getenv("DB_NAME", "users"),
        user=os.getenv("DB_USER", "postgres"),
        password=os.getenv("DB_PASS", "secret")
    )

def init_db():
    conn = get_db()
    cur = conn.cursor()
    cur.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id SERIAL PRIMARY KEY,
            name TEXT NOT NULL
        );
    """)
    cur.execute("SELECT COUNT(*) FROM users;")
    if cur.fetchone()[0] == 0:
        cur.execute(
            "INSERT INTO users (name) VALUES (%s), (%s), (%s);",
            ("Alice", "Bob", "Charlie")
        )
    conn.commit()
    cur.close()
    conn.close()

@app.route("/users")
def get_users():
    try:
        conn = get_db()
        cur = conn.cursor()
        cur.execute("SELECT id, name FROM users ORDER BY id;")
        rows = cur.fetchall()
        cur.close()
        conn.close()
        return jsonify([{"id": r[0], "name": r[1]} for r in rows])
    except Exception as exc:
        return jsonify({"status": "error", "message": str(exc)}), 503

@app.route("/health")
def health():
    return jsonify({"status": "ok"})

if __name__ == "__main__":
    try:
        init_db()
    except Exception as exc:
        # Service can still start; /users will report DB errors explicitly.
        print(f"Database init skipped: {exc}")
    app.run(host="0.0.0.0", port=5001)