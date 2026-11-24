export type NavSection = 'inicio' | 'ventas' | 'clientes' | 'cobros' | 'reportes' | 'configuracion';

export interface SaleTransaction {
  id: string;
  cliente: string;
  concepto: string;
  monto: number;
  metodo: 'CoDi' | 'Efectivo' | 'Tarjeta' | 'Transferencia';
  estado: 'Confirmado' | 'Pendiente' | 'En proceso';
  hora: string;
  fecha: string;
}

export interface Customer {
  id: string;
  nombre: string;
  telefono: string;
  email?: string;
  totalCompras: number;
  saldoPendiente: number;
  ultimaVisita: string;
  pedidosTotales: number;
}

export interface CodiPaymentRequest {
  id: string;
  monto: number;
  concepto: string;
  clienteNombre?: string;
  vigenciaMinutos: number;
  estado: 'Generado' | 'Cobrado' | 'Expirado';
  referencia: string;
  fechaCreacion: string;
}
