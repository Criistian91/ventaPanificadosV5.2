# from flask import Flask, jsonify, request, send_from_directory
# from flask_cors import CORS  # Permitir peticiones desde el frontend
# from db import get_connection
# from datetime import datetime, date, timedelta
# import os

# # ==========================================================
# # API DE VENTA DE PANIFICADOS V5
# # ==========================================================
# # Funcionalidades:
# # - API REST con Flask
# # - CRUD de productos (ABM)
# # - Configuración de turnos (mañana, tarde, fuera de horario)
# # - Registro de ventas y devoluciones
# # - Cálculo de totales en tiempo real
# # - Conexión a MySQL
# # ==========================================================

# app = Flask(__name__)
# CORS(app)  # Habilitamos CORS para todas las rutas


# # ==========================================================
# # ENDPOINT DE PRUEBA
# # ==========================================================
# @app.route("/ping")
# def ping():
#     return jsonify({"mensaje": "API de Panificados funcionando 🚀"})


# # ==========================================================
# # CRUD DE PRODUCTOS
# # ==========================================================
# @app.route("/productos", methods=["GET"])
# def get_productos():
#     """Obtener todos los productos"""
#     conn = get_connection()
#     cursor = conn.cursor(dictionary=True)
#     cursor.execute("SELECT * FROM productos")
#     productos = cursor.fetchall()
#     cursor.close()
#     conn.close()
#     return jsonify(productos)


# @app.route("/productos", methods=["POST"])
# def add_producto():
#     """Agregar un nuevo producto"""
#     data = request.get_json()
#     conn = get_connection()
#     cursor = conn.cursor()

#     cursor.execute(
#         """
#         INSERT INTO productos (nombre, precio_costo, precio_venta, cantidad, categoria)
#         VALUES (%s, %s, %s, %s, %s)
#         """,
#         (
#             data["nombre"],
#             data["precio_costo"],
#             data["precio_venta"],
#             data["cantidad"],
#             data.get("categoria")
#         )
#     )

#     conn.commit()
#     cursor.close()
#     conn.close()
#     return jsonify({"mensaje": "Producto agregado"}), 201


# @app.route("/productos/<int:producto_id>", methods=["PUT"])
# def update_producto(producto_id):
#     """Actualizar un producto existente"""
#     data = request.get_json()
#     conn = get_connection()
#     cursor = conn.cursor()

#     cursor.execute(
#         """
#         UPDATE productos
#         SET nombre=%s, precio_costo=%s, precio_venta=%s, cantidad=%s, categoria=%s
#         WHERE id=%s
#         """,
#         (
#             data["nombre"],
#             data["precio_costo"],
#             data["precio_venta"],
#             data["cantidad"],
#             data.get("categoria"),
#             producto_id
#         )
#     )

#     conn.commit()
#     cursor.close()
#     conn.close()
#     return jsonify({"mensaje": "Producto actualizado"})


# @app.route("/productos/<int:producto_id>", methods=["DELETE"])
# def delete_producto(producto_id):
#     """Eliminar un producto"""
#     conn = get_connection()
#     cursor = conn.cursor()
#     cursor.execute("DELETE FROM productos WHERE id=%s", (producto_id,))
#     conn.commit()
#     cursor.close()
#     conn.close()
#     return jsonify({"mensaje": "Producto eliminado"})


# # ==========================================================
# # TURNOS
# # ==========================================================
# def obtener_turno_actual():
#     """Devuelve el turno según la hora actual"""
#     conn = get_connection()
#     cursor = conn.cursor(dictionary=True)

#     hora_actual = datetime.now().time()  # hora actual del sistema
#     cursor.execute("SELECT * FROM turnos")
#     turnos = cursor.fetchall()

#     cursor.close()
#     conn.close()

#     for turno in turnos:
#         # Normalizar hora_inicio
#         if isinstance(turno["hora_inicio"], timedelta):
#             hora_inicio = (datetime.min + turno["hora_inicio"]).time()
#         else:
#             hora_inicio = turno["hora_inicio"]

#         # Normalizar hora_fin
#         if isinstance(turno["hora_fin"], timedelta):
#             hora_fin = (datetime.min + turno["hora_fin"]).time()
#         else:
#             hora_fin = turno["hora_fin"]

#         # Comparar con la hora actual
#         if hora_inicio <= hora_actual <= hora_fin:
#             return turno["nombre"]

#     # Si no entra en ningún rango, es fuera de horario
#     return "fuera de horario"


# @app.route("/turnos", methods=["GET"])
# def get_turnos():
#     """Obtener configuración de turnos"""
#     conn = get_connection()
#     cursor = conn.cursor(dictionary=True)
#     cursor.execute("SELECT * FROM turnos")
#     turnos = cursor.fetchall()
#     cursor.close()
#     conn.close()

#     # Convertir campos TIME a str
#     for t in turnos:
#         if isinstance(t["hora_inicio"], (datetime, timedelta)):
#             t["hora_inicio"] = str(t["hora_inicio"])
#         if isinstance(t["hora_fin"], (datetime, timedelta)):
#             t["hora_fin"] = str(t["hora_fin"])

#     return jsonify(turnos)


# @app.route("/turnos", methods=["PUT"])
# def update_turnos():
#     """Actualizar configuración de turnos"""
#     data = request.get_json()
#     conn = get_connection()
#     cursor = conn.cursor()

#     cursor.execute("UPDATE turnos SET hora_inicio=%s, hora_fin=%s WHERE nombre='mañana'",
#                    (data["mañana"]["inicio"], data["mañana"]["fin"]))
#     cursor.execute("UPDATE turnos SET hora_inicio=%s, hora_fin=%s WHERE nombre='tarde'",
#                    (data["tarde"]["inicio"], data["tarde"]["fin"]))

#     conn.commit()
#     cursor.close()
#     conn.close()
#     return jsonify({"mensaje": "Turnos actualizados"})


# # # ==========================================================
# # # VENTAS Y DEVOLUCIONES
# # # ==========================================================
# # @app.route("/ventas", methods=["POST"])
# # def registrar_venta():
# #     """Registrar una venta"""
# #     data = request.get_json()
# #     conn = get_connection()
# #     cursor = conn.cursor()

# #     turno = obtener_turno_actual()
# #     hora_actual = datetime.now().time()

# #     cursor.execute("""
# #         INSERT INTO ventas (producto_id, cantidad, turno, fecha, hora, precio_costo, precio_venta, tipo)
# #         VALUES (%s,%s,%s,%s,%s,%s,%s,'venta')
# #     """, (data["producto_id"], data["cantidad"], turno, date.today(), hora_actual,
# #           data["precio_costo"], data["precio_venta"]))

# #     cursor.execute("UPDATE productos SET cantidad = cantidad - %s WHERE id=%s",
# #                    (data["cantidad"], data["producto_id"]))

# #     conn.commit()
# #     cursor.close()
# #     conn.close()
# #     return jsonify({"mensaje": "Venta registrada", "turno": turno})


# # @app.route("/devoluciones", methods=["POST"])
# # def registrar_devolucion():
# #     """Registrar una devolución"""
# #     data = request.get_json()
# #     conn = get_connection()
# #     cursor = conn.cursor()

# #     turno = obtener_turno_actual()
# #     hora_actual = datetime.now().time()

# #     cursor.execute("""
# #         INSERT INTO ventas (producto_id, cantidad, turno, fecha, hora, precio_costo, precio_venta, tipo)
# #         VALUES (%s,%s,%s,%s,%s,%s,%s,'devolucion')
# #     """, (data["producto_id"], data["cantidad"], turno, date.today(), hora_actual,
# #           data["precio_costo"], data["precio_venta"]))

# #     cursor.execute("UPDATE productos SET cantidad = cantidad + %s WHERE id=%s",
# #                    (data["cantidad"], data["producto_id"]))

# #     conn.commit()
# #     cursor.close()
# #     conn.close()
# #     return jsonify({"mensaje": "Devolución registrada", "turno": turno})







# # ==========================================================
# # VENTAS Y DEVOLUCIONES
# # ==========================================================
# @app.route("/ventas", methods=["POST"])
# def registrar_venta():
#     """Registrar una venta con control de stock"""
#     data = request.get_json()
#     conn = get_connection()
#     cursor = conn.cursor(dictionary=True)

#     # Obtener stock actual
#     cursor.execute("SELECT cantidad, precio_costo, precio_venta FROM productos WHERE id=%s", (data["producto_id"],))
#     producto = cursor.fetchone()
#     if not producto:
#         return jsonify({"error": "Producto no encontrado"}), 404

#     if data["cantidad"] > producto["cantidad"]:
#         return jsonify({"error": "Stock insuficiente"}), 400

#     turno = obtener_turno_actual()
#     hora_actual = datetime.now().time()

#     # Insertar la venta
#     cursor.execute("""
#         INSERT INTO ventas (producto_id, cantidad, turno, fecha, hora, precio_costo, precio_venta, tipo)
#         VALUES (%s,%s,%s,%s,%s,%s,%s,'venta')
#     """, (data["producto_id"], data["cantidad"], turno, date.today(), hora_actual,
#           producto["precio_costo"], producto["precio_venta"]))

#     # Descontar stock
#     cursor.execute("UPDATE productos SET cantidad = cantidad - %s WHERE id=%s",
#                    (data["cantidad"], data["producto_id"]))

#     conn.commit()
#     cursor.close()
#     conn.close()
#     return jsonify({"mensaje": "Venta registrada", "turno": turno})


# @app.route("/devoluciones", methods=["POST"])
# def registrar_devolucion():
#     """Registrar una devolución con control"""
#     data = request.get_json()
#     conn = get_connection()
#     cursor = conn.cursor(dictionary=True)

#     # Obtener total vendido de ese producto
#     cursor.execute("""
#         SELECT SUM(cantidad) as total_vendido
#         FROM ventas
#         WHERE producto_id=%s AND tipo='venta'
#     """, (data["producto_id"],))
#     vendido = cursor.fetchone()["total_vendido"] or 0

#     # Obtener total devuelto
#     cursor.execute("""
#         SELECT SUM(cantidad) as total_devuelto
#         FROM ventas
#         WHERE producto_id=%s AND tipo='devolucion'
#     """, (data["producto_id"],))
#     devuelto = cursor.fetchone()["total_devuelto"] or 0

#     disponible_para_devolver = vendido - devuelto
#     if data["cantidad"] > disponible_para_devolver:
#         return jsonify({"error": "No se puede devolver más de lo vendido"}), 400

#     # Registrar devolución
#     turno = obtener_turno_actual()
#     hora_actual = datetime.now().time()

#     cursor.execute("""
#         INSERT INTO ventas (producto_id, cantidad, turno, fecha, hora, precio_costo, precio_venta, tipo)
#         VALUES (%s,%s,%s,%s,%s,%s,%s,'devolucion')
#     """, (data["producto_id"], data["cantidad"], turno, date.today(), hora_actual,
#           data["precio_costo"], data["precio_venta"]))

#     # Sumar stock
#     cursor.execute("UPDATE productos SET cantidad = cantidad + %s WHERE id=%s",
#                    (data["cantidad"], data["producto_id"]))

#     conn.commit()
#     cursor.close()
#     conn.close()
#     return jsonify({"mensaje": "Devolución registrada", "turno": turno})


# # ============================
# # LISTAR VENTAS
# # ============================
# @app.route("/ventas", methods=["GET"])
# def listar_ventas():
#     conn = get_connection()
#     cursor = conn.cursor(dictionary=True)
#     cursor.execute("""
#         SELECT v.id, p.nombre, v.cantidad, v.turno, v.created_at
#         FROM ventas v
#         JOIN productos p ON v.producto_id = p.id
#         ORDER BY v.created_at DESC
#     """)
#     ventas = cursor.fetchall()
#     cursor.close()
#     conn.close()
#     return jsonify(ventas)


# # ============================
# # LISTAR DEVOLUCIONES
# # ============================
# @app.route("/devoluciones", methods=["GET"])
# def listar_devoluciones():
#     conn = get_connection()
#     cursor = conn.cursor(dictionary=True)
#     cursor.execute("""
#         SELECT d.id, p.nombre, d.cantidad, d.turno, d.created_at
#         FROM devoluciones d
#         JOIN productos p ON d.producto_id = p.id
#         ORDER BY d.created_at DESC
#     """)
#     devoluciones = cursor.fetchall()
#     cursor.close()
#     conn.close()
#     return jsonify(devoluciones)



# # ==========================================================
# # TOTALES
# # ==========================================================
# @app.route("/totales", methods=["GET"])
# def obtener_totales():
#     """Calcular totales en tiempo real"""
#     conn = get_connection()
#     cursor = conn.cursor(dictionary=True)

#     # Stock actual
#     cursor.execute("SELECT SUM(precio_costo*cantidad) AS costo_total, SUM(precio_venta*cantidad) AS venta_esperada FROM productos")
#     resumen_productos = cursor.fetchone()

#     # Ventas y devoluciones
#     cursor.execute("""
#         SELECT
#             SUM(CASE WHEN tipo='venta' THEN precio_costo*cantidad ELSE -precio_costo*cantidad END) AS costo_real,
#             SUM(CASE WHEN tipo='venta' THEN precio_venta*cantidad ELSE -precio_venta*cantidad END) AS ingreso_real
#         FROM ventas
#     """)
#     resumen_ventas = cursor.fetchone()

#     cursor.close()
#     conn.close()

#     costo_total = resumen_productos["costo_total"] or 0
#     venta_esperada = resumen_productos["venta_esperada"] or 0
#     ingreso_real = resumen_ventas["ingreso_real"] or 0
#     costo_real = resumen_ventas["costo_real"] or 0
#     ganancia_real = ingreso_real - costo_real

#     return jsonify({
#         "costo_total": costo_total,
#         "venta_esperada": venta_esperada,
#         "ingreso_real": ingreso_real,
#         "ganancia_real": ganancia_real
#     })


# # ==========================================================
# # SERVIR EL FRONTEND (opcional, si quieres servir HTML desde Flask)
# # ==========================================================
# @app.route("/<path:filename>")
# def frontend(filename):
#     return send_from_directory(os.path.join(os.getcwd(), "../frontend"), filename)

# @app.route("/")
# def root():
#     return send_from_directory(os.path.join(os.getcwd(), "../frontend"), "index.html")


# # ==========================================================
# # EJECUCIÓN
# # ==========================================================
# if __name__ == "__main__":
#     app.run(debug=True, port=5000)







# 5555555555555555555555555555555555555555555555555555555555555555555555555555555555555
# 55555555555555555555555555555555555555555555555555555555555555555555555555
# 555555555555555555555555555555555555555555555555555555555555555555555555555555555555555




# ==========================================================
# BACKEND: Venta Panificados V5
# ==========================================================
# Framework: Flask
# Base de datos: MySQL (conector mysql.connector)
#
# Funcionalidades principales:
# - CRUD de productos y categorías
# - Registro de ventas y devoluciones (con control de stock)
# - Cálculo de totales (costos, ingresos, ganancias)
# - Configuración de turnos (mañana/tarde/noche)
# - API lista para consumo desde frontend (app.js + index.html)
# ==========================================================

from flask import Flask, request, jsonify, send_from_directory
import os
from flask_cors import CORS
import mysql.connector
from datetime import datetime, date, time

# ==========================================================
# CONFIG FLASK
# ==========================================================
# app = Flask(__name__)
app = Flask(__name__, static_folder="../frontend", static_url_path="/")

CORS(app)  # Habilitar CORS para llamadas desde frontend

# ==========================================================
# SERVIR EL INDEX.HTML DESDE EL FRONTEND
# ==========================================================
@app.route("/")
def home():
    # Asegurate de que la carpeta frontend esté en el mismo nivel que backend
    return send_from_directory(app.static_folder, "index.html")

# ==========================================================
# SERVIR ARCHIVOS ESTÁTICOS (JS, CSS)
# ==========================================================
@app.route("/<path:path>")
def static_files(path):
    return send_from_directory(app.static_folder, path)

# ==========================================================
# CONEXIÓN A BD
# ==========================================================
def get_connection():
    return mysql.connector.connect(
        host="localhost",
        user="root",         # Cambiar si usás otro usuario
        password="",         # Agregar si tu MySQL tiene password
        database="panificados"
    )

# ==========================================================
# TURNOS (obtener actual y listar configurados)
# ==========================================================
def obtener_turno_actual():
    """Determinar el turno actual según la hora"""
    hora_actual = datetime.now().time()

    conn = get_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT * FROM turnos")
    turnos = cursor.fetchall()
    cursor.close()
    conn.close()

    for turno in turnos:
        inicio = turno["hora_inicio"]
        fin = turno["hora_fin"]

        # Convertir a str si viene como timedelta
        if not isinstance(inicio, str):
            inicio = str(inicio)
        if not isinstance(fin, str):
            fin = str(fin)

        hora_inicio = datetime.strptime(inicio, "%H:%M:%S").time()
        hora_fin = datetime.strptime(fin, "%H:%M:%S").time()

        if hora_inicio <= hora_actual <= hora_fin:
            return turno["nombre"]

    return "Fuera de horario"


@app.route("/turnos", methods=["GET"])
def get_turnos():
    """Listar turnos disponibles (serializados en JSON)"""
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT * FROM turnos")
    turnos = cursor.fetchall()
    cursor.close()
    conn.close()

    # Serializar TIME → string
    for t in turnos:
        if not isinstance(t["hora_inicio"], str):
            t["hora_inicio"] = str(t["hora_inicio"])
        if not isinstance(t["hora_fin"], str):
            t["hora_fin"] = str(t["hora_fin"])

    return jsonify(turnos)

# ==========================================================
# CRUD PRODUCTOS
# ==========================================================
@app.route("/productos", methods=["GET"])
def listar_productos():
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT * FROM productos")
    productos = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(productos)


@app.route("/productos", methods=["POST"])
def crear_producto():
    data = request.get_json()
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
        INSERT INTO productos (nombre, precio_costo, precio_venta, cantidad, categoria)
        VALUES (%s, %s, %s, %s, %s)
    """, (data["nombre"], data["precio_costo"], data["precio_venta"], data["cantidad"], data["categoria"]))
    conn.commit()
    cursor.close()
    conn.close()
    return jsonify({"mensaje": "Producto creado"})


@app.route("/productos/<int:producto_id>", methods=["PUT"])
def editar_producto(producto_id):
    data = request.get_json()
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
        UPDATE productos
        SET nombre=%s, precio_costo=%s, precio_venta=%s, cantidad=%s, categoria=%s
        WHERE id=%s
    """, (data["nombre"], data["precio_costo"], data["precio_venta"],
          data["cantidad"], data["categoria"], producto_id))
    conn.commit()
    cursor.close()
    conn.close()
    return jsonify({"mensaje": "Producto actualizado"})


@app.route("/productos/<int:producto_id>", methods=["DELETE"])
def eliminar_producto(producto_id):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM productos WHERE id=%s", (producto_id,))
    conn.commit()
    cursor.close()
    conn.close()
    return jsonify({"mensaje": "Producto eliminado"})

# ==========================================================
# CRUD CATEGORÍAS
# ==========================================================
@app.route("/categorias", methods=["GET"])
def listar_categorias():
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT * FROM categorias")
    categorias = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(categorias)


@app.route("/categorias", methods=["POST"])
def crear_categoria():
    data = request.get_json()
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("INSERT INTO categorias (nombre) VALUES (%s)", (data["nombre"],))
    conn.commit()
    cursor.close()
    conn.close()
    return jsonify({"mensaje": "Categoría creada"})


@app.route("/categorias/<int:categoria_id>", methods=["DELETE"])
def eliminar_categoria(categoria_id):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM categorias WHERE id=%s", (categoria_id,))
    conn.commit()
    cursor.close()
    conn.close()
    return jsonify({"mensaje": "Categoría eliminada"})

# ==========================================================
# VENTAS Y DEVOLUCIONES
# ==========================================================
@app.route("/ventas", methods=["POST"])
def registrar_venta():
    """Registrar una venta con control de stock"""
    data = request.get_json()
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    # Obtener stock actual
    cursor.execute("SELECT cantidad, precio_costo, precio_venta FROM productos WHERE id=%s", (data["producto_id"],))
    producto = cursor.fetchone()
    if not producto:
        return jsonify({"error": "Producto no encontrado"}), 404

    if data["cantidad"] > producto["cantidad"]:
        return jsonify({"error": "Stock insuficiente"}), 400

    turno = obtener_turno_actual()
    hora_actual = datetime.now().time()

    cursor.execute("""
        INSERT INTO ventas (producto_id, cantidad, turno, fecha, hora, precio_costo, precio_venta, tipo)
        VALUES (%s,%s,%s,%s,%s,%s,%s,'venta')
    """, (data["producto_id"], data["cantidad"], turno, date.today(), hora_actual,
          producto["precio_costo"], producto["precio_venta"]))

    cursor.execute("UPDATE productos SET cantidad = cantidad - %s WHERE id=%s",
                   (data["cantidad"], data["producto_id"]))

    conn.commit()
    cursor.close()
    conn.close()
    return jsonify({"mensaje": "Venta registrada", "turno": turno})


@app.route("/devoluciones", methods=["POST"])
def registrar_devolucion():
    """Registrar una devolución con control"""
    data = request.get_json()
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    # Total vendido
    cursor.execute("SELECT SUM(cantidad) as total_vendido FROM ventas WHERE producto_id=%s AND tipo='venta'",
                   (data["producto_id"],))
    vendido = cursor.fetchone()["total_vendido"] or 0

    # Total devuelto
    cursor.execute("SELECT SUM(cantidad) as total_devuelto FROM ventas WHERE producto_id=%s AND tipo='devolucion'",
                   (data["producto_id"],))
    devuelto = cursor.fetchone()["total_devuelto"] or 0

    disponible_para_devolver = vendido - devuelto
    if data["cantidad"] > disponible_para_devolver:
        return jsonify({"error": "No se puede devolver más de lo vendido"}), 400

    turno = obtener_turno_actual()
    hora_actual = datetime.now().time()

    cursor.execute("""
        INSERT INTO ventas (producto_id, cantidad, turno, fecha, hora, precio_costo, precio_venta, tipo)
        VALUES (%s,%s,%s,%s,%s,%s,%s,'devolucion')
    """, (data["producto_id"], data["cantidad"], turno, date.today(), hora_actual,
          data["precio_costo"], data["precio_venta"]))

    cursor.execute("UPDATE productos SET cantidad = cantidad + %s WHERE id=%s",
                   (data["cantidad"], data["producto_id"]))

    conn.commit()
    cursor.close()
    conn.close()
    return jsonify({"mensaje": "Devolución registrada", "turno": turno})

# ==========================================================
# LISTAR VENTAS / DEVOLUCIONES
# ==========================================================
@app.route("/ventas", methods=["GET"])
def listar_ventas():
    tipo = request.args.get("tipo")  # venta o devolucion
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    query = """
        SELECT v.id, v.producto_id, p.nombre, v.cantidad, v.turno,
               v.fecha, v.hora, v.precio_costo, v.precio_venta, v.tipo
        FROM ventas v
        JOIN productos p ON v.producto_id = p.id
    """
    params = ()
    if tipo:
        query += " WHERE v.tipo=%s"
        params = (tipo,)

    query += " ORDER BY v.fecha DESC, v.hora DESC"
    cursor.execute(query, params)
    registros = cursor.fetchall()
    cursor.close()
    conn.close()

    # Serializar hora
    for r in registros:
        if not isinstance(r["hora"], str):
            r["hora"] = str(r["hora"])

    return jsonify(registros)

# ==========================================================
# TOTALES
# ==========================================================
@app.route("/totales", methods=["GET"])
def calcular_totales():
    """Calcular totales de stock y ventas"""
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    # Stock actual
    cursor.execute("SELECT SUM(precio_costo * cantidad) as costo_total FROM productos")
    costo_total = cursor.fetchone()["costo_total"] or 0

    cursor.execute("SELECT SUM(precio_venta * cantidad) as venta_esperada FROM productos")
    venta_esperada = cursor.fetchone()["venta_esperada"] or 0

    # Ingreso real y ganancia
    cursor.execute("SELECT SUM(precio_venta * cantidad) as ingreso_real FROM ventas WHERE tipo='venta'")
    ingreso_real = cursor.fetchone()["ingreso_real"] or 0

    cursor.execute("SELECT SUM(precio_costo * cantidad) as costo_real FROM ventas WHERE tipo='venta'")
    costo_real = cursor.fetchone()["costo_real"] or 0

    ganancia_real = ingreso_real - costo_real

    cursor.close()
    conn.close()

    return jsonify({
        "costo_total": float(costo_total),
        "venta_esperada": float(venta_esperada),
        "ingreso_real": float(ingreso_real),
        "ganancia_real": float(ganancia_real)
    })

# ==========================================================
# MAIN
# ==========================================================
if __name__ == "__main__":
    app.run(debug=True)
