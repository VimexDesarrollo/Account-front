# Vimex Frontend - Documentación de Componentes

## 📐 Estructura del Proyecto

```
src/
├── app/              # Páginas de Next.js
├── components/       # Componentes reutilizables
├── hooks/           # Custom hooks
├── types/           # Tipos TypeScript
├── styles/          # Estilos globales
└── lib/             # Utilidades
```

## 🎨 Componentes Principales

### Header
Barra superior con logo, búsqueda rápida y menú de usuario.

**Props:**
- `user?: User` - Información del usuario actual
- `onLogout?: () => void` - Callback de logout

### SearchBar
Barra de búsqueda con historial y auto-completado.

**Props:**
- `onSearch: (query: string) => void` - Callback de búsqueda
- `isLoading?: boolean` - Estado de carga
- `recentSearches?: string[]` - Búsquedas recientes

### FilesList
Panel izquierdo con lista de archivos encontrados.

**Props:**
- `files: GoogleSheet[]` - Lista de archivos
- `selectedId?: string` - ID del archivo seleccionado
- `onSelect: (fileId: string) => void` - Callback de selección

### ResultsPanel
Panel derecho con resultados de búsqueda.

**Props:**
- `sheetName?: string` - Nombre de la hoja
- `propertyCode?: string` - Código de propiedad buscado
- `rows?: ResultRow[]` - Filas de resultados
- `total?: number` - Total de importe
- `matchesCount?: number` - Cantidad de coincidencias

### ResultsTable
Tabla interactiva de resultados con resaltado.

**Props:**
- `rows: ResultRow[]` - Filas a mostrar
- `columns: string[]` - Columnas de la tabla
- `highlightTerm?: string` - Término para resaltar

### SummaryCard
Tarjeta de resumen con estadísticas.

**Props:**
- `totalAmount: number` - Monto total
- `matchesCount: number` - Cantidad de coincidencias
- `filesCount: number` - Cantidad de archivos

## 🎯 Paleta de Colores

### Primarios
- **Blue-600**: `#0284c7` - Acciones principales
- **Blue-50**: `#f0f9ff` - Fondos hover

### Estados
- **Green-600**: `#16a34a` - Éxito
- **Amber-600**: `#ca8a04` - Advertencia
- **Red-600**: `#dc2626` - Error

### Neutros
- **Slate-900**: `#0f172a` - Texto principal
- **Slate-500**: `#64748b` - Texto secundario
- **Slate-100**: `#f1f5f9` - Fondos

## 🔤 Tipografía

### Fuentes
- **Inter/Geist**: Sistema, interfaz principal
- **Sora/Poppins**: Títulos y headings
- **IBM Plex Mono**: Datos, números, referencias

### Jerarquía
```
h1 - 2xl bold (Títulos principales)
h2 - xl bold (Subtítulos)
h3 - lg semibold (Cards)
body - base regular (Texto body)
small - sm regular (Texto auxiliar)
```

## ✨ Micro-interacciones

### Transiciones
- Duración estándar: 250ms
- Easing: `ease-in-out`

### Animaciones
- `fade-in`: Aparición suave
- `slide-in`: Entrada de arriba-izquierda
- `pulse-subtle`: Pulsación suave

## 🚀 Performance

- Componentes lazy-loaded
- Imágenes optimizadas con Next.js Image
- CSS-in-JS con Tailwind (tree-shaking)

## 🔐 Accesibilidad

- Contraste WCAG AA mínimo 4.5:1
- Soporte de navegación con teclado
- ARIA labels en botones
- Focus visible en todos los elementos interactivos
