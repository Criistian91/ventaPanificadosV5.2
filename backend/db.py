import mysql.connector
from config import DB_CONFIG

def get_connection():
    """Devuelve una conexión a la base de datos MySQL"""
    return mysql.connector.connect(**DB_CONFIG)
