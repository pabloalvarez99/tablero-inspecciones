# Instalación del validador en la planilla

El script corre dentro de Google Sheets. Revisa el detalle todos los días, escribe
los hallazgos en una hoja aparte y manda un correo con lo que está por vencer.

**Nadie tiene que abrir nada.** Esa es la diferencia con el tablero web: el tablero
sirve para investigar, el script sirve para no olvidarse.

---

## Antes de empezar

> **Trabaja sobre una copia.**
> `Archivo › Hacer una copia`. Instala ahí, comprueba durante una semana, y recién
> después lleva el script a la planilla real. Una copia no interrumpe a nadie.

El script está escrito para no poder romper nada:

- Solo **crea** hojas nuevas, todas con prefijo `_`. Nunca escribe sobre las que ya existen.
- La única función que toca una hoja de datos es `agregarListaDeCausas()`, que añade
  una columna **al final** y pide confirmación antes.
- Todo lo demás es lectura.

---

## Pasos

### 1. Abrir el editor

En la planilla: **Extensiones › Apps Script**.

Se abre una pestaña nueva con un archivo `Código.gs` que trae una función vacía.

### 2. Pegar el script

Borra todo lo que haya en el editor y pega el contenido completo de `Codigo.gs`.

Guarda con `Ctrl+S`. Ponle un nombre al proyecto, por ejemplo `Validador de inspecciones`.

### 3. Ajustar la configuración

Al principio del archivo está el bloque `CFG`:

```javascript
const CFG = {
  hojaDetalle: 'Detalle WTG',   // ← el nombre exacto de la hoja a auditar
  hojaErrores: '_Errores',
  hojaResumen: '_Resumen',
  slaDias: 14,                  // ← el límite acordado con el proveedor
  avisarDias: 4,
  destinatarios: [],            // ← vacío = solo a ti
  zona: 'America/Argentina/Buenos_Aires',
  diaPrimero: true              // fechas día/mes/año
};
```

Lo único obligatorio es **`hojaDetalle`**: tiene que coincidir exactamente con el
nombre de la pestaña, incluidas mayúsculas y espacios.

Para que el resumen llegue a más gente:

```javascript
destinatarios: ['coordinador@ejemplo.com', 'jefatura@ejemplo.com'],
```

No hace falta tocar las posiciones de columnas. El script reconoce el encabezado por
su nombre y funciona aunque alguien inserte o mueva una columna.

### 4. Primera ejecución

En el editor, con la función `validarAhora` seleccionada arriba, presiona **Ejecutar**.

Google va a pedir autorización. Es normal la primera vez:

1. **Revisar permisos**
2. Elige tu cuenta
3. Aparece "Google no ha verificado esta aplicación" — es esperable, el script lo
   escribiste tú y no está publicado. Haz clic en **Configuración avanzada** y luego
   en **Ir a Validador de inspecciones (no seguro)**
4. **Permitir**

Los permisos que pide son: leer y escribir esta planilla, y enviar correo como tú.

Al terminar aparece un aviso abajo en la planilla con el conteo de hallazgos, y una
hoja nueva `_Errores`.

### 5. Activar la revisión diaria

Vuelve a la planilla y recárgala. Aparece un menú nuevo: **Validación**.

Ahí: **Activar revisión diaria**.

Desde ese momento, todos los días a las 07:00 el script revisa, arma el resumen y
manda el correo.

---

## El menú

| Opción | Qué hace |
|---|---|
| **Revisar ahora** | Escribe la hoja `_Errores` con los hallazgos |
| **Ver resumen** | Escribe `_Resumen` con avance, antigüedad y lo más atrasado |
| **Enviarme el resumen por correo** | Manda el correo una vez, sin esperar |
| **Activar revisión diaria** | Programa el disparador de las 07:00 |
| **Desactivar revisión diaria** | Lo quita |
| **Agregar lista de causas de standby…** | Crea una columna nueva con lista desplegable |

---

## Qué revisa

**Errores**

- Filas duplicadas por parque + turbina + fecha
- Subida anterior a la inspección, reporte anterior a la subida
- Filas sin parque o sin turbina

**Avisos**

- Fechas ilegibles o posteriores a hoy
- Standby sin causa reconocible
- Standby repetido en varias filas de la misma jornada, que al sumar la columna se
  cuenta varias veces
- El mismo parque escrito de varias formas, que lo convierte en dos parques distintos

**Informativo**

- Filas de resumen o total mezcladas con los datos, que es la causa típica del doble
  conteo en las sumas

---

## Un detalle que importa

La hoja `_Errores` usa **formato condicional**, no color escrito a mano. El color se
deriva del valor de la columna `Severidad`.

Es exactamente al revés de como está hoy en la planilla, donde el estado vive en el
color de la letra y por eso no se puede filtrar, contar ni auditar.

Si copias la hoja `_Errores` sin formato, los datos siguen ahí. Si copias una celda
cuyo estado era el color, no queda nada.

---

## La lista de causas

**Agregar lista de causas de standby…** crea una columna nueva llamada `Causa standby`
con un desplegable de 14 opciones, tomadas del vocabulario que el equipo ya usa:

```
VIENTO_ALTO           impide volar
VIENTO_BAJO           impide el bloqueo hidráulico de la pala
NIEBLA
TORMENTA_ELECTRICA
LLUVIA
CLIENTE
ELEVADOR
CAPACITACION_GWO      ← se puede agendar
CAPACITACION_OTRA     ← se puede agendar
ACREDITACION          ← se puede agendar
FALLA_EQUIPO
SERVICE_TERCERO
CANCELADA
OTRO
```

Mientras la columna esté vacía, el script deduce la causa del texto libre de
`Observaciones`. Cuando alguien la llena, prefiere el valor de la celda.

Es decir: **se puede adoptar de a poco**, sin un día de corte y sin volver a cargar
lo viejo.

Las tres marcadas se pueden agendar. En los datos observados, la mitad de las jornadas
perdidas completas fueron capacitación, no clima. Separarlas es lo que vuelve
accionable el indicador: el viento no se negocia, un curso sí se mueve de semana.

---

## Problemas frecuentes

**"No existe la hoja …"**
El nombre de `CFG.hojaDetalle` no coincide. Cópialo tal cual de la pestaña.

**"No se reconocieron las columnas de parque y turbina"**
El mensaje lista los encabezados que encontró. Agrega el nombre real al bloque
`CAMPOS` del script:

```javascript
parque: ['parque', 'parque eolico', 'sitio', 'planta', 'nombre del sitio'],
```

**El correo no llega**
Revisa spam. Si `destinatarios` está vacío llega a la cuenta que autorizó el script.
Gmail limita a unos 100 correos diarios en cuentas gratuitas; uno por día está lejos.

**Las fechas salen mal**
Si la planilla usa mes/día/año, cambia `diaPrimero: false`.

**Quiero que revise otra hoja también**
Duplica el valor de `CFG.hojaDetalle` y llama a `validarAhora()` dos veces, o mejor:
unifica las dos hojas en un solo esquema. Es la corrección número 15 del documento
`docs/modelo-planillas.md` y resuelve el problema de fondo.

---

## Desinstalar

**Validación › Desactivar revisión diaria**, y borra las hojas `_Errores` y `_Resumen`.

Para sacarlo del todo: **Extensiones › Apps Script**, y elimina el proyecto.

Nada de esto toca los datos originales.
