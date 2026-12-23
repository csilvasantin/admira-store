# Estado de reproducción por dispositivo / Device playback status

## Español

Abre https://www.admira.store/reproduccion/?lang=es e inicia sesión. La página muestra la señal física de cada dispositivo registrado y su última señal confirmada, con un resumen de dispositivos, reproducciones y alertas. Se consulta cada 15 segundos mientras la pestaña está visible; Actualizar fuerza una lectura. Experto permanece oculto. Esta vista es de solo lectura: no pausa ni recupera el player y no cambia playlists.

Los estados son Reproduciendo (`playing`), Pausado (`paused`), Reproducción detenida (`stalled`), Sin conexión (`offline`), En espera (`standby`), Esperando señal (`waiting`) y Desconocido (`unknown`). Pausa, detención y desconexión generan alerta; una nueva señal de reproducción la elimina. Un latido indica presencia: por sí solo no confirma reproducción. Un dispositivo con señal conocida anterior a 330 segundos está sin conexión. La ausencia de datos, el formato antiguo sin estado explícito y un fallo de lectura del origen producen Desconocido, sin atribuir una caída al dispositivo.

Para comprobar una parada, consulta la vista y pausa el player real autorizado: debe pasar a Pausado con alerta. Reanuda el mismo player y comprueba Reproduciendo sin alerta. Una prueba de caída requiere esperar a que caduque la señal; no equivale a simular la interfaz. El monitor no inicia estas acciones. Al perder la sesión se borran las tarjetas y el resumen y se ofrece Iniciar sesión. Un fallo de lectura tampoco conserva un estado verde anterior como si fuera actual.

## English

Open https://www.admira.store/reproduccion/?lang=en and sign in. The page shows each registered device’s physical player signal and last confirmed signal, with device, playback and alert totals. It refreshes every 15 seconds while the tab is visible; Refresh requests a new read. Expert remains hidden. This view is read-only: it does not pause or recover a player or change playlists.

States are Playing (`playing`), Paused (`paused`), Playback stopped (`stalled`), Offline (`offline`), On standby (`standby`), Waiting for signal (`waiting`) and Unknown (`unknown`). Pause, stopped playback and disconnection raise alerts; a fresh playing signal clears the alert. Heartbeats establish presence, not playback by themselves. A known signal older than 330 seconds is offline. Missing data, legacy telemetry without explicit playback state and a failed source read produce Unknown without attributing a device failure.

To verify a stop, open the view and pause an authorized real player: it should become Paused with an alert. Resume the same player and confirm Playing without an alert. Verifying a disconnection requires waiting for signal expiry; a UI simulation is insufficient. The monitor initiates none of these actions. Session expiry clears cards and totals and offers Sign in. Failed reads also remove earlier green states rather than implying current playback.

## Contrato compartido / Shared contract

- Store: `GET /api/reproduccion`; TV uses the same server projection and state policy.
- Existing site-bound session, including established test-agent sessions. Unauthenticated reads return JSON 401; unsupported methods return 405. Every query parameter is rejected with 400.
- The complete `/reproduccion/` directory, including HTML, JavaScript and CSS, requires a valid server session. The page does not rely on a client-only gate.
- Fixed server inventory. Opaque `dNN` device IDs and translated labels are stable in both views. The browser cannot select a source device, host or URL.
- Response: `{ok:true,refreshedAt,devices:[{id,label:{es,en},state,alert,lastSeen,updatedAt}],summary:{total,playing,alerts}}`. Timestamps are milliseconds or null; `refreshedAt` records the successful read.
- No source payloads, network identifiers, source URLs, user identities, credentials, cookies or secrets are returned. Requests and responses use `private, no-store`; no cross-origin read is granted.
- Implementation: `functions/_playback-state.mjs`, `functions/api/reproduccion.js`, `functions/_perimetro.js`, `reproduccion/`. Browser transport: `reproduccion/monitor.mjs`.
- This documents a web capability. No new MCP tool or hardware-control permission is introduced. Existing MCP tools retain their contracts.

## Verificación y entrega / Verification and release

El código implementa el contrato. La prueba física, las evidencias de parada y recuperación, el sello publicado, la paridad TV/Store y la reversión se registran en la misión Yokup antes de declarar completada la entrega. / Code implements the contract. Real-player stop and recovery evidence, release signature, TV/Store parity and rollback must be recorded in the Yokup mission before declaring delivery complete.

Publicación exclusivamente mediante `./deploy.sh` desde Mac Studio. / Publish exclusively through `./deploy.sh` from Mac Studio.
