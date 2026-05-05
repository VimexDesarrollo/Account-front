# Vimex Frontend

Interfaz moderna de usuario para Vimex, aplicación de búsqueda de propiedades en Google Sheets.

## ✨ Características

- ✅ Diseño moderno con Tailwind CSS
- ✅ Tipografía profesional (Inter, Sora, IBM Plex Mono)
- ✅ Componentes reutilizables con React
- ✅ Paleta de colores optimizada para UX
- ✅ Transiciones y animaciones suaves
- ✅ Código accesible y responsive
- ✅ TypeScript para tipo-seguridad

## 🛠 Requisitos

- Node.js 18+ 
- npm o yarn

## 📦 Instalación

```bash
# Clonar y navegar al directorio
cd contabilidadVimex/Frontend

# Instalar dependencias
npm install
# o
yarn install

# Crear archivo .env.local
cp .env.example .env.local
```

## 🚀 Desarrollo

```bash
npm run dev
# o
yarn dev
```

La aplicación estará disponible en `http://localhost:3000`

## 📁 Estructura

```
src/
├── app/
│   ├── layout.tsx          # Layout root
│   └── page.tsx            # Página principal
├── components/
│   ├── Header.tsx          # Encabezado con menú
│   ├── SearchBar.tsx       # Barra de búsqueda
│   ├── FilesList.tsx       # Panel izquierdo
│   ├── ResultsPanel.tsx    # Panel derecho
│   ├── ResultsTable.tsx    # Tabla de resultados
│   ├── SummaryCard.tsx     # Card de resumen
│   ├── Common.tsx          # Componentes comunes
│   ├── Layout.tsx          # Layout principal
│   └── UI.tsx              # Componentes UI
├── hooks/
│   └── index.ts            # Custom hooks
├── types/
│   └── index.ts            # Tipos TypeScript
├── styles/
│   └── globals.css         # Estilos globales
└── lib/
    └── api.ts              # Cliente HTTP
```

## 🎨 Paleta de Colores

| Uso | Color | Hex |
|-----|-------|-----|
| Primario | Azul | `#0284c7` |
| Éxito | Verde | `#16a34a` |
| Advertencia | Ámbar | `#ca8a04` |
| Error | Rojo | `#dc2626` |

## 🔤 Tipografía

- **Sistema**: Inter, Geist
- **Títulos**: Sora, Poppins
- **Datos**: IBM Plex Mono, JetBrains Mono

## 🔗 Integración con Backend

La aplicación se conecta a Django en `http://localhost:8000/api`

Variables de entorno:
```
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000/api
```

## 🛠 Comandos útiles

```bash
# Desarrollo
npm run dev

# Build para producción
npm run build

# Iniciar servidor de producción
npm start

# Linter
npm run lint

# Type-check
npm run type-check
```

## 📱 Responsive

La interfaz es totalmente responsive:
- Mobile: < 640px
- Tablet: 640px - 1024px
- Desktop: > 1024px

## 🎯 Mejoras Futuras

- [ ] Dark mode
- [ ] Exportar resultados (CSV, PDF)
- [ ] Gráficos de tendencias
- [ ] Filtros avanzados
- [ ] Soporte multiidioma

## 📝 Performance

- Optimizaciones con Next.js
- Code splitting automático
- Lazy loading de componentes
- CSS purificado con Tailwind

## 🤝 Autor

Vimex - Software de contabilidad
