<template>
  <div class="main-container">
    <!-- Header -->
    <div class="page-header">
        <h1 class="page-title">
          <i class="bi bi-search"></i>
          Consulta de Pedidos
        </h1>
      <p class="page-subtitle">
        Consulte y analice todas las órdenes de pedido de compras con información detallada y filtros avanzados
      </p>
    </div>

    <!-- Filtros -->
    <div class="filters-section">
        <h3 class="filters-title">
          <i class="bi bi-funnel"></i>
          Filtros de Búsqueda
        </h3>
      
      <div class="row">
        <div class="col-md-3 mb-3">
          <label class="form-label">Año *</label>
          <select class="form-select" v-model="filters.year" required>
            <option value="">Seleccione un año</option>
            <option value="2025">2025</option>
            <option value="2024">2024</option>
            <option value="2023">2023</option>
            <option value="2022">2022</option>
            <option value="2021">2021</option>
            <option value="2020">2020</option>
          </select>
        </div>
        
        <div class="col-md-3 mb-3">
          <label class="form-label">Folio</label>
          <input type="text" class="form-control" v-model="filters.folio" placeholder="Ej: PED-2025-001" @keyup.enter="searchOrders">
        </div>
        
        <div class="col-md-3 mb-3">
          <label class="form-label">Proveedor</label>
          <select class="form-select" v-model="filters.supplier">
            <option value="">Todos los proveedores</option>
            <option v-for="supplier in suppliers" :key="supplier.id" :value="supplier.id">
              {{ supplier.name }}
            </option>
          </select>
        </div>
        
        <div class="col-md-3 mb-3">
          <label class="form-label">Clave Presupuestal</label>
          <select class="form-select" v-model="filters.budgetKey">
            <option value="">Todas las claves</option>
            <option v-for="budget in budgetKeys" :key="budget.code" :value="budget.code">
              {{ budget.code }} - {{ budget.description }}
            </option>
          </select>
        </div>
        
        <div class="col-md-3 mb-3">
          <label class="form-label">Tipo de Pedido</label>
          <select class="form-select" v-model="filters.orderType">
            <option value="">Todos los tipos</option>
            <option v-for="orderType in orderTypes" :key="orderType.id" :value="orderType.id">
              {{ orderType.name }}
            </option>
          </select>
        </div>
        
        <div class="col-md-3 mb-3">
          <label class="form-label">Fecha Desde</label>
          <input type="date" class="form-control" v-model="filters.dateFrom">
        </div>
        
        <div class="col-md-3 mb-3">
          <label class="form-label">Fecha Hasta</label>
          <input type="date" class="form-control" v-model="filters.dateTo">
        </div>
        
        <div class="col-md-3 mb-3">
          <label class="form-label">Estado</label>
          <select class="form-select" v-model="filters.status">
            <option value="">Todos los estados</option>
            <option v-for="status in statuses" :key="status.id" :value="status.id">
              {{ status.name }}
            </option>
          </select>
        </div>
      </div>
      
      <div class="row mt-3">
        <div class="col-12">
          <div class="d-flex gap-3 flex-wrap">
            <button type="button" class="btn btn-primary" @click="searchOrders" :disabled="loading">
              <i class="bi bi-search"></i>
              Buscar
            </button>
            <button type="button" class="btn btn-secondary" @click="clearFilters">
              <i class="bi bi-arrow-clockwise"></i>
              Limpiar Filtros
            </button>
            <button type="button" class="btn btn-info" @click="showAdvancedFilters">
              <i class="bi bi-gear"></i>
              Filtros Avanzados
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Estadísticas -->
    <div class="stats-cards" v-if="showStats">
      <div class="stat-card">
        <div class="stat-number">{{ stats.totalOrders }}</div>
        <div class="stat-label">Total de Pedidos</div>
      </div>
      <div class="stat-card">
        <div class="stat-number">${{ formatCurrency(stats.totalAmount) }}</div>
        <div class="stat-label">Monto Total</div>
      </div>
      <div class="stat-card">
        <div class="stat-number">{{ stats.completedOrders }}</div>
        <div class="stat-label">Pedidos Completos</div>
      </div>
      <div class="stat-card">
        <div class="stat-number">{{ stats.pendingOrders }}</div>
        <div class="stat-label">Pedidos Pendientes</div>
      </div>
    </div>

    <!-- Resultados -->
    <div class="results-section">
      <div class="results-header">
        <h3 class="results-title">
          <i class="bi bi-table"></i>
          Resultados de la Consulta
        </h3>
        <div class="export-buttons" v-if="showResults">
          <button type="button" class="btn btn-success" @click="exportToExcel">
            <i class="bi bi-file-earmark-spreadsheet"></i>
            Exportar a Excel
          </button>
          <button type="button" class="btn btn-warning" @click="exportToPDF">
            <i class="bi bi-file-earmark-pdf"></i>
            Exportar a PDF
          </button>
          <button type="button" class="btn btn-info" @click="printReport">
            <i class="bi bi-printer"></i>
            Imprimir
          </button>
        </div>
      </div>

      <!-- Loading -->
      <div v-if="loading" class="loading-spinner">
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">Cargando...</span>
        </div>
        <p class="mt-3">Buscando pedidos...</p>
      </div>

      <!-- No Results -->
      <div v-if="!loading && orders.length === 0 && hasSearched" class="no-results">
        <i class="bi bi-search text-muted mb-3" style="font-size: 3rem;"></i>
        <h4>No se encontraron resultados</h4>
        <p>Intente modificar los filtros de búsqueda para obtener resultados.</p>
      </div>

      <!-- Tabla de Resultados -->
      <div v-if="!loading && orders.length > 0" class="table-container">
        <table class="table table-striped table-hover" id="ordersTable">
          <thead>
            <tr>
              <th>Folio</th>
              <th>Fecha Pedido</th>
              <th>Tipo</th>
              <th>Proveedor</th>
              <th>Estado</th>
              <th>Estado Surtido</th>
              <th>Subtotal</th>
              <th>IVA</th>
              <th>Total</th>
              <th>Observaciones</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(order, index) in orders" :key="order.id_pedido">
              <td>{{ order.folio }}</td>
              <td>{{ formatDate(order.fecha_pedido) }}</td>
              <td><span class="badge bg-secondary">{{ order.id_tipo_pedido_cat_tipo_pedido?.descripcion || 'Normal' }}</span></td>
              <td>{{ order.id_proveedor_cat_proveedor?.razon_social || 'N/A' }}</td>
              <td><span class="badge bg-info">{{ order.id_estado_pedido_cat_estado_pedido?.descripcion || 'Borrador' }}</span></td>
              <td><span class="badge bg-success">{{ order.id_estado_surtido_cat_estado_surtido?.descripcion || 'Completo' }}</span></td>
              <td>${{ order.subtotal?.toLocaleString('es-MX', {minimumFractionDigits: 2}) || '0.00' }}</td>
              <td>${{ order.total_iva?.toLocaleString('es-MX', {minimumFractionDigits: 2}) || '0.00' }}</td>
              <td>${{ order.monto_total?.toLocaleString('es-MX', {minimumFractionDigits: 2}) || '0.00' }}</td>
              <td>{{ order.observaciones || 'Sin observaciones' }}</td>
              <td>
                <button class="btn btn-info btn-sm" @click="showOrderDetail(order)" title="Ver Detalle">
                  <i class="bi bi-eye"></i>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Información inicial -->
      <div v-if="!hasSearched" class="alert alert-info">
        <i class="bi bi-info-circle"></i>
        Seleccione un año y haga clic en "Buscar" para consultar los pedidos.
      </div>
    </div>
  </div>

  <!-- Modal de Detalle de Pedido -->
  <OrderDetailModal 
    :order="selectedOrder" 
    :show="showModal" 
    @close="closeModal"
  />

  <!-- Modal de Filtros Avanzados -->
  <AdvancedFiltersModal 
    :show="showAdvancedModal" 
    @close="closeAdvancedModal"
    @apply="applyAdvancedFilters"
  />
</template>

<script setup>
import { ref, reactive, onMounted, nextTick, watch } from 'vue'
import { pedidoService } from '../services/pedidoService'
import OrderDetailModal from './OrderDetailModal.vue'
import AdvancedFiltersModal from './AdvancedFiltersModal.vue'
import { 
  formatDate, 
  formatCurrency, 
  getCurrentYear, 
  getFirstDayOfYear, 
  getLastDayOfYear,
  handleAPIError 
} from '../utils/helpers.js'
import { API_CONFIG } from '../config/api.js'

// Reactive data
const loading = ref(false)
const hasSearched = ref(false)
const showStats = ref(false)
const showResults = ref(false)
const showModal = ref(false)
const showAdvancedModal = ref(false)
const selectedOrder = ref(null)
const orders = ref([])

// Filters
const filters = reactive({
  year: getCurrentYear(),
  folio: '',
  supplier: '',
  budgetKey: '',
  orderType: '',
  dateFrom: getFirstDayOfYear('2025'),
  dateTo: getLastDayOfYear('2025'),
  status: ''
})

// Stats
const stats = reactive({
  totalOrders: 0,
  totalAmount: 0,
  completedOrders: 0,
  pendingOrders: 0
})

// Sample data for dropdowns
const suppliers = ref([])
const orderTypes = ref([])
const statuses = ref([
  { id: 1, name: 'Completo' },
  { id: 2, name: 'Pendiente' },
  { id: 3, name: 'Parcial' }
])

const budgetKeys = ref([
  { code: '2110', description: 'Materiales de Administración' },
  { code: '2120', description: 'Materiales y Artículos de Construcción' },
  { code: '2140', description: 'Materiales y Artículos Metálicos' },
  { code: '2150', description: 'Material Eléctrico y Electrónico' },
  { code: '2160', description: 'Material de Limpieza' },
  { code: '2170', description: 'Materiales y Útiles de Impresión' }
])


// Función para actualizar fechas cuando cambie el año
const updateDatesForYear = (year) => {
  filters.dateFrom = getFirstDayOfYear(year)
  filters.dateTo = getLastDayOfYear(year)
}

// Watcher para el año
watch(() => filters.year, (newYear) => {
  if (newYear) {
    updateDatesForYear(newYear)
  }
})

// Methods
const searchOrders = async () => {
  if (!filters.year) {
    Swal.fire({
      icon: 'warning',
      title: 'Año requerido',
      text: 'Por favor seleccione un año para realizar la búsqueda.',
      confirmButtonText: 'Entendido',
      confirmButtonColor: '#0D4B76'
    })
    return
  }

  loading.value = true
  hasSearched.value = true
  showStats.value = false
  showResults.value = false

  try {
    // Construir parámetros de búsqueda
    const searchParams = {
      startRowIndex: 1,
      maximumRows: 1000,
      Where: buildWhereClause(),
      OrderBy: 'pedido.id_pedido ASC'
    }

    console.log('Parámetros de búsqueda:', searchParams)
    console.log('URL completa:', `${API_CONFIG.BASE_URL}/pedido/ListaSelAll?${new URLSearchParams(searchParams)}`)

    const response = await pedidoService.getOrders(searchParams)
    console.log('Respuesta completa:', response)
    orders.value = response.pedidos || []
    
    updateStats()
    showStats.value = true
    showResults.value = orders.value.length > 0
    
    // Inicializar DataTable después de que se renderice la tabla
    if (orders.value.length > 0) {
      await nextTick()
      initializeDataTable()
    }
  } catch (error) {
    console.error('Error al buscar pedidos:', error)
    Swal.fire({
      icon: 'error',
      title: 'Error en la búsqueda',
      text: handleAPIError(error),
      confirmButtonText: 'Entendido',
      confirmButtonColor: '#E74C3C'
    })
  } finally {
    loading.value = false
  }
}

const buildWhereClause = () => {
  const conditions = []
  
  // Condición base del Postman: pedidos activos
  conditions.push('pedido.id_estado_pedido = 1')
  
  // Solo agregar filtros que sabemos que funcionan
  if (filters.folio) {
    conditions.push(`pedido.folio LIKE '%${filters.folio}%'`)
  }
  
  if (filters.supplier) {
    conditions.push(`pedido.id_proveedor = ${filters.supplier}`)
  }
  
  if (filters.orderType) {
    conditions.push(`pedido.id_tipo_pedido = ${filters.orderType}`)
  }
  
  if (filters.year) {
    conditions.push(`YEAR(pedido.fecha_pedido) = ${filters.year}`)
  }
  
  if (filters.dateFrom) {
    conditions.push(`pedido.fecha_pedido >= '${filters.dateFrom}'`)
  }
  
  if (filters.dateTo) {
    conditions.push(`pedido.fecha_pedido <= '${filters.dateTo}'`)
  }
  
  if (filters.status) {
    conditions.push(`pedido.id_estado_surtido = ${filters.status}`)
  }
  
  console.log('Filtros aplicados:', {
    folio: filters.folio,
    supplier: filters.supplier,
    orderType: filters.orderType,
    year: filters.year,
    dateFrom: filters.dateFrom,
    dateTo: filters.dateTo,
    status: filters.status
  })
  
  console.log('Condiciones WHERE:', conditions)
  
  // Comentar temporalmente los filtros que pueden causar problemas
  // if (filters.budgetKey) {
  //   conditions.push(`pedido_detalle.clave_presupuestal = '${filters.budgetKey}'`)
  // }
  
  return conditions.join(' AND ')
}

const clearFilters = () => {
  // Limpiar todos los filtros excepto el año
  filters.folio = ''
  filters.supplier = ''
  filters.budgetKey = ''
  filters.orderType = ''
  filters.status = ''
  
  // Mantener el año actual y actualizar las fechas
  updateDatesForYear(filters.year)
  
  // Limpiar resultados y resetear estado
  orders.value = []
  showStats.value = false
  showResults.value = false
  hasSearched.value = false
  
  // Destruir DataTable si existe
  if (window.$ && window.$('#ordersTable').length && window.$.fn.DataTable) {
    try {
      window.$('#ordersTable').DataTable().destroy()
    } catch (e) {
      console.log('No había DataTable que destruir')
    }
  }
  
  // Mostrar notificación de éxito
  Swal.fire({
    icon: 'success',
    title: 'Filtros Limpiados',
    text: 'Todos los filtros han sido restablecidos. El año se mantiene en ' + filters.year,
    confirmButtonText: 'Perfecto',
    confirmButtonColor: '#27AE60',
    timer: 2000,
    timerProgressBar: true
  })
}

const showAdvancedFilters = () => {
  showAdvancedModal.value = true
}

const closeAdvancedModal = () => {
  showAdvancedModal.value = false
}

const applyAdvancedFilters = (advancedFilters) => {
  // Aplicar filtros avanzados
  Object.assign(filters, advancedFilters)
  searchOrders()
  closeAdvancedModal()
}

const showOrderDetail = (order) => {
  selectedOrder.value = order
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
  selectedOrder.value = null
}

const updateStats = () => {
  stats.totalOrders = orders.value.length
  stats.totalAmount = orders.value.reduce((sum, order) => sum + (order.monto_total || 0), 0)
  stats.completedOrders = orders.value.filter(o => o.id_estado_surtido === 1).length
  stats.pendingOrders = orders.value.filter(o => o.id_estado_surtido !== 1).length
}

// Función para extraer proveedores únicos de los pedidos
const extractUniqueSuppliers = (ordersList) => {
  const supplierMap = new Map()
  
  ordersList.forEach(order => {
    if (order.id_proveedor_cat_proveedor) {
      const supplier = order.id_proveedor_cat_proveedor
      if (!supplierMap.has(supplier.id_proveedor)) {
        supplierMap.set(supplier.id_proveedor, {
          id: supplier.id_proveedor,
          name: supplier.razon_social
        })
      }
    }
  })
  
  // Convertir Map a Array y ordenar por nombre
  suppliers.value = Array.from(supplierMap.values()).sort((a, b) => 
    a.name.localeCompare(b.name)
  )
  
  console.log('Proveedores extraídos:', suppliers.value)
}

// Función para extraer tipos de pedido únicos de los pedidos
const extractUniqueOrderTypes = (ordersList) => {
  const orderTypeMap = new Map()
  
  ordersList.forEach(order => {
    if (order.id_tipo_pedido_cat_tipo_pedido) {
      const orderType = order.id_tipo_pedido_cat_tipo_pedido
      if (!orderTypeMap.has(orderType.id_tipo_pedido)) {
        orderTypeMap.set(orderType.id_tipo_pedido, {
          id: orderType.id_tipo_pedido,
          name: orderType.descripcion
        })
      }
    }
  })
  
  // Convertir Map a Array y ordenar por nombre
  orderTypes.value = Array.from(orderTypeMap.values()).sort((a, b) => 
    a.name.localeCompare(b.name)
  )
  
  console.log('Tipos de pedido extraídos:', orderTypes.value)
}

// Función para cargar todos los catálogos al inicializar
const loadCatalogs = async () => {
  try {
    console.log('Cargando catálogos...')
    const catalogs = await pedidoService.getCatalogs()
    console.log('Catálogos recibidos:', catalogs)
    
    // Cargar estados de surtido (solo si se obtienen datos válidos)
    if (catalogs.estadosSurtido && Array.isArray(catalogs.estadosSurtido) && catalogs.estadosSurtido.length > 0) {
      statuses.value = catalogs.estadosSurtido.map(estado => ({
        id: estado.id_estado_surtido,
        name: estado.descripcion
      })).sort((a, b) => a.name.localeCompare(b.name))
      
      console.log('Estados cargados desde catálogo:', statuses.value)
    } else {
      console.log('No se encontraron estados de surtido en el catálogo, usando estados estáticos')
      // Mantener los estados estáticos que ya están definidos
    }
    
    // Cargar tipos de pedido
    if (catalogs.tiposPedido && Array.isArray(catalogs.tiposPedido) && catalogs.tiposPedido.length > 0) {
      orderTypes.value = catalogs.tiposPedido.map(tipo => ({
        id: tipo.id_tipo_pedido,
        name: tipo.descripcion
      })).sort((a, b) => a.name.localeCompare(b.name))
      
      console.log('Tipos de pedido cargados desde catálogo:', orderTypes.value)
    } else {
      console.log('No se encontraron tipos de pedido en el catálogo')
    }
    
    // Cargar proveedores
    if (catalogs.proveedores && Array.isArray(catalogs.proveedores) && catalogs.proveedores.length > 0) {
      suppliers.value = catalogs.proveedores.map(proveedor => ({
        id: proveedor.id_proveedor,
        name: proveedor.razon_social
      })).sort((a, b) => a.name.localeCompare(b.name))
      
      console.log('Proveedores cargados desde catálogo:', suppliers.value)
    } else {
      console.log('No se encontraron proveedores en el catálogo')
    }
    
  } catch (error) {
    console.error('Error al cargar catálogos:', error)
    console.log('Usando datos estáticos para estados')
    // Los estados estáticos ya están definidos, no necesitamos hacer nada más
  }
}

// Las funciones formatDate y formatCurrency ahora se importan desde helpers.js

const initializeDataTable = () => {
  console.log('Inicializando DataTable básico...')
  
  // Destruir DataTable existente si existe
  if (window.$ && window.$('#ordersTable').length && window.$.fn.DataTable) {
    try {
      window.$('#ordersTable').DataTable().destroy()
      console.log('DataTable anterior destruido')
    } catch (e) {
      console.log('No había DataTable anterior que destruir')
    }
  }
  
  // Inicializar DataTable SIN botones de exportación
  if (window.$ && window.$.fn.DataTable) {
    try {
      const table = window.$('#ordersTable').DataTable({
      responsive: true,
      language: {
        url: '//cdn.datatables.net/plug-ins/1.13.6/i18n/es-ES.json'
      },
      pageLength: 25,
        order: [[1, 'desc']], // Ordenar por fecha descendente
      columnDefs: [
          { targets: [10], orderable: false } // Columna de acciones no ordenable
        ],
        autoWidth: false,
        scrollX: true
      })
      
      console.log('DataTable básico inicializado correctamente:', table)
      
    } catch (error) {
      console.error('Error al inicializar DataTable:', error)
    }
  } else {
    console.error('DataTable no está disponible')
  }
}


// Función para exportar a Excel usando XLSX
const exportToExcel = () => {
  try {
    console.log('Generando archivo Excel...')
    
    if (!orders.value || orders.value.length === 0) {
      Swal.fire({
        icon: 'warning',
        title: 'Sin datos',
        text: 'No hay datos para exportar. Realiza una búsqueda primero.',
        confirmButtonText: 'Entendido',
        confirmButtonColor: '#0D4B76'
      })
      return
    }
    
    // Mostrar loading
    Swal.fire({
      title: 'Generando Excel...',
      text: 'Por favor espera mientras se procesa el archivo',
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading()
      }
    })
    
    // Preparar los datos
    const headers = [
      'Folio', 'Fecha Pedido', 'Tipo', 'Proveedor', 'Estado', 
      'Estado Surtido', 'Subtotal', 'IVA', 'Total', 'Observaciones'
    ]
    
    const data = orders.value.map(order => [
      order.folio || '',
      formatDate(order.fecha_pedido) || '',
      order.id_tipo_pedido_cat_tipo_pedido?.descripcion || '',
      order.id_proveedor_cat_proveedor?.razon_social || '',
      order.id_estado_pedido_cat_estado_pedido?.descripcion || '',
      order.id_estado_surtido_cat_estado_surtido?.descripcion || '',
      formatCurrency(order.subtotal) || '',
      formatCurrency(order.total_iva) || '',
      formatCurrency(order.monto_total) || '',
      order.observaciones || ''
    ])
    
    // Crear el workbook
    const workbook = {
      SheetNames: ['Pedidos'],
      Sheets: {
        'Pedidos': {
          '!ref': `A1:${String.fromCharCode(65 + headers.length - 1)}${data.length + 1}`,
          '!cols': headers.map(() => ({ wch: 20 }))
        }
      }
    }
    
    // Agregar headers
    headers.forEach((header, index) => {
      const cellRef = String.fromCharCode(65 + index) + '1'
      workbook.Sheets['Pedidos'][cellRef] = { v: header, t: 's' }
    })
    
    // Agregar datos
    data.forEach((row, rowIndex) => {
      row.forEach((cell, colIndex) => {
        const cellRef = String.fromCharCode(65 + colIndex) + (rowIndex + 2)
        workbook.Sheets['Pedidos'][cellRef] = { v: cell, t: 's' }
      })
    })
    
    // Generar el archivo
    const fileName = `Pedidos_${filters.year || new Date().getFullYear()}_${new Date().getMonth() + 1}_${new Date().getDate()}.xlsx`
    
    // Usar la librería XLSX
    if (window.XLSX) {
      const wbout = window.XLSX.write(workbook, { bookType: 'xlsx', type: 'array' })
      const blob = new Blob([wbout], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
      
      // Crear enlace de descarga
      const link = document.createElement('a')
      link.href = URL.createObjectURL(blob)
      link.download = fileName
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      
      console.log('Archivo Excel generado y descargado:', fileName)
      
      // Mostrar notificación de éxito
      Swal.fire({
        icon: 'success',
        title: '¡Excel Generado!',
        text: `El archivo ${fileName} se ha descargado correctamente`,
        confirmButtonText: 'Perfecto',
        confirmButtonColor: '#27AE60',
        timer: 3000,
        timerProgressBar: true
      })
    } else {
      console.error('Librería XLSX no está disponible')
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'La librería para generar Excel no está disponible',
        confirmButtonText: 'Entendido',
        confirmButtonColor: '#E74C3C'
      })
    }
    
  } catch (error) {
    console.error('Error al exportar a Excel:', error)
    Swal.fire({
      icon: 'error',
      title: 'Error al generar Excel',
      text: error.message,
      confirmButtonText: 'Entendido',
      confirmButtonColor: '#E74C3C'
    })
  }
}

const exportToPDF = () => {
  try {
    console.log('Generando archivo PDF...')
    
    if (!orders.value || orders.value.length === 0) {
      Swal.fire({
        icon: 'warning',
        title: 'Sin datos',
        text: 'No hay datos para exportar. Realiza una búsqueda primero.',
        confirmButtonText: 'Entendido',
        confirmButtonColor: '#0D4B76'
      })
      return
    }
    
    // Mostrar loading
    Swal.fire({
      title: 'Generando PDF...',
      text: 'Por favor espera mientras se procesa el archivo',
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading()
      }
    })
    
    // Crear nuevo documento PDF
    const { jsPDF } = window.jspdf
    const doc = new jsPDF('landscape', 'mm', 'a4')
    
    // Configurar colores
    const primaryColor = [13, 75, 118] // #0D4B76
    const lightGray = [248, 249, 250] // #F8F9FA
    const darkGray = [108, 117, 125] // #6C757D
    
    // Título del documento
    doc.setFontSize(20)
    doc.setTextColor(...primaryColor)
    doc.text('REPORTE DE PEDIDOS', 20, 20)
    
    // Información del reporte
    doc.setFontSize(12)
    doc.setTextColor(...darkGray)
    doc.text(`Año: ${filters.year || new Date().getFullYear()}`, 20, 30)
    doc.text(`Fecha de generación: ${new Date().toLocaleDateString('es-MX')}`, 20, 35)
    doc.text(`Total de registros: ${orders.value.length}`, 20, 40)
    
    // Preparar datos para la tabla
    const headers = [
      'Folio', 'Fecha Pedido', 'Tipo', 'Proveedor', 'Estado', 
      'Estado Surtido', 'Subtotal', 'IVA', 'Total', 'Observaciones'
    ]
    
    const data = orders.value.map(order => [
      order.folio || '',
      formatDate(order.fecha_pedido) || '',
      order.id_tipo_pedido_cat_tipo_pedido?.descripcion || '',
      order.id_proveedor_cat_proveedor?.razon_social || '',
      order.id_estado_pedido_cat_estado_pedido?.descripcion || '',
      order.id_estado_surtido_cat_estado_surtido?.descripcion || '',
      formatCurrency(order.subtotal) || '',
      formatCurrency(order.total_iva) || '',
      formatCurrency(order.monto_total) || '',
      order.observaciones || ''
    ])
    
    // Generar tabla con autoTable
    doc.autoTable({
      head: [headers],
      body: data,
      startY: 50,
      styles: {
        fontSize: 8,
        cellPadding: 3,
        overflow: 'linebreak',
        halign: 'left'
      },
      headStyles: {
        fillColor: primaryColor,
        textColor: [255, 255, 255],
        fontStyle: 'bold'
      },
      alternateRowStyles: {
        fillColor: lightGray
      },
      columnStyles: {
        0: { halign: 'center', cellWidth: 25 }, // Folio
        1: { halign: 'center', cellWidth: 25 }, // Fecha
        2: { halign: 'center', cellWidth: 20 }, // Tipo
        3: { cellWidth: 50 }, // Proveedor
        4: { halign: 'center', cellWidth: 20 }, // Estado
        5: { halign: 'center', cellWidth: 25 }, // Estado Surtido
        6: { halign: 'right', cellWidth: 25 }, // Subtotal
        7: { halign: 'right', cellWidth: 20 }, // IVA
        8: { halign: 'right', cellWidth: 25 }, // Total
        9: { cellWidth: 40 } // Observaciones
      },
      margin: { left: 20, right: 20 },
      pageBreak: 'auto',
      didDrawPage: function (data) {
        // Pie de página
        doc.setFontSize(8)
        doc.setTextColor(...darkGray)
        doc.text(`Página ${data.pageNumber}`, data.settings.margin.left, doc.internal.pageSize.height - 10)
        doc.text(`Generado el ${new Date().toLocaleString('es-MX')}`, doc.internal.pageSize.width - 60, doc.internal.pageSize.height - 10)
      }
    })
    
    // Calcular totales
    const totalSubtotal = orders.value.reduce((sum, order) => sum + (order.subtotal || 0), 0)
    const totalIVA = orders.value.reduce((sum, order) => sum + (order.total_iva || 0), 0)
    const totalGeneral = orders.value.reduce((sum, order) => sum + (order.monto_total || 0), 0)
    
    // Agregar resumen al final
    const finalY = doc.lastAutoTable.finalY + 10
    doc.setFontSize(12)
    doc.setTextColor(...primaryColor)
    doc.text('RESUMEN FINANCIERO', 20, finalY)
    
    doc.setFontSize(10)
    doc.setTextColor(...darkGray)
    doc.text(`Subtotal Total: ${formatCurrency(totalSubtotal)}`, 20, finalY + 10)
    doc.text(`IVA Total: ${formatCurrency(totalIVA)}`, 20, finalY + 15)
    doc.text(`Total General: ${formatCurrency(totalGeneral)}`, 20, finalY + 20)
    
    // Generar el archivo
    const fileName = `Pedidos_${filters.year || new Date().getFullYear()}_${new Date().getMonth() + 1}_${new Date().getDate()}.pdf`
    
    // Descargar el PDF
    doc.save(fileName)
    
    console.log('Archivo PDF generado y descargado:', fileName)
    
    // Mostrar notificación de éxito
    Swal.fire({
      icon: 'success',
      title: '¡PDF Generado!',
      text: `El archivo ${fileName} se ha descargado correctamente`,
      confirmButtonText: 'Perfecto',
      confirmButtonColor: '#27AE60',
      timer: 3000,
      timerProgressBar: true
    })
    
  } catch (error) {
    console.error('Error al exportar a PDF:', error)
    Swal.fire({
      icon: 'error',
      title: 'Error al generar PDF',
      text: error.message,
      confirmButtonText: 'Entendido',
      confirmButtonColor: '#E74C3C'
    })
  }
}

const printReport = () => {
  try {
    if (!orders.value || orders.value.length === 0) {
      Swal.fire({
        icon: 'warning',
        title: 'Sin datos',
        text: 'No hay datos para imprimir. Realiza una búsqueda primero.',
        confirmButtonText: 'Entendido',
        confirmButtonColor: '#0D4B76'
      })
      return
    }
    
    Swal.fire({
      title: '¿Imprimir reporte?',
      text: 'Se abrirá la ventana de impresión del navegador',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#0D4B76',
      cancelButtonColor: '#6C757D',
      confirmButtonText: 'Sí, imprimir',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        // Crear ventana de impresión
        const printWindow = window.open('', '_blank', 'width=800,height=600')
        
        // Preparar contenido HTML para impresión
        const printContent = generatePrintContent()
        
        printWindow.document.write(printContent)
        printWindow.document.close()
        
        // Esperar un poco más para que se cargue completamente el contenido
        setTimeout(() => {
          printWindow.focus()
          
          // Detectar si el usuario cancela la impresión
          const beforePrint = () => {
            console.log('Iniciando impresión...')
          }
          
          const afterPrint = () => {
            console.log('Impresión completada o cancelada')
            // Cerrar la ventana después de un delay
            setTimeout(() => {
              printWindow.close()
            }, 500)
          }
          
          // Agregar event listeners
          printWindow.addEventListener('beforeprint', beforePrint)
          printWindow.addEventListener('afterprint', afterPrint)
          
          // Ejecutar la impresión
          printWindow.print()
          
          // Fallback: cerrar después de 3 segundos si no se detecta el evento
          setTimeout(() => {
            if (!printWindow.closed) {
              printWindow.close()
            }
          }, 3000)
          
        }, 500)
      }
    })
  } catch (error) {
    console.error('Error al imprimir:', error)
    Swal.fire({
      icon: 'error',
      title: 'Error al imprimir',
      text: 'No se pudo generar la vista de impresión',
      confirmButtonText: 'Entendido',
      confirmButtonColor: '#E74C3C'
    })
  }
}

// Función para generar el contenido HTML de impresión
const generatePrintContent = () => {
  const currentDate = new Date().toLocaleDateString('es-MX')
  const currentTime = new Date().toLocaleTimeString('es-MX')
  
  // Calcular totales
  const totalSubtotal = orders.value.reduce((sum, order) => sum + (order.subtotal || 0), 0)
  const totalIVA = orders.value.reduce((sum, order) => sum + (order.total_iva || 0), 0)
  const totalGeneral = orders.value.reduce((sum, order) => sum + (order.monto_total || 0), 0)
  
  // Generar información de filtros aplicados
  const appliedFilters = []
  if (filters.year) appliedFilters.push(`Año: ${filters.year}`)
  if (filters.folio) appliedFilters.push(`Folio: ${filters.folio}`)
  if (filters.supplier) {
    const supplierName = suppliers.value.find(s => s.id == filters.supplier)?.name || filters.supplier
    appliedFilters.push(`Proveedor: ${supplierName}`)
  }
  if (filters.orderType) {
    const orderTypeName = orderTypes.value.find(t => t.id == filters.orderType)?.name || filters.orderType
    appliedFilters.push(`Tipo de Pedido: ${orderTypeName}`)
  }
  if (filters.status) {
    const statusName = statuses.value.find(s => s.id == filters.status)?.name || filters.status
    appliedFilters.push(`Estado: ${statusName}`)
  }
  if (filters.dateFrom) appliedFilters.push(`Fecha Desde: ${formatDate(filters.dateFrom)}`)
  if (filters.dateTo) appliedFilters.push(`Fecha Hasta: ${formatDate(filters.dateTo)}`)
  
  const filtersText = appliedFilters.length > 0 ? appliedFilters.join(' | ') : 'Sin filtros aplicados'
  
  return `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Reporte de Pedidos - ${filters.year || new Date().getFullYear()}</title>
      <style>
        @page {
          margin: 1cm;
          size: A4 landscape;
        }
        
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          font-size: 12px;
          line-height: 1.4;
          color: #333;
          background: white;
        }
        
        .print-header {
          text-align: center;
          margin-bottom: 20px;
          border-bottom: 3px solid #0D4B76;
          padding-bottom: 15px;
        }
        
        .print-title {
          font-size: 24px;
          font-weight: bold;
          color: #0D4B76;
          margin-bottom: 10px;
        }
        
        .print-info {
          display: flex;
          justify-content: space-between;
          margin-bottom: 20px;
          font-size: 11px;
          color: #666;
        }
        
        .print-filters {
          margin-top: 10px;
          padding: 8px;
          background-color: #f8f9fa;
          border-left: 4px solid #0D4B76;
          font-size: 10px;
          word-wrap: break-word;
        }
        
        .print-table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 20px;
          font-size: 10px;
        }
        
        .print-table th {
          background-color: #0D4B76;
          color: white;
          padding: 8px 4px;
          text-align: center;
          font-weight: bold;
          border: 1px solid #0D4B76;
        }
        
        .print-table td {
          padding: 6px 4px;
          border: 1px solid #ddd;
          text-align: left;
        }
        
        .print-table tr:nth-child(even) {
          background-color: #f8f9fa;
        }
        
        .print-table tr:hover {
          background-color: #e9ecef;
        }
        
        .text-center { text-align: center; }
        .text-right { text-align: right; }
        .text-left { text-align: left; }
        
        .print-summary {
          margin-top: 20px;
          padding: 15px;
          background-color: #f8f9fa;
          border: 1px solid #dee2e6;
          border-radius: 5px;
        }
        
        .print-summary h3 {
          color: #0D4B76;
          margin-bottom: 10px;
          font-size: 14px;
        }
        
        .print-summary-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 5px;
          font-size: 11px;
        }
        
        .print-summary-total {
          font-weight: bold;
          font-size: 12px;
          border-top: 2px solid #0D4B76;
          padding-top: 5px;
          margin-top: 10px;
        }
        
        .print-footer {
          margin-top: 20px;
          text-align: center;
          font-size: 10px;
          color: #666;
          border-top: 1px solid #ddd;
          padding-top: 10px;
        }
        
        @media print {
          body { -webkit-print-color-adjust: exact; }
          .print-table th { -webkit-print-color-adjust: exact; }
          .print-table tr:nth-child(even) { -webkit-print-color-adjust: exact; }
        }
      </style>
    </head>
    <body>
      <div class="print-header">
        <h1 class="print-title">REPORTE DE PEDIDOS</h1>
      </div>
      
      <div class="print-info">
        <div>
          <strong>Año:</strong> ${filters.year || new Date().getFullYear()}<br>
          <strong>Total de registros:</strong> ${orders.value.length}
        </div>
        <div>
          <strong>Fecha de generación:</strong> ${currentDate}<br>
          <strong>Hora:</strong> ${currentTime}
        </div>
      </div>
      
      <div class="print-filters">
        <strong>Filtros aplicados:</strong> ${filtersText}
      </div>
      
      <table class="print-table">
        <thead>
          <tr>
            <th>Folio</th>
            <th>Fecha Pedido</th>
            <th>Tipo</th>
            <th>Proveedor</th>
            <th>Estado</th>
            <th>Estado Surtido</th>
            <th>Subtotal</th>
            <th>IVA</th>
            <th>Total</th>
            <th>Observaciones</th>
          </tr>
        </thead>
        <tbody>
          ${orders.value.map(order => `
            <tr>
              <td class="text-center">${order.folio || ''}</td>
              <td class="text-center">${formatDate(order.fecha_pedido) || ''}</td>
              <td class="text-center">${order.id_tipo_pedido_cat_tipo_pedido?.descripcion || ''}</td>
              <td class="text-left">${order.id_proveedor_cat_proveedor?.razon_social || ''}</td>
              <td class="text-center">${order.id_estado_pedido_cat_estado_pedido?.descripcion || ''}</td>
              <td class="text-center">${order.id_estado_surtido_cat_estado_surtido?.descripcion || ''}</td>
              <td class="text-right">${formatCurrency(order.subtotal) || ''}</td>
              <td class="text-right">${formatCurrency(order.total_iva) || ''}</td>
              <td class="text-right">${formatCurrency(order.monto_total) || ''}</td>
              <td class="text-left">${order.observaciones || ''}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
      
      <div class="print-summary">
        <h3>RESUMEN FINANCIERO</h3>
        <div class="print-summary-row">
          <span>Subtotal Total:</span>
          <span>${formatCurrency(totalSubtotal)}</span>
        </div>
        <div class="print-summary-row">
          <span>IVA Total:</span>
          <span>${formatCurrency(totalIVA)}</span>
        </div>
        <div class="print-summary-row print-summary-total">
          <span>TOTAL GENERAL:</span>
          <span>${formatCurrency(totalGeneral)}</span>
        </div>
      </div>
      
      <div class="print-footer">
        <p>Reporte generado automáticamente por el Sistema de Consulta de Pedidos CAASIM</p>
        <p>${currentDate} - ${currentTime}</p>
      </div>
    </body>
    </html>
  `
}

// Lifecycle
onMounted(async () => {
  // Configurar fechas por defecto para el año actual
  updateDatesForYear(filters.year)
  
  // Cargar todos los catálogos al inicializar
  await loadCatalogs()
})
</script>

<style scoped>
/* Estilos para aplicación web de escritorio */
.main-container {
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(13, 75, 118, 0.1);
  padding: 30px;
  margin: 20px auto;
  max-width: 1400px;
  width: 95%;
}

.page-header {
  background: linear-gradient(135deg, #0D4B76 0%, #1A6B9F 100%);
  color: white;
  padding: 25px;
  border-radius: 12px;
  margin-bottom: 30px;
  box-shadow: 0 4px 15px rgba(13, 75, 118, 0.3);
}

.page-title {
  font-size: 2rem;
  font-weight: 600;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 15px;
}

.page-subtitle {
  font-size: 1.1rem;
  opacity: 0.9;
  margin: 10px 0 0 0;
}

.filters-section {
  background: #F8F9FA;
  border: 2px solid #E9ECEF;
  border-radius: 12px;
  padding: 25px;
  margin-bottom: 30px;
}

.filters-title {
  color: #0D4B76;
  font-weight: 600;
  font-size: 1.3rem;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.form-label {
  font-weight: 600;
  color: #0D4B76;
  margin-bottom: 8px;
}

.form-control, .form-select {
  border: 2px solid #E9ECEF;
  border-radius: 8px;
  padding: 12px 15px;
  font-size: 0.95rem;
  transition: all 0.3s ease;
}

.form-control:focus, .form-select:focus {
  border-color: #1A6B9F;
  box-shadow: 0 0 0 0.2rem rgba(26, 107, 159, 0.25);
}

.btn-primary {
  background: linear-gradient(135deg, #0D4B76 0%, #1A6B9F 100%);
  border: none;
  border-radius: 8px;
  padding: 12px 25px;
  font-weight: 600;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(13, 75, 118, 0.3);
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(13, 75, 118, 0.4);
}

.btn-success {
  background: linear-gradient(135deg, #27AE60 0%, #2ECC71 100%);
  border: none;
  border-radius: 8px;
  padding: 12px 25px;
  font-weight: 600;
  transition: all 0.3s ease;
}

.btn-warning {
  background: linear-gradient(135deg, #F39C12 0%, #E67E22 100%);
  border: none;
  border-radius: 8px;
  padding: 12px 25px;
  font-weight: 600;
  color: white;
  transition: all 0.3s ease;
}

.btn-info {
  background: linear-gradient(135deg, #3498DB 0%, #2980B9 100%);
  border: none;
  border-radius: 8px;
  padding: 8px 15px;
  font-weight: 600;
  transition: all 0.3s ease;
}

.results-section {
  background: white;
  border-radius: 12px;
  padding: 25px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.results-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 15px;
}

.results-title {
  color: #0D4B76;
  font-weight: 600;
  font-size: 1.4rem;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 10px;
}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.stat-card {
  background: linear-gradient(135deg, #0D4B76 0%, #1A6B9F 100%);
  color: white;
  padding: 20px;
  border-radius: 12px;
  text-align: center;
  box-shadow: 0 4px 15px rgba(13, 75, 118, 0.3);
}

.stat-number {
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 5px;
}

.stat-label {
  font-size: 0.9rem;
  opacity: 0.9;
}

.table-container {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.table {
  margin: 0;
  font-size: 0.9rem;
}

.table thead th {
  background: linear-gradient(135deg, #0D4B76 0%, #1A6B9F 100%);
  color: white;
  border: none;
  padding: 15px 10px;
  font-weight: 600;
  text-align: center;
  vertical-align: middle;
}

.table tbody td {
  padding: 12px 10px;
  vertical-align: middle;
  border-bottom: 1px solid #E9ECEF;
  text-align: center;
}

.table tbody tr:hover {
  background-color: #F8F9FA;
}

.loading-spinner {
  text-align: center;
  padding: 40px;
}

.no-results {
  text-align: center;
  padding: 40px;
  color: #6C757D;
}

.export-buttons {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.alert-info {
  background: #CCE5FF;
  border-color: #1A6B9F;
  color: #004085;
}

/* Estilos para pantallas grandes */
@media (min-width: 1200px) {
  .main-container {
    max-width: 1600px;
    margin: 20px auto;
  }
  
  .filters-section .row {
    margin: 0 -10px;
  }
  
  .filters-section .col-md-3 {
    padding: 0 10px;
  }
}

@media (min-width: 1400px) {
  .main-container {
    max-width: 1800px;
  }
}

/* Estilos para pantallas medianas */
@media (max-width: 1199px) and (min-width: 992px) {
  .main-container {
    max-width: 1200px;
    margin: 20px auto;
  }
}

/* Estilos para pantallas pequeñas */
@media (max-width: 768px) {
  .page-title {
    font-size: 1.5rem;
  }
  
  .results-header {
    flex-direction: column;
    align-items: stretch;
  }
  
  .export-buttons {
    justify-content: center;
  }
  
  .stats-cards {
    grid-template-columns: 1fr;
  }
  
  .main-container {
    margin: 10px;
    padding: 20px;
  }
}
</style>
