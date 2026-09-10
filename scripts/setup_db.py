import psycopg2

conn = psycopg2.connect(
    "host=localhost dbname=test user=postgres password=secretkey",
)
conn.autocommit = True
cur = conn.cursor()
cur.execute("CREATE DATABASE socialmediafast")
