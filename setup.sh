#!/bin/bash

# Script de instalación y setup rápido del Frontend Vimex

echo "🚀 Iniciando setup de Vimex Frontend..."
echo ""

# Verificar Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js no está instalado. Por favor instálalo desde https://nodejs.org/"
    exit 1
fi

echo "✓ Node.js: $(node -v)"
echo ""

# Navegar al directorio Frontend
cd "$(dirname "$0")" || exit

# Instalar dependencias
echo "📦 Instalando dependencias..."
npm install

# Crear archivo .env.local si no existe
if [ ! -f .env.local ]; then
    echo "🔧 Creando .env.local desde ejemplo..."
    cp .env.example .env.local
fi

echo ""
echo "✅ Setup completado!"
echo ""
echo "📍 Para iniciar en desarrollo:"
echo "   npm run dev"
echo ""
echo "🌐 La aplicación estará en: http://localhost:3000"
echo ""
echo "📚 Documentación:"
echo "   - README.md        → Instrucciones
echo "   - COMPONENTS.md    → Componentes disponibles"
echo "   - STYLE_GUIDE.md   → Guía de estilos"
echo ""
