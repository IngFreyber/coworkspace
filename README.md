# CoworkSpace

Frontend de una plataforma de reservas de espacios de coworking (salas de reuniones, escritorios
compartidos, oficinas privadas y salas de conferencias). Construido como prueba técnica: no hay
backend, todos los datos viven en memoria dentro de la aplicación.

- **Demo en vivo:** https://coworkspace-ashy.vercel.app
- **Repositorio:** https://github.com/IngFreyber/coworkspace
- **Video funcionamiento aplicacion:** https://jam.dev/c/90849e9d-9636-4d37-9e97-7a7cd031c29f

## Tecnologías

- Angular 18 (standalone components, sin NgModules)
- TypeScript en modo estricto
- Tailwind CSS para el diseño
- Angular Material, usado únicamente para el set de iconos (`MatIconModule`)
- Signals de Angular para el estado de la aplicación
- Jest + jest-preset-angular para pruebas unitarias

## Cómo ejecutar el proyecto

Requiere Node 20+ y npm.

```bash
npm install
npm start
```

La app queda disponible en `http://localhost:4200`.

Otros comandos útiles:

```bash
npm test              # pruebas unitarias (Jest)
npm run test:watch    # pruebas en modo watch
npm run test:coverage # pruebas con reporte de cobertura
npm run build          # build de producción en dist/coworkspace
```

## Arquitectura

El código está organizado por *features*, con una capa de dominio (`core`) separada de la
presentación:

```
src/app/
  core/
    models/     interfaces y enums del dominio (Space, Reservation, estados, etc.)
    data/       datos mock (los espacios y reservas de ejemplo de la prueba)
    utils/      funciones puras de fecha/hora (sin dependencias de Angular)
    rules/      ReservationRulesService: las 5 reglas de negocio, como métodos puros
    state/      SpaceStore y ReservationStore, basados en signals
    services/   NotificationService (toasts) y ReportService (RF-05)
    errors/     GlobalErrorHandler
  shared/
    ui/         componentes reutilizables (badge de estado, contenedor de toasts)
    forms/      validadores reactivos para el formulario de reservas
  features/
    spaces/               RF-01, listado de espacios
    reservations/          RF-02 (formulario) y RF-04 (gestión/listado)
    occupancy-calendar/     RF-03
    reports/                RF-05
```

La decisión central fue aislar las reglas de negocio (`ReservationRulesService`) de todo lo demás:
son funciones puras que reciben datos y devuelven un booleano, sin depender de Angular ni del
estado de la aplicación. Eso permite testearlas exhaustivamente sin `TestBed` y reutilizarlas tanto
en los validadores del formulario (feedback inmediato) como en el store (`ReservationStore.create`),
que revalida todo antes de confirmar una reserva en lugar de confiar en que el formulario ya lo hizo.

El estado se maneja con signals en dos stores (`SpaceStore`, `ReservationStore`), inyectables con
`providedIn: 'root'`. No se usó NgRx: para el alcance de esta prueba habría sido más ceremonia que
beneficio real.

## Reglas de negocio y decisiones propias

Las 5 reglas del enunciado (RN-01 a RN-05) están implementadas en `reservation-rules.service.ts`,
con sus tests en el archivo `.spec.ts` correspondiente. Un par de puntos donde tuve que decidir algo
que el enunciado no dejaba 100% explícito:

- **RN-01 (overbooking):** el ejemplo del enunciado dice que una reserva de 10:00 a 12:00 bloquea
  tanto 11:00-13:00 como 12:00-14:00. Esto último no se solapa bajo la lógica estándar de intervalos
  (una empieza justo cuando termina la otra), pero como el enunciado lo da como ejemplo explícito de
  lo que no se permite, la comparación de rangos horarios lo trata como conflicto.
- **Número de asistentes:** RN-05 exige validar la capacidad del espacio, pero RF-02 no lista ese
  campo entre los datos del formulario. Se agregó como campo obligatorio ("Número de asistentes")
  porque sin él la regla no se puede aplicar.
- **Cancelación con penalización:** se modela como un estado propio (`cancelled-with-penalty`,
  distinto de `cancelled`), calculado automáticamente al cancelar según la anticipación respecto al
  inicio de la reserva.
- **Reporte de ocupación:** además de los 4 datos que pide RF-05, el reporte muestra también la
  cantidad de "cancelaciones con penalización" del espacio en el período. RN-04 dice explícitamente
  que ese tipo de cancelación "se registra en el reporte", y este es el único reporte de la app.
- Un espacio en estado "En mantenimiento" no se puede reservar (el botón queda deshabilitado en el
  listado y la opción no es seleccionable en el formulario); es una interpretación propia, no algo
  que pidiera el enunciado punto por punto, pero de otra forma ese estado no tendría ningún efecto.
- **Regla adicional — no reservar un horario ya pasado:** ninguna de las RN-01 a RN-05 impide crear
  una reserva para una fecha/hora que ya ocurrió. Se agregó `isInTheFuture()` con el mismo patrón que
  las demás reglas (validador en el formulario + revalidación en `ReservationStore.create`), tras
  detectar el hueco probando la app ya desplegada.

## Pruebas

Cobertura enfocada principalmente en la capa de dominio (reglas de negocio, stores, servicios) y en
la lógica de cada componente de feature (validaciones de formulario, filtros, acciones de
cancelar/completar). Se puede ver el detalle con:

```bash
npm run test:coverage
```

## Notas

- No hay backend: los espacios y reservas de ejemplo están en `core/data`, y toda la persistencia es
  en memoria (signals). Recargar la página reinicia los datos a su estado inicial.
- El diseño es responsive: navegación con menú hamburguesa en mobile, y las tablas (calendario,
  listado de reservas) usan scroll horizontal en pantallas angostas en lugar de romper el layout.
- La fecha "de hoy" se calcula con un helper propio (`todayIso()`) en vez de
  `new Date().toISOString()`, porque este último formatea en UTC y puede devolver el día siguiente al
  real cerca de la medianoche en husos horarios negativos (por ejemplo, Colombia).
