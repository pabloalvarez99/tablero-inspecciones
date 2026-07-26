# Fórmulas de reemplazo

Celdas listas para pegar. Cada una reemplaza algo que hoy está mal calculado o
escrito a mano.

Separador de argumentos: **coma**, igual que las fórmulas actuales de la planilla.
Si tu hoja usa punto y coma, cambia todas las `,` por `;`.

> Prueba cada una en una **columna nueva al lado** de la original. Compara resultados
> unos días. Recién después reemplaza.

---

## 1. Cumplimiento — una sola fórmula para toda la columna

**Lo que hay hoy** (celda `G35`, columna "Cumple a 14 días"):

```excel
=ARRAYFORMULA(SI($E35<>"", SI(($E35-$D35)<=7,"Cumple","Incumplió NL"), SI((HOY()-$D35)>14,"Incumplimiento NL", SI((HOY()-$D35)>=10,"Por vencer","OK"))))
```

Cuatro problemas: el umbral de la rama entregada dice `7` en la columna de 14; el
`ARRAYFORMULA` envuelve referencias de una sola celda y no hace nada; `HOY()` reescribe
el estado histórico todos los días; y una fecha vacía se marca como incumplimiento.

**Reemplazo.** Pon el límite en `$G$1` y esta única fórmula en `G2`:

```excel
=ARRAYFORMULA(
  SI(LARGO($D$2:$D)=0, "",
    SI($E$2:$E<>"",
       SI($E$2:$E-$D$2:$D <= $G$1, "Cumple", "Incumplió"),
       SI(HOY()-$D$2:$D > $G$1, "Vencido",
          SI(HOY()-$D$2:$D >= $G$1-4, "Por vencer", "OK")))))
```

Cambias el 14 en `$G$1` y se recalcula toda la columna. Sin editar 200 celdas.

---

## 2. Latencia real de subida — por lote, no por turbina

Las turbinas suben en lote: varias comparten la misma fecha de plataforma. Restar
por turbina suma los días de campaña, porque ninguna turbina puede subir antes que el
lote completo.

**Última inspección del lote al que pertenece esta fila:**

```excel
=SI(O(LARGO($E2)=0, LARGO($B2)=0), "",
   MAXIFS($D$2:$D, $B$2:$B, $B2, $E$2:$E, $E2))
```

**Latencia real:**

```excel
=SI(LARGO($E2)=0, "", $E2 - MAXIFS($D$2:$D, $B$2:$B, $B2, $E$2:$E, $E2))
```

Con datos reales: campaña del 08/06 al 03/07, lote subido el 16/07.
Lectura por turbina de la primera máquina: **38 días**. Latencia real: **13 días**.
La diferencia son los 25 días de campaña, que no son tiempo de subida.

---

## 3. Turbinas atrapadas entre la app de captura y la plataforma

El indicador que no existe en ninguna hoja. En el resumen por parque, con
`Worker` en `H` y `Zoomable` en `I`:

```excel
=SI(O(LARGO($D5)=0, LARGO($H5)=0), "", REDONDEAR($D5*$H5) - $I5)
```

Con los datos del 26/07 daba **19 turbinas** en un solo parque: capturadas en la app,
ausentes de la plataforma. Trabajo de terreno hecho, dato trabado.

---

## 4. Total sin doble conteo

**El problema.** El bloque de resumen tiene un parque repetido dentro del rango de la
suma. Publicado 107, real 82.

**Arreglo inmediato** — suma solo la primera aparición de cada parque:

```excel
=SUMAPRODUCTO(($D$5:$D$14) * (CONTAR.SI(DESREF($C$5,0,0,FILA($C$5:$C$14)-FILA($C$5)+1,1), $C$5:$C$14)=1))
```

**Arreglo de fondo** — no teclear el resumen. Calcularlo:

```excel
=QUERY('Detalle WTG'!A2:G,
  "select B, count(C)
   where B is not null
   group by B
   label B 'Parque', count(C) 'Turbinas'", 0)
```

Con `QUERY` el doble conteo es imposible por construcción. Un parque repetido en el
listado no puede duplicar el total.

---

## 5. Antigüedad de lo pendiente

El único indicador que avisa **antes** de que ocurra el incumplimiento:

```excel
=QUERY('Detalle WTG'!A2:G,
  "select B, count(C)
   where E is null and D is not null
   group by B
   label count(C) 'Pendientes de subir'", 0)
```

**Tabla de tramos**, con la antigüedad de cada fila en una columna auxiliar `H`:

```excel
=SI(O(LARGO($D2)=0, LARGO($E2)>0), "", HOY()-$D2)
```

```excel
=CONTAR.SI.CONJUNTO($H$2:$H, ">=8", $H$2:$H, "<="&($G$1-1))
```

**Fecha exacta de vencimiento de cada turbina:**

```excel
=SI(O(LARGO($D2)=0, LARGO($E2)>0), "", $D2 + $G$1)
```

---

## 6. Duración real de la inspección

La planilla tiene los datos y nunca los resta. Con `STOP` en `G` y `Esfuerzo Final` en `H`:

```excel
=SI(O(LARGO($G2)=0, LARGO($H2)=0), "", $H2-$G2)
```

En los datos observados da entre 42 y 74 minutos, mediana ≈ 50, notablemente estable.
La variación diaria de producción no viene de la velocidad del equipo.

**Mediana del parque:**

```excel
=SI(CONTAR($X$2:$X)=0, "", MEDIANA(SI($B$2:$B=$B2, $X$2:$X)))
```

Confirmar con `Ctrl+Shift+Enter` si la hoja no la toma como matricial.

---

## 7. Traslado limpio, sin el standby adentro

Como `Traslado = STOP − Esfuerzo inicio`, toda espera previa a llegar a la turbina
queda anotada como desplazamiento. En un día real: traslado 4:41, standby 4:25,
traslado verdadero 0:16.

```excel
=SI(LARGO($F2)=0, "", MAX(0, $F2 - SI(LARGO($L2)=0, 0, $L2)))
```

Con `F` = Traslado y `L` = Stand by.

---

## 8. Standby sin contar de más

El standby es del **día**, no de la turbina. Anotado repetido en cada máquina de la
jornada, sumar la columna lo multiplica.

**Suma correcta** — un valor por parque y día:

```excel
=SUMAPRODUCTO(
   (CONTAR.SI.CONJUNTO($B$2:$B, $B$2:$B, $D$2:$D, $D$2:$D, $L$2:$L, $L$2:$L)>0) *
   ($L$2:$L) /
   MAX(1, CONTAR.SI.CONJUNTO($B$2:$B, $B$2:$B, $D$2:$D, $D$2:$D, $L$2:$L, $L$2:$L)))
```

**Más simple y más claro:** marca las repeticiones y suma solo las primeras.

```excel
=SI(CONTAR.SI.CONJUNTO($B$2:$B2, $B2, $D$2:$D2, $D2, $L$2:$L2, $L2)>1, "repetido", "contar")
```

```excel
=SUMAR.SI($Y$2:$Y, "contar", $L$2:$L)
```

---

## 9. El estado en una celda, el color derivado

**El problema estructural.** Hoy cuatro estados operativos viven en el color de la
letra: negro, azul, gris y rojo. Eso no se puede filtrar, ni contar, ni sumar; ninguna
fórmula lo lee, y copiar sin formato lo borra. Además es invisible para cualquier
persona con daltonismo, y rojo/verde es justamente el par más frecuente.

**Paso 1** — columna `Estado` con lista desplegable.
`Datos › Validación de datos › Lista de elementos`:

```
INGRESADO
ACREDITACION_LISTA
PROXIMAMENTE
INCUMPLIMIENTO
```

**Paso 2** — el color se deriva del valor.
`Formato › Formato condicional › La fórmula personalizada es`:

```excel
=$Z2="INCUMPLIMIENTO"
```

Un color de fondo por cada regla.

Ahora `=CONTAR.SI($Z:$Z,"INCUMPLIMIENTO")` funciona, el filtro funciona, y el dato
sobrevive a un copiar y pegar.

---

## 10. Tasa de reinspección

18 % del trabajo en los datos observados. Registrado por parque, nunca sumado.

```excel
=SI(LARGO($D5)=0, "", $L5/$D5)
```

**Vuelos reales**, que es el denominador correcto de cualquier promedio de
productividad:

```excel
=$E5 + $L5
```

Con `E` = WTG Inspec y `L` = WTG Reinspeccionadas. En el parque más cargado eran 28
vuelos, no 21. Dividir por 21 subestima el trabajo hecho en un tercio.

---

## 11. Porcentajes ponderados

Promediar porcentajes sin ponderar hace que un parque de 4 turbinas pese lo mismo que
uno de 36.

**Lo que hay:**

```excel
=PROMEDIO(H5:H10)
```

**Reemplazo:**

```excel
=SUMAPRODUCTO($H$5:$H$10, $D$5:$D$10) / SUMA($D$5:$D$10)
```

En los datos observados: 69 % publicado contra 64 % real. Cinco puntos, y la brecha
crece a medida que los parques se desbalancean.

---

## 12. Identificador de turbina normalizado

`WTG 6`, `6` y `WTG-06` son la misma máquina y hoy se ven como tres.

```excel
=SI(LARGO($C2)=0, "",
   "WTG-" & TEXTO(VALOR(EXTRAE($C2, ENCONTRAR("|", SUSTITUIR($C2, " ", "|",
     LARGO($C2)-LARGO(SUSTITUIR($C2, " ", ""))))+1, 10)), "00"))
```

Más simple si el número siempre está al final:

```excel
=SI(LARGO($C2)=0, "", "WTG-" & TEXTO(VALOR(REGEXEXTRACT($C2 & "", "(\d+)\s*$")), "00"))
```

---

## Orden sugerido

| # | Fórmula | Efecto | Riesgo |
|---|---|---|---|
| 1 | Total sin doble conteo (§4) | corrige la cifra que se reporta hacia arriba | ninguno |
| 2 | Antigüedad de lo pendiente (§5) | avisa antes del incumplimiento | ninguno |
| 3 | Latencia por lote (§2) | distingue 13 días de 40 | ninguno |
| 4 | Turbinas atrapadas (§3) | expone el atasco real | ninguno |
| 5 | Cumplimiento corregido (§1) | arregla el bug latente del umbral | bajo |
| 6 | Estado en celda (§9) | habilita filtrar, contar, auditar | medio, hay que recargar |
| 7 | Standby sin contar de más (§8) | elimina la multiplicación | medio |
| 8 | Duración y traslado limpio (§6, §7) | dos indicadores nuevos | bajo |

Los cuatro primeros son columnas nuevas. No modifican nada de lo que ya existe.
