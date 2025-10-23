# Migración del Sistema de Consulta de Pedidos - CAASIM

## Descripción
Este proyecto migra el sistema de consulta de pedidos del HTML original a una aplicación Vue.js moderna, integrando las APIs del sistema CAASIM.

## Archivos Migrados

### Componentes Vue Creados
- **`src/components/ConsultaPedidos.vue`** - Componente principal de consulta de pedidos
- **`src/components/OrderDetailModal.vue`** - Modal para mostrar detalles del pedido
- **`src/components/AdvancedFiltersModal.vue`** - Modal de filtros avanzados

### Servicios
- **`src/services/pedidoService.js`** - Servicio para consumir las APIs de pedidos

### Configuración
- **`src/config/api.js`** - Configuración de APIs y catálogos
- **`src/utils/helpers.js`** - Utilidades y funciones helper

### Archivos Actualizados
- **`src/App.vue`** - Componente principal actualizado
- **`index.html`** - Dependencias Bootstrap, DataTables y Font Awesome agregadas

## Funcionalidades Implementadas

### ✅ Filtros de Búsqueda
- Filtro por año (obligatorio)
- Filtro por folio
- Filtro por proveedor
- Filtro por clave presupuestal
- Filtro por tipo de pedido
- Filtro por rango de fechas
- Filtro por estado

### ✅ Filtros Avanzados
- Filtro por rango de montos
- Filtro por responsable (iniciales)
- Filtro por departamento
- Búsqueda por palabras clave
- Filtro por prioridad
- Filtro por estado de entrega

### ✅ Tabla de Resultados
- Tabla responsive con DataTables
- Paginación automática
- Ordenamiento por columnas
- Búsqueda en tiempo real
- Exportación a Excel, PDF e impresión

### ✅ Modal de Detalle
- Información general del pedido
- Información del proveedor
- Información presupuestal
- Cálculos automáticos (subtotal, IVA, total)
- Información adicional y observaciones

### ✅ Estadísticas
- Total de pedidos
- Monto total
- Pedidos completos
- Pedidos pendientes

### ✅ Integración con APIs
- Autenticación con Bearer token
- CRUD completo de pedidos
- Obtención de catálogos
- Manejo de errores consistente

## APIs Integradas

Basado en la colección Postman proporcionada:

### Autenticación
- **POST** `/oauth/token` - Obtener token de acceso

### Pedidos
- **GET** `/api/pedido/ListaSelAll` - Listar pedidos con filtros
- **GET** `/api/pedido/Get` - Obtener pedido por ID
- **POST** `/api/pedido/Post` - Crear nuevo pedido
- **PUT** `/api/pedido/Put` - Actualizar pedido existente
- **DELETE** `/api/pedido/Delete` - Eliminar pedido

### Catálogos
- **GET** `/api/cat_proveedor/ListaSelAll` - Lista de proveedores
- **GET** `/api/cat_tipo_pedido/ListaSelAll` - Tipos de pedido
- **GET** `/api/cat_estado_pedido/ListaSelAll` - Estados de pedido
- **GET** `/api/cat_estado_surtido/ListaSelAll` - Estados de surtido
- **GET** `/api/cat_departamento/ListaSelAll` - Departamentos
- **GET** `/api/cat_unidad_medida/ListaSelAll` - Unidades de medida
- **GET** `/api/clave_presupuestal/ListaSelAll` - Claves presupuestales

## Estructura de Datos

### Pedido
```javascript
{
  id_pedido: number,
  folio: string,
  fecha_pedido: string,
  tipo: string,
  iniciales: string,
  proveedor: string,
  rfc: string,
  clave_presupuestal: string,
  nombre_partida: string,
  cantidad: number,
  cantidad_surtida: number,
  precio: number,
  unidad: string,
  observaciones: string,
  descripcion: string,
  estado: string
}
```

## Configuración

### Variables de Entorno
Las URLs y credenciales de la API están configuradas en `src/config/api.js`:

```javascript
export const API_CONFIG = {
  BASE_URL: 'http://108.60.201.12/WebApiLicitacionesCaasim/api',
  AUTH_URL: 'http://108.60.201.12/WebApiLicitacionesCaasim/oauth/token',
  CREDENTIALS: {
    username: 'admin',
    password: 'admin'
  }
}
```

## Instalación y Uso

### Prerrequisitos
- Node.js (versión 16 o superior)
- npm o pnpm

### Instalación
```bash
# Instalar dependencias
npm install
# o
pnpm install

# Ejecutar en modo desarrollo
npm run dev
# o
pnpm dev
```

### Construcción para Producción
```bash
npm run build
# o
pnpm build
```

## Características Técnicas

### Tecnologías Utilizadas
- **Vue 3** - Framework JavaScript
- **Composition API** - API de composición de Vue
- **Bootstrap 5** - Framework CSS
- **DataTables** - Plugin de jQuery para tablas
- **Font Awesome** - Iconos
- **Fetch API** - Para llamadas HTTP

### Funcionalidades Avanzadas
- **Autenticación automática** - Renovación de tokens
- **Manejo de errores** - Mensajes amigables al usuario
- **Debounce** - Optimización de búsquedas
- **Responsive Design** - Adaptable a dispositivos móviles
- **Internacionalización** - Preparado para múltiples idiomas
- **Exportación de datos** - Excel, PDF e impresión

## Estructura del Proyecto

```
src/
├── components/
│   ├── ConsultaPedidos.vue      # Componente principal
│   ├── OrderDetailModal.vue     # Modal de detalle
│   └── AdvancedFiltersModal.vue # Modal de filtros avanzados
├── services/
│   └── pedidoService.js         # Servicio de APIs
├── config/
│   └── api.js                   # Configuración de APIs
├── utils/
│   └── helpers.js               # Utilidades
├── App.vue                      # Componente raíz
└── main.ts                      # Punto de entrada
```

## Próximos Pasos

1. **Pruebas**: Implementar pruebas unitarias y de integración
2. **Optimización**: Implementar lazy loading y caching
3. **Seguridad**: Mejorar manejo de tokens y autenticación
4. **UX**: Agregar animaciones y feedback visual
5. **Monitoreo**: Implementar logging y métricas

## Notas Importantes

- El sistema está configurado para conectarse a la API en `http://108.60.201.12`
- Las credenciales por defecto son `admin/admin`
- Los datos se cargan dinámicamente desde la API
- La autenticación se maneja automáticamente
- Los errores se muestran de forma amigable al usuario

## Soporte

Para cualquier problema o consulta sobre la migración, revisar:
1. Los logs de la consola del navegador
2. La respuesta de la API en las herramientas de desarrollador
3. La configuración de red y conectividad
