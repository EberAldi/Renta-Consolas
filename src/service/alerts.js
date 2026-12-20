import Swal from 'sweetalert2'

// Alertas con el estilo de NXSUS; la apariencia vive en assets/nxsus.css (.swal2-*)
const alerts = Swal.mixin({
  buttonsStyling: false,
  reverseButtons: true,
  customClass: {
    confirmButton: 'nx-btn nx-btn--primary',
    cancelButton: 'nx-btn nx-btn--secondary',
  },
})

// Contenido compartido por los dos puntos de venta
export const metodoPagoHtml = `
  <div class="nx-alert-stack">
    <button type="button" id="btn-efectivo" class="nx-btn nx-btn--primary">Efectivo</button>
    <button type="button" id="btn-qr" class="nx-btn nx-btn--secondary">QR de Mercado Pago</button>
  </div>
`

export const qrPagoHtml = ({ qr, initPoint, total }) => `
  <div class="nx-alert-stack nx-alert-qr">
    <img src="${qr}" alt="Código QR para pagar con Mercado Pago" />
    <strong>$${total}</strong>
    <a href="${initPoint}" target="_blank" rel="noopener">Abrir Mercado Pago</a>
    <p id="estadoPago" role="status">Esperando pago</p>
  </div>
`

export function mostrarEstadoPago(aprobado) {
  const el = document.getElementById('estadoPago')
  if (!el) return
  el.textContent = aprobado ? 'Pago aprobado' : 'Pago rechazado'
  el.className = aprobado ? 'nx-alert-ok' : 'nx-alert-error'
}

export const nombreMetodo = (metodo) => (metodo === 'efectivo' ? 'Efectivo' : 'Mercado Pago')

export default alerts
