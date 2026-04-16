# Sistema de Gestión de Tesis Universitaria

Aplicación web para gestionar tesis académicas conectada a dos bases de datos MySQL independientes.

## Requisitos

- Node.js v14+
- MySQL Server 5.7+
- Las bases de datos `db_academico` y `db_repositorio` ya creadas en MySQL Workbench

## Instalación

### 1. Instalar dependencias
```bash
npm install
```

### 2. Configurar conexión a bases de datos

Edita los archivos de configuración con tus credenciales MySQL:

- `env/mysqlConfigAcademico.js` - Configuración para db_academico
- `env/mysqlConfigRepositorio.js` - Configuración para db_repositorio

Ejemplo:
```javascript
const config = {
    host: 'localhost',
    user: 'root',
    password: 'tu_contraseña',
    database: 'db_academico'
};
```

### 3. Iniciar el servidor
```bash
node server.js
```

El servidor estará disponible en: **http://localhost:5000**

## Uso

Accede a la aplicación web en tu navegador:
```
http://localhost:5000
```

### Funcionalidades Principales

#### Gestión de Profesores
- Registrar nuevos profesores
- Listar todos los profesores
- Ver títulos académicos de cada profesor

#### Gestión de Tesis
- Registrar nuevas tesis con validaciones:
  - Tutor principal obligatorio
  - Máximo 3 tesis activas por profesor
- Consultar estado actual de tesis
- Ver historial completo de cambios de estado
- Cambiar estado de tesis

## Estructura de Base de Datos

### db_academico
- `estado_profesor` - Estados de profesores
- `profesor` - Información de profesores
- `titulo_academico` - Títulos académicos

### db_repositorio
- `estado_tesis` - Estados de tesis
- `tesis` - Información de tesis
- `autor` - Autores de tesis
- `historial_estado_tesis` - Registro de cambios

## API Endpoints

### Profesores
```
GET    /api/academico/profesores
GET    /api/academico/profesores/:id
POST   /api/academico/profesores
PUT    /api/academico/profesores/:id
```

### Títulos Académicos
```
GET    /api/academico/titulos-academicos
GET    /api/academico/profesores/:id_profesor/titulos
POST   /api/academico/titulos-academicos
```

### Tesis
```
GET    /api/repositorio/tesis
GET    /api/repositorio/tesis/:id
POST   /api/repositorio/tesis
```

### Historial de Estados
```
GET    /api/repositorio/tesis/:id_tesis/historial
POST   /api/repositorio/historial/cambiar-estado
```

## Estructura del Proyecto

```
├── public/
│   ├── index.html
│   ├── css/styles.css
│   └── js/app.js
├── dao/
│   ├── profesor.dao.js
│   ├── titulo_academico.dao.js
│   ├── tesis.dao.js
│   ├── autor.dao.js
│   └── historial_estado_tesis.dao.js
├── services/
│   ├── mysql.academico.service.js
│   ├── mysql.repositorio.service.js
│   ├── profesor.service.js
│   └── tesis.service.js
├── routes/
│   ├── academico.routes.js
│   └── repositorio.routes.js
├── env/
│   ├── mysqlConfigAcademico.js
│   └── mysqlConfigRepositorio.js
├── server.js
└── package.json
```

## Solución de Problemas

### Error de conexión a BD
- Verifica que MySQL esté ejecutándose
- Valida usuario y contraseña en los archivos de configuración
- Asegúrate que las bases de datos existan

### Puerto 5000 en uso
- Cambia el puerto en `server.js` línea `const PORT = 5000;`

## Licencia

Proyecto académico
