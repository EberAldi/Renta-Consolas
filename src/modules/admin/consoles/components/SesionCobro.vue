<template>

  <Teleport to="body">

    <div
      v-if="sesion"
      class="modal-backdrop"
    >

      <div
        class="modal-box rounded-4 p-4"
        style="background: var(--nx-card); border: 1px solid var(--nx-line)"
      >

        <div
          class="d-flex justify-content-between align-items-center mb-4"
        >

          <div>

            <h4 class="fw-semibold mb-0">
              Cobrar sesión
            </h4>

            <p class="text-body-secondary mb-0">
              {{ sesion.consola.nombre }}
            </p>

          </div>

          <button
            class="btn btn-sm btn-outline-secondary"
            @click="$emit('close')"
           aria-label="Cerrar">
            <font-awesome-icon icon="xmark" />
          </button>

        </div>

        <!-- RESUMEN -->
        <div class="mb-4">

          <div class="d-flex justify-content-between mb-2">
            <span>Horas</span>

            <b>
              {{ sesion.duracionHoras }}h
            </b>
          </div>

          <div class="d-flex justify-content-between mb-2">
            <span>Precio/hora</span>

            <b>
              ${{ Number(sesion.precioHoraAplicado) }}
            </b>
          </div>

          <div v-if="sesion.rentaPagada > 0" class="d-flex justify-content-between mb-2">
            <span>Ya pagado</span>

            <b>
              ${{ sesion.rentaPagada }}
            </b>
          </div>

          <hr>

          <div class="d-flex justify-content-between">
            <span class="fw-semibold">
              {{ sesion.rentaPagada > 0 ? 'Falta' : 'Total' }}
            </span>

            <span
              class="fw-semibold fs-4"
              style="color:var(--nx-text)"
            >
              ${{ total }}
            </span>
          </div>

        </div>

        <!-- QR -->
        <div
          v-if="qrLink"
          class="text-center mb-4"
        >

          <img alt="Código QR de pago"
            :src="qrLink"
            style="width:220px"
          >

          <p class="small text-body-secondary mt-2">
            Escanea para pagar
          </p>

          <a
            :href="paymentLink"
            target="_blank"
            class="nx-btn nx-btn--secondary w-100 mt-2"
          >
            Abrir pago
          </a>

        </div>

        <!-- BOTONES -->
        <div class="d-flex gap-2">

          <button
            class="nx-btn nx-btn--secondary flex-grow-1"
            @click="pagarEfectivo"
          >
            Efectivo
          </button>

          <button
            class="nx-btn nx-btn--primary flex-grow-1"
            @click="generarQR"
          >

            <span
              v-if="loadingQR"
            >
              Generando...
            </span>

            <span
              v-else
            >
              QR MercadoPago
            </span>

          </button>

        </div>

      </div>

    </div>

  </Teleport>

</template>

<script setup>
import {
  computed,
  ref,
} from 'vue'

import Swal from '@/service/alerts'
import api
from '../../../../service/api.js'

const props = defineProps({
  sesion: Object,
})

const emit = defineEmits([
  'close',
  'pagado',
])

const qrLink = ref('')
const paymentLink = ref('')
const loadingQR = ref(false)

// Lo calcula el back con el precio al abrir y descuenta lo ya pagado
const total = computed(() => props.sesion.rentaRestante)

async function pagarEfectivo() {

  try {

    await api.patch(
      `/pagos/sesiones/${props.sesion.id}/efectivo`
    )

    emit('pagado')

  } catch (error) {

    console.error(error)
    Swal.fire({ icon: 'error', title: 'No se pudo cobrar', text: error.response?.data?.message ?? 'No hay conexión con el servidor' })
  }
}

async function generarQR() {

  try {

    loadingQR.value = true

    const { data } = await api.post(
      `/pagos/sesiones/${props.sesion.id}/pago`
    )

    qrLink.value =
      data.qr

    paymentLink.value =
      data.initPoint

  } catch (error) {

    console.error(error)
    Swal.fire({ icon: 'error', title: 'No se pudo cobrar', text: error.response?.data?.message ?? 'No hay conexión con el servidor' })

  } finally {

    loadingQR.value = false
  }
}
</script>

<style scoped>
.modal-backdrop{
  position:fixed;
  inset:0;
  background:rgba(0, 0, 0, 0.68);
  display:flex;
  align-items:center;
  justify-content:center;
  z-index:9999;
}

.modal-box{
  width:100%;
  max-width:420px;
}
</style>