// Rutas de la app. Las que tienen parámetros exponen una función para armar el path.

export const ROUTES = {
  login: { path: '/login', title: 'Ingresar' },
  inicio: { path: '/', title: 'Inicio' },
  miCuenta: { path: '/mi-cuenta', title: 'Mi cuenta' },

  pasajeros: { path: '/pasajeros', title: 'Pasajeros' },
  pasajeroNuevo: { path: '/pasajeros/nuevo', title: 'Nuevo pasajero' },
  pasajero: { path: '/pasajeros/:id', title: 'Ficha del pasajero' },
  pasajeroEditar: { path: '/pasajeros/:id/editar', title: 'Editar pasajero' },

  programas: { path: '/programas', title: 'Programas' },
  programa: { path: '/programas/:id', title: 'Programa' },

  viajes: { path: '/viajes', title: 'Viajes' },
  viajeNuevo: { path: '/viajes/nuevo', title: 'Nuevo viaje' },
  viaje: { path: '/viajes/:id', title: 'Viaje' },

  vuelos: { path: '/vuelos', title: 'Vuelos' },
  pagos: { path: '/pagos', title: 'Pagos' },

  instituciones: { path: '/instituciones', title: 'Instituciones' },
  institucion: { path: '/instituciones/:id', title: 'Institución' },

  pasaportes: { path: '/pasaportes', title: 'Pasaportes por vencer' },
  administracion: { path: '/administracion', title: 'Administración' },

  imprimirFicha: { path: '/imprimir/ficha/:id', title: 'Ficha del alumno' },
  imprimirRecibo: { path: '/imprimir/recibo/:id', title: 'Recibo' },
  imprimirViaje: { path: '/imprimir/viaje/:id', title: 'Pasajeros del viaje' },
} as const;

export const rutaPasajero = (id: number) => `/pasajeros/${id}`;
export const rutaPasajeroEditar = (id: number) => `/pasajeros/${id}/editar`;
export const rutaPrograma = (id: number) => `/programas/${id}`;
export const rutaViaje = (id: number) => `/viajes/${id}`;
export const rutaInstitucion = (id: number) => `/instituciones/${id}`;
export const rutaImprimirFicha = (id: number) => `/imprimir/ficha/${id}`;
export const rutaImprimirRecibo = (id: number) => `/imprimir/recibo/${id}`;
