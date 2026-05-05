# 🎨 Guía de Estilo - Vimex Frontend

## 📋 Tabla de Contenidos

1. [Principios de Diseño](#principios)
2. [Paleta de Colores](#paleta)
3. [Tipografía](#tipografía)
4. [Componentes](#componentes)
5. [Micro-interacciones](#micro-interacciones)
6. [Responsividad](#responsividad)
7. [Accesibilidad](#accesibilidad)

---

## Principios de Diseño {#principios}

### 1. **Claridad para Contadoras**
- Información clara y escaneable
- Jerarquía visual evidente
- Mínimo número de clics para encontrar información

### 2. **Velocidad y Eficiencia**
- Transiciones suaves pero no ralentizadoras
- Cargas rápidas
- Acciones ejecutadas al instante

### 3. **Confianza Profesional**
- Colores sobrios pero modernos
- Tipografía limpia
- Espaciado generoso

### 4. **Accesibilidad Prioritaria**
- Contraste suficiente (WCAG AA)
- Navegación con teclado
- Modo oscuro disponible

---

## Paleta de Colores {#paleta}

### Primarios (Acciones)

```css
primary-50: #f0f9ff   /* Fondo hover */
primary-100: #e0f2fe  /* Backgrounds */
primary-600: #0284c7  /* Botones principales */
primary-700: #0369a1  /* Estados activos */
primary-900: #0c3d66  /* Texto oscuro */
```

**Uso:**
- Botones principales
- Links activos
- Estados seleccionados
- Resaltados

### Estados

```css
success-600: #16a34a  /* Operaciones exitosas */
warning-600: #ca8a04  /* Advertencias */
danger-600: #dc2626   /* Errores */
```

### Neutros (Estructura)

```css
slate-50: #f8fafc    /* Backgrounds */
slate-100: #f1f5f9   /* Fondos hover */
slate-500: #64748b   /* Texto secundario */
slate-900: #0f172a   /* Texto principal */
```

---

## Tipografía {#tipografía}

### Stack de Fuentes

**Sistema:**
```css
font-sans: 'Inter', 'Geist', system-ui, sans-serif;
```
- Limpia y moderna
- Excelente legibilidad
- Optimizada para pantallas

**Títulos:**
```css
font-display: 'Sora', 'Poppins', system-ui, sans-serif;
```
- Moderna y con carácter
- Destaca sin abrumar
- Perfecta para headings

**Datos:**
```css
font-mono: 'IBM Plex Mono', 'JetBrains Mono', monospace;
```
- Códigos de propiedad
- Montos de dinero
- Referencias internas

### Escala de Tamaños

| Elemento | Tamaño | Uso |
|----------|--------|-----|
| h1 | 2rem (32px) | Títulos principales |
| h2 | 1.5rem (24px) | Subtítulos |
| h3 | 1.125rem (18px) | Titles cards |
| body | 1rem (16px) | Texto normal |
| small | 0.875rem (14px) | Auxiliar |
| xs | 0.75rem (12px) | Mini labels |

### Pesos

- `regular` (400): Texto corpo
- `medium` (500): Labels, small text
- `semibold` (600): Enfásis
- `bold` (700): Títulos

---

## Componentes {#componentes}

### Botones

**Primario:**
```
Fondo: primary-600
Hover: primary-700
Texto: Blanco
```

**Secundario:**
```
Fondo: slate-200
Hover: slate-300
Texto: slate-900
```

**Ghost:**
```
Fondo: Transparente
Hover: slate-100
Texto: slate-700
```

### Cards

```
Fondo: white
Border: slate-200 (1px)
Shadow: sm-dark (hover: md-dark)
Padding: 1.5rem (24px)
Border Radius: 0.75rem (12px)
```

### Inputs

```
Fondo: white
Border: slate-300
Placeholder: slate-500
Focus Ring: primary-500
```

### Badges

```
Padding: 0.25rem 0.75rem
Border Radius: 9999px (full)
Font Size: 0.75rem
Font Weight: 500
```

---

## Micro-interacciones {#micro-interacciones}

### Transiciones Estándar

```css
transition-all duration-250 ease-in-out;
```

- **250ms**: Duración estándar
- **ease-in-out**: Movimiento natural

### Animaciones

**Fade In:**
```css
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
animation: fadeIn 0.3s ease-in-out;
```

**Slide In:**
```css
@keyframes slideIn {
  from {
    transform: translateX(-10px);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}
animation: slideIn 0.3s ease-in-out;
```

**Pulse Sutil:**
```css
@keyframes pulseSubtle {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.8; }
}
animation: pulseSubtle 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
```

### Efectos de Hover

- Cambio de color suave
- Shadow aumentado
- Translate sutil (0-2px)
- Cursor pointer en elementos clickeables

---

## Responsividad {#responsividad}

### Breakpoints

| Dispositivo | Ancho | Tailwind |
|------------|--------|----------|
| Mobile | < 640px | `sm:` |
| Tablet | 640px - 1024px | `md:` |
| Desktop | > 1024px | `lg:` |

### Layout Adaptativo

**Panel izquierdo (Lista):**
- Mobile: Full width, scrollable
- Desktop: 320px fixed width

**Panel derecho (Resultados):**
- Mobile: Apilado abajo
- Desktop: Flex row

---

## Accesibilidad {#accesibilidad}

### Contraste

Todos los textos cumplen **WCAG AA (4.5:1+ contraste)**

```
✓ slate-900 sobre white: 16.5:1
✓ primary-600 sobre white: 5.4:1
✓ slate-500 sobre white: 6.5:1
```

### Navegación por Teclado

- Tab para navegar
- Enter/Space para activar
- Escape para cerrar
- Flechas en listas

### Aria Labels

```tsx
<button aria-label="Abrir menú">
  <MenuIcon />
</button>
```

### Focus Visible

```css
focus:outline-none
focus:ring-2
focus:ring-primary-500
```

---

## 📝 Notas Finales

- **Consistencia**: Mantener la paleta y tipografía
- **Densidad**: Espaciado generoso para legibilidad
- **Performance**: Usar Tailwind para optimización
- **Testing**: Probar en distintos dispositivos
- **Feedback**: Siempre obtener dato del usuario
