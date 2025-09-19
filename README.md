# 🥖 Sistema de Gestión de Panificados V5.2

Este proyecto es un sistema de gestión pensado para panaderías y negocios similares.  
Permite administrar **ventas, devoluciones, costos, turnos y reportes**, integrando un backend en Flask y un frontend en HTML/JS.

---

## 🚀 Tecnologías utilizadas

### Backend
- [Python 3](https://www.python.org/)
- [Flask](https://flask.palletsprojects.com/)
- [MySQL](https://www.mysql.com/)
- Dependencias listadas en [`backend/requirements.txt`](backend/requirements.txt)

### Frontend
- HTML5, CSS3
- JavaScript (Vanilla)

### Base de datos
- Scripts SQL incluidos en la carpeta [`sql/`](sql/)

---

## 📂 Estructura del proyecto

```
ventaPanificadosV5-2/
│── backend/           # API Flask (servidor)
│   ├── app.py         # Punto de entrada principal
│   ├── config.py      # Configuración de la BD y entorno
│   ├── db.py          # Conexión a la base de datos
│   └── requirements.txt
│
│── frontend/          # Interfaz web
│   ├── index.html     # Página principal
│   ├── styles.css     # Estilos
│   └── app.js         # Lógica de frontend
│
│── sql/               # Scripts SQL para la base de datos
│── README.md          # Documentación del proyecto
│── .gitignore
```

---

## ⚙️ Instalación y configuración

1. **Clonar el repositorio**
   ```bash
   git clone https://github.com/Criistian91/ventaPanificadosV5.2.git
   cd ventaPanificadosV5.2
   ```

2. **Configurar entorno virtual (opcional pero recomendado)**
   ```bash
   python -m venv venv
   source venv/bin/activate   # Linux/Mac
   venv\Scripts\activate      # Windows
   ```

3. **Instalar dependencias**
   ```bash
   pip install -r backend/requirements.txt
   ```

4. **Configurar variables de entorno**
   Crear un archivo `.env` en la carpeta `backend/` con la conexión a la base de datos:
   ```
   DB_HOST=localhost
   DB_USER=tu_usuario
   DB_PASSWORD=tu_contraseña
   DB_NAME=panificados_db
   ```

5. **Ejecutar el backend**
   ```bash
   cd backend
   python app.py
   ```
   El servidor quedará corriendo en `http://localhost:5000`

---

## 🗄️ Base de datos

Los scripts SQL necesarios están en la carpeta [`sql/`](sql/).  
Podés importarlos en MySQL o MariaDB para crear las tablas y datos iniciales.

---

## ✨ Funcionalidades (versión actual)

- Gestión de ventas y devoluciones  
- Control de costos y stock  
- Manejo de turnos de venta  
- Reportes básicos en SQL  

*(El proyecto sigue en desarrollo 🚧)*

---

## 🛠️ Próximas mejoras / Roadmap

- [ ] Autenticación de usuarios y roles (administrador / vendedor)  
- [ ] Reportes visuales (gráficas de ventas, devoluciones, stock)  
- [ ] Panel de administración web más completo  
- [ ] Integración de órdenes de compra y proveedores  
- [ ] Exportación de reportes en PDF/Excel  
- [ ] Notificaciones de stock bajo  

---

## 👨‍💻 Autor

**Cristian Altamiranda**  
[GitHub](https://github.com/Criistian91)

