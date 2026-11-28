<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/banner-dark-es.png">
    <img alt="brand-crit: juzga un logo donde vive, con un panel de personas que nunca lo vieron." src="assets/banner-light-es.png" width="100%">
  </picture>
</p>

<p align="center">
  <a href="https://skills.sh"><img alt="Agent skill" src="https://img.shields.io/badge/agent%20skill-marca%20y%20logo-f1b82d?style=flat-square&labelColor=2b1b0f"></a>
  <img alt="Funciona con Claude Code, Codex y T3 Code" src="https://img.shields.io/badge/funciona%20con-Claude%20Code%20%C2%B7%20Codex%20%C2%B7%20T3%20Code-dce7f5?style=flat-square&labelColor=2b1b0f">
  <img alt="Niveles: light, med y high" src="https://img.shields.io/badge/niveles-light%20%C2%B7%20med%20%C2%B7%20high-fdfcfa?style=flat-square&labelColor=2b1b0f">
  <a href="LICENSE"><img alt="Licencia MIT" src="https://img.shields.io/badge/licencia-MIT-f1b82d?style=flat-square&labelColor=2b1b0f"></a>
</p>

<p align="center">
  <a href="README.md">English</a> · <b>Español</b>
</p>

<p align="center">
  <b>Un logo se ve un segundo, a 16 px, al lado de logos que nadie eligió. Júzgalo ahí.</b>
</p>

```bash
npx skills add wincrack07/brand-crit
```

Después, en [Claude Code](https://claude.com/claude-code), Codex o un hilo de [T3 Code](https://github.com/pingdotgg/t3code): **«critica este logo»**, o `/brand-crit`.

---

## ✦ Qué hace

|   |   |
|---|---|
| **Pone la marca donde vive** | Una lámina con el logo de 16 a 128 px, a un píxel por píxel, sobre fondos claros, oscuros y cargados, en una sola tinta, desenfocado, como lo ve alguien daltónico, en la pestaña del navegador, en el celular, como foto de perfil, en un encabezado, en un recibo y al lado de su competencia. |
| **Pregunta por la marca** | Cuatro preguntas cortas: qué hace y para quién, cómo debería sentirse, al lado de quién aparece y dónde se ve más. Te ofrece lo que supone, así que basta con un «sí». |
| **Critica en nueve revisiones** | Idea, encaje, se distingue, tamaños pequeños, un color, silueta, construcción, letra y color, y riesgos. Cada una se sostiene, queda floja o falla, con lo que vio y dónde. |
| **Detecta lo genérico y lo hecho con IA** | Cuadros con degradado y destellos, el dibujo de siempre de la categoría, swooshes, iniciales en un círculo, letras que casi son letras, ilustraciones que se vuelven una mancha bajo 64 px. |
| **Pregunta a quien nunca lo vio** | Subagentes con el modelo más simple, uno por cada persona de tu público, miran solo imágenes con nombres neutros y dicen qué negocio parece, cómo se siente, si se ve caro, a qué les recuerda y si lo encuentran entre su competencia. |
| **Revisa los archivos del proyecto** | Favicons, íconos de app y de inicio, el manifest, la imagen para compartir links, SVG de logo que necesitan una fuente, PNG sin transparencia, tres `logo.svg` distintos, y un verde del logo que es casi el verde de tu CSS. |
| **Corrige lo seguro** | Íconos, tamaños, transparencia y valores de color sin preguntar. Versiones a un color, para fondo oscuro y pequeña, dibujadas desde tu marca. La marca en sí, solo si tú lo dices. |
| **Compara versiones a ciegas** | Propuestas, o el logo viejo contra el nuevo: cada probador ve una versión bajo una letra neutra, y el reporte dice primero qué pierde la nueva. |

## ✦ Una prueba real

Una panadería de barrio inventada, con un primer logo como suelen salir de un prompt. Nivel `med`: la crítica, un panel de tres y una segunda ronda con una propuesta.

<table>
<tr>
<td width="50%"><b>Primer borrador</b><br><img src="examples/miga/before.svg" alt="El primer borrador: un cuadro con degradado violeta y rosa, una espiga blanca delgada y dos destellos, MIGA en mayúsculas azul marino espaciadas y un lema diminuto"></td>
<td width="50%"><b>Propuesta</b><br><img src="examples/miga/after.svg" alt="La propuesta: una rebanada de pan de molde con corteza gruesa café anaranjada y huecos en la miga, al lado de miga en minúsculas con serifa café oscuro"></td>
</tr>
</table>

<img src="examples/miga/sheet/pixels.png" alt="Las dos versiones a un píxel por píxel: el favicon del primer borrador es un cuadro naranja, el de la propuesta sigue siendo una rebanada de pan">

| El panel dijo | Primer borrador | Propuesta |
|---|---|---|
| Qué negocio | panadería, 3 de 3, *«según dice el texto»* | panadería, 3 de 3, *«por la rebanada de pan»* |
| Cómo se siente | *«moderno»*, *«un poco de app»*, *«de agencia»* | *«cálido»* 3 de 3, *«sencillo»* 3 de 3 |
| A 16 px | *«un cuadrito naranja-rosa con una rayita blanca»* | la rebanada, la corteza y la miga |
| Entre la competencia | lo encontraron, *«el único con degradado»* | lo encontraron, *«el único con rebanada de pan»* |

El panel solo supo que el primer borrador era una panadería por un lema que nadie lee a tamaño real, y su degradado lo hacía destacar por la razón equivocada. El veredicto fue **repensar**. Lo que la propuesta no resolvió también está en el reporte: *«un logo así lo puede hacer cualquiera»*.

La lámina, las dos versiones, las respuestas del panel palabra por palabra y el reporte completo están en [`examples/miga`](examples/miga).

## ✦ Cómo corre una crítica

```mermaid
%%{init: {'theme':'base','themeVariables':{'primaryColor':'#fdfcfa','primaryTextColor':'#2b1b0f','primaryBorderColor':'#2b1b0f','lineColor':'#6f6259','edgeLabelBackground':'#fdfcfa','fontFamily':'Figtree, ui-sans-serif, system-ui, sans-serif','fontSize':'16px'}}}%%
flowchart TB
  subgraph prep [" "]
    direction LR
    A([1 · Brief<br/>producto · sensación · vecinos · dónde]) --> B([2 · Reunir<br/>versiones · archivos]) --> C([3 · Lámina<br/>donde vive])
  end
  subgraph judge [" "]
    direction LR
    D([4 · Crítica<br/>nueve revisiones]) --> E{{5 · Panel<br/>uno por persona}} --> F([6 · Corregir<br/>archivos · versiones]) -.-> G([Reporte<br/>veredicto · panel · límites])
  end
  prep --> judge

  classDef base fill:#fdfcfa,stroke:#2b1b0f,stroke-width:2px,color:#2b1b0f;
  classDef lead fill:#f1b82d,stroke:#2b1b0f,stroke-width:2px,color:#2b1b0f;
  classDef sky fill:#dce7f5,stroke:#2b1b0f,stroke-width:2px,color:#2b1b0f;
  class A,B,D,F,G base;
  class E lead;
  class C sky;
  style prep fill:none,stroke:none;
  style judge fill:none,stroke:none;
```

## ✦ Niveles y modos

| | `light` | `med` (por defecto) | `high` |
|---|---|---|---|
| Crítica | la lámina y las nueve revisiones | igual | igual, con la construcción del vector en detalle |
| Panel | ninguno | 3 personas | 5 personas, más el relevo de la descripción |
| Qué corrige | los archivos del proyecto | más versiones a un color, para fondo oscuro y pequeña | más propuestas dibujadas, nunca aplicadas por su cuenta |

```text
/brand-crit                                     nivel med, sobre el logo en el que trabajas
/brand-crit leve public/logo.svg
/brand-crit high brand/logo.svg --competencia brand/rivales
/brand-crit comparar logo-a.svg logo-b.svg logo-c.svg
/brand-crit comparar --antes v1 brand/logo.svg  el logo de v1 contra el nuevo
/brand-crit archivos                            solo los archivos de logo, íconos y colores
```

En Codex es `$brand-crit`. Otras opciones: `--solo-reporte`, `--sin-preguntas`.

## ✦ El panel

| # | Persona | Qué descubre |
|---|---|---|
| 1 | **El que pasa**, un segundo en una app de delivery o desde el carro | qué se lee de un vistazo y qué no |
| 2 | **El cliente de siempre**, a punto de elegir este tipo de negocio | si parece lo que está buscando |
| 3 | **El desconfiado**, ya le quedaron mal empaques bonitos | qué se ve barato, falso o demasiado esforzado |
| 4 | **Vista cansada**, más de 60, en el celular | qué no se distingue en pequeño |
| 5 | **El de afuera**, otro país u otro idioma | lecturas y asociaciones que los de aquí no ven |

Nunca ven el SVG, el brief ni la crítica, solo PNG con nombres neutros. En `high`, la descripción que cada probador hace de la marca pasa a un subagente nuevo que nunca la vio y la dibuja: lo que sobrevive es lo que la gente recuerda.

## ✦ Los scripts

Solo necesitan Node. Playwright genera los PNG.

```bash
node skills/brand-crit/scripts/sheet.mjs logo.svg,simbolo.svg,logo-oscuro.svg --out lamina --name "Miga" --competitors rivales/
node skills/brand-crit/scripts/files.mjs ruta/al/proyecto
node skills/brand-crit/scripts/icons.mjs simbolo.svg --out public --background "#fbecd0"
```

`sheet.mjs` escribe la lámina, una carpeta del panel por versión bajo una letra al azar, y la clave de respuestas al lado. `icons.mjs` genera el favicon.ico, el ícono de inicio de iPhone y los del manifest a partir del símbolo, e imprime las etiquetas. `files.mjs` imprime hallazgos como estos:

```text
| High   | The 1024×1024 iOS icon has an alpha channel. The App Store rejects it: export it without transparency. |
| High   | The web manifest says /icon-192.png is 192x192, but the file is 180×180. |
| Medium | The logo uses #1f5f4a and the styles use #1e5f4b, almost the same color (ΔE 0.6). Someone picked it by eye: make them one. |
| Low    | No maskable icon in the web manifest, so Android puts the icon on a white plate. |
```

## ✦ Instalación

<table>
<tr><td><b>skills CLI</b></td><td>

```bash
npx skills add wincrack07/brand-crit
```

</td></tr>
<tr><td><b>Manual</b></td><td>

Copia la carpeta `skills/brand-crit` en la carpeta de skills de tu agente: `~/.claude/skills/`, `~/.codex/skills/` o `~/.agents/skills/`. Para compartirla con un repositorio, en su `.claude/skills/` o `.agents/skills/`.

</td></tr>
</table>

**También se activa con frases como:**

> - *«Critica este logo.»*
> - *«¿Funciona el ícono de nuestra app?»*
> - *«¿Cuál de estas tres propuestas de logo elegimos?»*
> - *«¿El logo nuevo es mejor que el viejo?»*
> - *«¿Qué tal mi marca?»*

La skill está escrita en inglés y trabaja en el idioma de tu público: si habla español, el panel, sus preguntas y el reporte van en español.

<details>
<summary><b>Requisitos</b></summary>

- Node 18 o más nuevo para los scripts. Sin paquetes.
- Playwright y Chromium para guardar la lámina como PNG y generar los íconos. Sin ellos, el agente abre la lámina en el navegador que tenga y saca las capturas ahí.
- Para el panel, subagentes que puedan ver imágenes: Claude Code (los probadores usan `haiku`), Codex, o T3 Code con sus herramientas de delegación.

</details>

<details>
<summary><b>Notas y límites</b></summary>

- Un modelo simple no es tu clientela. El panel encuentra lecturas, asociaciones y lo que se pierde en pequeño. No mide lo que la gente ya reconoce de un logo que lleva años viendo.
- La skill nunca dice que un logo es legalmente seguro ni que infringe una marca. Lista los parecidos y recomienda una búsqueda de marcas.
- Las propuestas que dibuja son bocetos. La marca final la dibuja un diseñador.
- Un generador de imágenes da referencias de ambiente, nunca un logo.

</details>

<details>
<summary><b>Archivos</b></summary>

```text
skills/brand-crit/
├── SKILL.md                  el flujo, las nueve revisiones y el reporte
├── agents/openai.yaml        nombre y descripción para Codex
├── scripts/
│   ├── sheet.mjs             pone la marca donde vive y prepara las imágenes del panel
│   ├── files.mjs             revisa los archivos de logo, íconos y colores del proyecto
│   ├── icons.mjs             genera favicon.ico, el ícono de inicio de iPhone y los del manifest
│   └── image-info.mjs        lee tamaños, transparencia y el contenido de un SVG sin decodificar
└── references/
    ├── crit.md               cada revisión en detalle, con tamaños
    ├── tells.md              señales de lo genérico y de la IA, cada una con su arreglo
    ├── panel.md              personas, el brief, el relevo y cómo leer respuestas
    ├── compare.md            propuestas y cambios de marca, a ciegas
    ├── files.md              lo que necesita un producto: favicons, íconos de app, manifest
    └── brief-es.md           las preguntas, las personas y el brief en español
examples/miga/                la prueba real de arriba: las dos versiones, la lámina, los íconos, respuestas y reporte
test/                         node --test test/
```

</details>

---

<p align="center">
  <a href="https://juliosaldana.com"><img src="assets/made-by.png" width="56" alt="Logo de Julio Saldaña"></a><br>
  <sub>Hecho por <a href="https://juliosaldana.com"><b>Julio Saldaña</b></a> · <a href="LICENSE">MIT</a></sub>
</p>
