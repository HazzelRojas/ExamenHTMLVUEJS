// Configuración de la API
export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_BASE_URL,
  AUTH_URL: import.meta.env.VITE_API_AUTH_URL,
  CREDENTIALS: {
    username: import.meta.env.VITE_API_USERNAME,
    password: import.meta.env.VITE_API_PASSWORD
  }
}

// Configuración de DataTables
export const DATATABLE_CONFIG = {
  language: {
    url: '//cdn.datatables.net/plug-ins/1.13.6/i18n/es-ES.json'
  },
  responsive: true,
  pageLength: 25,
  order: [[1, 'desc']], // Ordenar por fecha descendente
  columnDefs: [
    { targets: [10], orderable: false } // Columna de acciones no ordenable
  ],
  buttons: [
    {
      extend: 'excel',
      text: '<i class="bi bi-file-earmark-spreadsheet"></i> Excel',
      className: 'btn btn-success btn-sm',
      filename: `Pedidos_${new Date().getFullYear()}_${new Date().getMonth() + 1}_${new Date().getDate()}`
    },
    {
      extend: 'pdf',
      text: '<i class="bi bi-file-earmark-pdf"></i> PDF',
      className: 'btn btn-danger btn-sm',
      filename: `Pedidos_${new Date().getFullYear()}_${new Date().getMonth() + 1}_${new Date().getDate()}`,
      orientation: 'landscape',
      pageSize: 'A4'
    },
    {
      extend: 'print',
      text: '<i class="bi bi-printer"></i> Imprimir',
      className: 'btn btn-secondary btn-sm'
    }
  ]
}

// Configuración de catálogos
export const CATALOGS = {
  TIPOS_PEDIDO: [
    { value: 'NORMAL', label: 'Normal' },
    { value: 'URGENTE', label: 'Urgente' },
    { value: 'PROGRAMADO', label: 'Programado' },
    { value: 'ESPECIAL', label: 'Especial' }
  ],
  
  ESTADOS: [
    { value: 'COMPLETO', label: 'Completo' },
    { value: 'PENDIENTE', label: 'Pendiente' },
    { value: 'PARCIAL', label: 'Parcial' }
  ],
  
  PRIORIDADES: [
    { value: 'ALTA', label: 'Alta' },
    { value: 'MEDIA', label: 'Media' },
    { value: 'BAJA', label: 'Baja' }
  ],
  
  ESTADOS_ENTREGA: [
    { value: 'ENTREGADO', label: 'Entregado' },
    { value: 'EN_TRANSITO', label: 'En Tránsito' },
    { value: 'PENDIENTE_ENTREGA', label: 'Pendiente de Entrega' },
    { value: 'RETRASADO', label: 'Retrasado' }
  ],
  
  DEPARTAMENTOS: [
    { value: 'ADMIN', label: 'Administración' },
    { value: 'OBRAS', label: 'Obras Públicas' },
    { value: 'SALUD', label: 'Salud' },
    { value: 'EDUCACION', label: 'Educación' },
    { value: 'SEGURIDAD', label: 'Seguridad Pública' }
  ]
}
