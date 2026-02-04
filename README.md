# GTO Calculator API

Backend API para el GTO Calculator - Aplicación de análisis de manos de poker con estrategia GTO (Game Theory Optimal).

## Tecnologías

- **AdonisJS 6** - Framework Node.js
- **PostgreSQL** - Base de datos
- **OpenAI API** - Análisis GTO con IA
- **JWT** - Autenticación con Access Tokens
- **TypeScript** - Type safety

## Características

- ✅ Autenticación con JWT (registro, login, logout)
- ✅ CRUD completo de manos de poker
- ✅ Análisis GTO en tiempo real con OpenAI
- ✅ Análisis post-mano detallado calle por calle
- ✅ Estadísticas por usuario, posición y tipo de juego
- ✅ IDs con UUID para mayor seguridad
- ✅ CORS configurado para desarrollo
- ✅ Validaciones robustas con VineJS

## Requisitos Previos

- Node.js 20+
- PostgreSQL 14+
- API Key de OpenAI

## Instalación

### 1. Instalar dependencias

```bash
npm install
```

### 2. Configurar Base de Datos

Crear la base de datos en PostgreSQL:

```bash
createdb gto_calculator
```

O desde psql:

```sql
CREATE DATABASE gto_calculator;
```

### 3. Configurar Variables de Entorno

Editar el archivo `.env` y configurar:

```env
# Database
DB_HOST=127.0.0.1
DB_PORT=5432
DB_USER=tu_usuario_postgres
DB_PASSWORD=tu_password
DB_DATABASE=gto_calculator

# OpenAI
OPENAI_API_KEY=sk-tu-api-key-aqui
```

Obtener API Key de OpenAI:
1. Ve a https://platform.openai.com/api-keys
2. Crea una nueva API key
3. Cópiala en el archivo `.env`

### 4. Ejecutar Migrations

```bash
node ace migration:run
```

Esto creará las tablas:
- `users` - Usuarios
- `hands` - Manos de poker
- `auth_access_tokens` - Tokens de autenticación

## Desarrollo

### Iniciar el servidor

```bash
npm run dev
```

El servidor estará disponible en: `http://localhost:3333`

### Comandos útiles

```bash
# Ejecutar migrations
node ace migration:run

# Rollback migrations
node ace migration:rollback

# Ver estado de migrations
node ace migration:status

# Crear nuevo modelo
node ace make:model NombreModelo -m

# Crear nuevo controlador
node ace make:controller NombreController

# Verificar rutas
node ace list:routes
```

## API Endpoints

### Autenticación

#### Registro
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "fullName": "John Doe"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

#### Get Current User
```http
GET /api/auth/me
Authorization: Bearer {token}
```

#### Logout
```http
POST /api/auth/logout
Authorization: Bearer {token}
```

### Manos de Poker

Todos los endpoints requieren autenticación (`Authorization: Bearer {token}`)

#### Listar Manos
```http
GET /api/hands?page=1&limit=50&sort=-created_at
```

#### Obtener una Mano
```http
GET /api/hands/:id
```

#### Crear Mano
```http
POST /api/hands
Content-Type: application/json

{
  "card1": "AS",
  "card2": "KH",
  "position": "BTN",
  "actionTaken": "raise",
  "gtoAction": "raise",
  "wasCorrect": true,
  "flop1": "QH",
  "flop2": "JD",
  "flop3": "TC",
  "turn": "9S",
  "river": "2C",
  "opponentActions": {
    "preflop": {
      "UTG": "raise",
      "MP": "call"
    },
    "flop": {
      "UTG": "check",
      "MP": "bet"
    }
  },
  "result": "win",
  "profitLoss": 15.5,
  "gameType": "cash",
  "stakes": "NL100",
  "notes": "Good bluff spot"
}
```

#### Actualizar Mano
```http
PUT /api/hands/:id
Content-Type: application/json

{
  "result": "win",
  "profitLoss": 20
}
```

#### Eliminar Mano
```http
DELETE /api/hands/:id
```

#### Estadísticas
```http
GET /api/hands/stats
```

### Análisis GTO

#### Analizar Mano
```http
POST /api/gto/analyze
Authorization: Bearer {token}
Content-Type: application/json

{
  "card1": "AS",
  "card2": "KH",
  "position": "BTN",
  "flop1": "QH",
  "flop2": "JD",
  "flop3": "TC",
  "turn": "9S",
  "river": null,
  "opponentActions": {
    "preflop": {
      "UTG": "raise"
    },
    "flop": {
      "UTG": "check"
    }
  }
}
```

#### Análisis Post-Mano
```http
POST /api/gto/post-hand
Authorization: Bearer {token}
Content-Type: application/json

{
  "card1": "AS",
  "card2": "KH",
  "position": "BTN",
  "actionTaken": "raise",
  "flop1": "QH",
  "flop2": "JD",
  "flop3": "TC",
  "turn": "9S",
  "river": "2C",
  "result": "win",
  "profitLoss": 15,
  "opponentActions": {
    "preflop": { "UTG": "raise" },
    "flop": { "UTG": "check" },
    "turn": { "UTG": "bet" },
    "river": { "UTG": "call" }
  }
}
```

## Estructura del Proyecto

```
gto-calculator-api/
├── app/
│   ├── controllers/          # Controladores HTTP
│   │   ├── auth_controller.ts
│   │   ├── hands_controller.ts
│   │   └── gto_analysis_controller.ts
│   ├── models/               # Modelos de Lucid ORM
│   │   ├── user.ts
│   │   └── hand.ts
│   ├── validators/           # Validadores con VineJS
│   │   ├── auth.ts
│   │   └── hand.ts
│   └── middleware/           # Middleware personalizados
├── config/                   # Archivos de configuración
├── database/
│   └── migrations/           # Migrations de base de datos
├── start/
│   ├── routes.ts            # Definición de rutas
│   ├── kernel.ts            # Middleware globales
│   └── env.ts               # Variables de entorno
└── .env                      # Variables de entorno (no commitear)
```

## Modelos

### User

- `id` (UUID)
- `email` (string, unique)
- `password` (string, hasheado)
- `fullName` (string, nullable)
- `createdAt` (datetime)
- `updatedAt` (datetime)

### Hand

- `id` (UUID)
- `userId` (UUID, foreign key)
- `card1`, `card2` (string) - Cartas del jugador
- `position` (enum) - Posición en la mesa
- `actionTaken` (enum) - Acción tomada
- `gtoAction` (string, nullable) - Acción GTO recomendada
- `wasCorrect` (boolean, nullable)
- `analysis` (text, nullable) - Análisis detallado
- `luckFactor` (enum)
- `flop1`, `flop2`, `flop3`, `turn`, `river` (string, nullable)
- `opponentActions` (JSON, nullable)
- `result` (enum, nullable)
- `profitLoss` (decimal, nullable)
- `gameType` (enum)
- `stakes` (string, nullable)
- `notes` (text, nullable)
- `createdAt`, `updatedAt` (datetime)

## CORS

CORS está configurado para permitir requests desde `http://localhost:5173` (frontend Vite).

Para configurar otros orígenes, editar `config/cors.ts`:

```typescript
origin: ['http://localhost:5173', 'https://tu-dominio.com']
```

## Despliegue

### Variables de Entorno de Producción

Asegúrate de configurar:

```env
NODE_ENV=production
HOST=0.0.0.0
PORT=3333
APP_KEY=genera_una_key_segura
DB_HOST=tu-db-host
DB_PASSWORD=password-seguro
OPENAI_API_KEY=tu-key-de-openai
```

### Build

```bash
npm run build
node build/bin/server.js
```

## Contribuir

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## Licencia

MIT

## Soporte

Para preguntas o issues, abre un issue en el repositorio.
