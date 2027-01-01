import { AreaModel } from '@/figures/AreaModel'
import { QuadBoard } from '@/figures/QuadBoard'
import { areaOf, numbersArea } from '@/figures/spec'
import type { Chapter } from '../types'
import {
  acScene, balanceScene, BinomPuzzle, CommonScene, CornerScene, cutScene, DiagonalScene, DiffNumScene, DiffScene, EqualScene, findSideScene,
  HeightScene, HolesScene, MapScene, MinusScene, pairsScene, pickScene, pqScene, revealScene, ShapesScene, SortScene, splitScene, still, swapScene, trainScene, ZeroScene,
} from './scenes'

export const chapters: Chapter[] = [
  {
    id: 'piezas', title: 'Las piezas', text: 'Qué es una $x$, qué se puede juntar y por qué multiplicar es dibujar rectángulos.',
    lessons: [
      {
        id: 'variable', title: 'La baldosa que se estira', idea: 'Qué es una variable', glyph: 'train', skill: 'variable',
        atajo: { tex: '3x=x+x+x', text: 'Entre el número y la letra siempre hay un «por» escondido. Si sabes cuánto mide $x$, lo demás es contar.' },
        steps: [
          {
            title: 'Una baldosa de largo desconocido', Scene: trainScene(1, 3, 10, 2),
            text: 'La baldosa {AB|verde} mide $x$: un largo que todavía no conocemos, así que se puede estirar. Las {B|amarillas} miden siempre $1$.',
            goal: 'Estira $x$ hasta que el tren llegue a la bandera del 10.',
            after: '$x$ no es un misterio raro: es **un número que aún no has mirado**. Para llegar a la bandera tenía que ser $7$.',
            tutor: 'Antes de tocar nada, pregunta: «¿cuánto crees que tiene que medir la verde?». Que lo diga primero y lo compruebe después.',
          },
          {
            title: 'Dos baldosas iguales', Scene: trainScene(2, 3, 13, 2),
            text: '$2x$ quiere decir $2\\cdot x$: dos baldosas del mismo largo. Si estiras una, la otra se estira igual, porque las dos son la misma $x$.',
            goal: 'Lleva el tren $2x+3$ hasta el 13.',
            after: 'Con $x=5$: $2\\cdot 5+3=13$. En un mismo problema, todas las $x$ valen lo mismo.',
            tutor: 'Pregunta qué pasaría si una baldosa pudiera medir 4 y la otra 6. ¿Seguiría siendo justo llamarlas a las dos $x$?',
          },
          {
            title: 'Descubrir la x con una balanza', Scene: balanceScene({ x: 1, u: 3 }, { x: 0, u: 8 }, 5),
            text: 'Esta balanza está en equilibrio: $x+3$ pesa lo mismo que $8$. Si quitas **lo mismo** de los dos platos, sigue en equilibrio.',
            goal: 'Quita piezas hasta dejar la $x$ sola.',
            after: 'Quitaste $3$ de cada lado: $x=8-3=5$. Eso es resolver una ecuación.',
            tutor: 'Deja que se desequilibre. Ver la balanza caer enseña más que la regla «pasa restando».',
          },
          {
            title: 'Cuando hay dos equis', Scene: balanceScene({ x: 2, u: 1 }, { x: 0, u: 7 }, 3),
            text: 'Ahora hay dos baldosas $x$ y una unidad. Primero limpia las unidades sobrantes y luego reparte.',
            goal: 'Averigua cuánto pesa una sola $x$.',
            after: '$2x+1=7$, quitas $1$ y queda $2x=6$. Repartes en dos: $x=3$.',
          },
          {
            title: 'Ponle un número', text: 'Ya sabes leerlo: $3x+2$ son tres baldosas $x$ y dos unidades.',
            quiz: {
              ask: 'Si $x=4$, ¿cuánto vale $3x+2$?',
              options: [
                { label: '36', why: 'Leíste $3x$ como treinta y cuatro. Entre el $3$ y la $x$ hay un «por» escondido.' },
                { label: '14', ok: true, why: '$3\\cdot 4+2=12+2=14$.' },
                { label: '9', why: '$3x$ es $3$ **por** $4$, no $3$ más $4$.' },
              ],
            },
          },
        ],
      },
      {
        id: 'semejantes', title: 'Juntar lo que se parece', idea: 'Términos semejantes', glyph: 'sort', skill: 'semejantes',
        atajo: { tex: '2x^2+3x^2=5x^2', text: 'Suma cuántas hay y no cambies la forma. Si la parte con letras no es idéntica, no se juntan.' },
        steps: [
          {
            title: 'Tres formas distintas', Scene: ShapesScene,
            text: 'Un {A|cuadrado} de $x$ por $x$, una {AB|tira} de $x$ por $1$ y una {B|unidad} de $1$ por $1$. Su color viene de sus lados: azul con amarillo da verde.',
            goal: 'Mueve $x$ y mira cómo crece cada una.',
            after: 'El cuadrado crece en dos direcciones, la tira en una y la unidad no cambia. Son **formas distintas**, no solo tamaños distintos.',
            tutor: 'Pide que describa con sus palabras cómo crece cada pieza. Si dice «esta crece para los dos lados», ya entendió qué es un cuadrado.',
          },
          {
            title: 'Cada una a su bandeja', Scene: SortScene,
            text: 'Hay nueve piezas revueltas. ¿Cómo las contarías sin confundirte?',
            goal: 'Lleva cada pieza a la bandeja de su forma.',
            after: 'Ordenado se lee solo: $\\A{2x^2}+\\AB{3x}+\\B{4}$. Eso es simplificar.',
          },
          {
            title: '¿Y si miden lo mismo?', Scene: EqualScene,
            text: 'Alguien dice: «$x^2$ y $4x$ son iguales, puedo juntarlos». ¿Tendrá razón?',
            goal: 'Busca un valor de $x$ en el que las dos áreas coincidan.',
            after: 'Coinciden cuando $x=4$, pero solo ahí. Como no coinciden **siempre**, no son semejantes.',
            tutor: 'Buena pregunta para seguir: «¿y para qué valor de $x$ coinciden $x^2$ y $5x$?».',
          },
          {
            title: 'Piezas que restan', Scene: ZeroScene,
            text: 'Una baldosa {N|rayada} vale negativo: es un área que se quita. Junto a una igual positiva, se anulan.',
            goal: 'Toca las piezas rayadas para anularlas.',
            after: '$5x-2x=3x$. Cada pareja de contrarias suma cero.',
          },
          {
            title: 'Simplifica', text: 'Piensa en las bandejas: las $x$ con las $x$, las unidades con las unidades.',
            quiz: {
              ask: '$3x+5+2x-1=\\;?$',
              options: [
                { label: '5x+4', ok: true, why: '$3x+2x=5x$ y $5-1=4$.' },
                { label: '9x', why: 'Juntaste tiras con unidades. Son formas distintas: no caben en la misma bandeja.' },
                { label: '5x+6', why: 'Las tiras están bien. Ojo con las unidades: el $1$ va restando.' },
              ],
            },
          },
        ],
      },
      {
        id: 'areas', title: 'Multiplicar es dibujar', idea: 'Productos como áreas', glyph: 'grid', skill: 'distribuir',
        atajo: { tex: '(x+2)(x+3)', text: 'Dos sumas multiplicadas son un rectángulo de cuatro partes. Cada trozo de un lado saluda a cada trozo del otro.' },
        steps: [
          {
            title: 'Cortar no cambia el área', Scene: cutScene(14, 3, 10, 6),
            text: '$3\\cdot 14$ es un rectángulo de $3$ por $14$. Puedes cortarlo donde quieras: las dos partes siempre suman lo mismo.',
            goal: 'Mueve el corte hasta donde la cuenta te salga más fácil.',
            after: '$3\\cdot 10+3\\cdot 4=30+12=42$. Así multiplicas mentalmente: **cortando en números amables**.',
            tutor: 'El mejor corte es en el 10. Si propone otro que le resulte cómodo, celébralo y comprueben que también da 42.',
          },
          {
            title: 'Ahora con una x', Scene: revealScene({ rows: [[3, '']], cols: [[1, 'x'], [2, '']], from: '3(x+2)' }),
            text: 'El mismo rectángulo, pero un trozo del ancho mide $x$. El alto, $3$, toca **los dos** trozos.',
            goal: 'Toca cada parte para ver su área.',
            after: '$3(x+2)=3x+6$. El $3$ multiplica a todo lo que hay dentro del paréntesis, no solo a lo primero.',
          },
          {
            title: 'Cuatro habitaciones', Scene: revealScene({ rows: [[1, 'x'], [2, '']], cols: [[1, 'x'], [3, '']], from: '(x+2)(x+3)', final: 'x^2+5x+6' }),
            text: 'Si los **dos** lados tienen dos trozos, el rectángulo se parte en cuatro. Fíjate en los colores: cada pieza mezcla los de sus lados.',
            goal: 'Descubre las cuatro áreas.',
            after: 'Las dos verdes son semejantes: $3x+2x=5x$. Este dibujo es la clave de **todo** lo que viene.',
            tutor: 'Este es el paso más importante de la unidad. Vale la pena dibujarlo también en papel con otros números.',
          },
          {
            title: 'El mismo truco con números', Scene: revealScene({ rows: [[10, ''], [2, '']], cols: [[10, ''], [3, '']], from: '12\\cdot 13', final: '156', numbers: true }),
            text: '$12\\cdot 13$ también es un rectángulo de cuatro partes: $(10+2)(10+3)$.',
            goal: 'Descubre las partes y suma.',
            after: '$100+30+20+6=156$. El álgebra no es otro mundo: es la multiplicación de siempre, con letras.',
          },
          {
            title: 'Compruébalo', text: 'Dibújalo en tu cabeza: un cuadrado, dos franjas y una esquina.',
            Scene: still((done) => <AreaModel spec={areaOf([[1, 'x'], [4, '']], [[1, 'x'], [1, '']], { hidden: [[!done, !done], [!done, !done]] })} label="Rectángulo de x más uno por x más cuatro" max={44} />),
            quiz: {
              ask: '$(x+1)(x+4)=\\;?$',
              options: [
                { label: 'x^2+4', why: 'Te quedaste con el cuadrado y la esquina. Faltan las dos franjas.' },
                { label: 'x^2+5x+4', ok: true, why: 'Cuadrado $x^2$, franjas $x+4x=5x$ y esquina $4$.' },
                { label: 'x^2+4x+5', why: 'Se cruzaron: los números se **suman** para las franjas y se **multiplican** para la esquina.' },
              ],
            },
          },
        ],
      },
    ],
  },
  {
    id: 'notables', title: 'Productos con forma', text: 'Tres productos salen tantas veces que conviene reconocer su figura de un vistazo.',
    lessons: [
      {
        id: 'binomio', title: 'El cuadrado que crece', idea: 'Cuadrado de una suma', glyph: 'square', skill: 'binomio',
        atajo: { tex: '(a+b)^2=\\A{a^2}+\\AB{2ab}+\\B{b^2}', text: 'Cuadrado grande, **dos** franjas, cuadrado pequeño. Para $31^2$: $900+60+1$.' },
        steps: [
          {
            title: 'Dos cuadrados no llenan el cuadrado', Scene: BinomPuzzle,
            text: 'Queremos un cuadrado de lado $a+b$. Ya pusimos $\\A{a^2}$ y $\\B{b^2}$, pero quedaron huecos.',
            goal: 'Encaja las dos franjas verdes.',
            after: 'Las dos franjas son la **misma** pieza, $ab$, una de pie y otra acostada. Por eso aparece $2ab$.',
            tutor: 'Deja esta pregunta en el aire: «entonces, ¿$(a+b)^2$ es lo mismo que $a^2+b^2$?». Que responda señalando los huecos.',
          },
          {
            title: '¿Nunca son iguales?', Scene: HolesScene,
            text: 'El error más famoso del álgebra es escribir $(a+b)^2=a^2+b^2$. Mira cuánto falta según los valores.',
            goal: 'Encuentra un caso en el que no falte nada.',
            after: 'Solo pasa si $b=0$, es decir, cuando no hay franjas. En los demás casos faltan exactamente $2ab$.',
          },
          {
            title: 'Calcula como un rayo', Scene: revealScene({ rows: [[20, ''], [1, '']], cols: [[20, ''], [1, '']], from: '21^2', final: '441', numbers: true }),
            text: '¿Cuánto es $21^2$? Piensa en un cuadrado de lado $20+1$.',
            goal: 'Descubre las cuatro partes.',
            after: '$400+20+20+1=441$. Con práctica lo ves de golpe: $20^2$, el doble de $20\\cdot 1$ y $1^2$.',
            tutor: 'Propón un reto de viva voz: $31^2$, $42^2$, $101^2$. Quien lo diga primero explica el dibujo.',
          },
          {
            title: 'Con una x', Scene: revealScene({ rows: [[1, 'x'], [5, '']], cols: [[1, 'x'], [5, '']], from: '(x+5)^2', final: 'x^2+10x+25' }),
            text: 'La misma figura con $a=x$ y $b=5$.',
            goal: 'Descubre las partes de $(x+5)^2$.',
            after: 'El número del medio es el **doble** de $5$, y el último es $5$ **al cuadrado**.',
          },
          {
            title: 'Tu turno', text: 'Sin dibujar: cuadrado, dos franjas, cuadrado.',
            quiz: {
              ask: '$(x+4)^2=\\;?$',
              options: [
                { label: 'x^2+16', why: 'Ese tiene dos huecos: faltan las franjas.' },
                { label: 'x^2+4x+16', why: 'Pusiste una sola franja de $4x$. Hay dos.' },
                { label: 'x^2+8x+16', ok: true, why: '$x^2$, dos franjas de $4x$ y una esquina de $16$.' },
              ],
            },
          },
        ],
      },
      {
        id: 'binomio-resta', title: 'Quitar dos franjas', idea: 'Cuadrado de una resta', glyph: 'minus', skill: 'binomio',
        atajo: { tex: '(a-b)^2=\\A{a^2}-\\N{2ab}+\\B{b^2}', text: 'Es la misma fórmula de la suma con $b$ negativo. El último término siempre suma, porque un cuadrado nunca es negativo.' },
        steps: [
          {
            title: 'La esquina que se quita dos veces', Scene: MinusScene,
            text: 'Tenemos el cuadrado $a^2$ y queremos uno más pequeño, de lado $a-b$. Hay que recortar por dos lados.',
            goal: 'Recorta y mira qué pasa con la esquina.',
            after: 'Por eso el último término es $+b^2$: es la esquina que devolvimos.',
            tutor: 'Para en el segundo recorte y pregunta: «¿cuántas veces hemos quitado esta esquina?».',
          },
          {
            title: 'Es la misma fórmula', Scene: revealScene({ rows: [[1, 'x'], [-3, '']], cols: [[1, 'x'], [-3, '']], from: '(x-3)^2', final: 'x^2-6x+9' }),
            text: 'Aquí está el rectángulo de siempre, pero con un lado negativo: $x-3$ es $x+(-3)$. Las franjas salen {N|rayadas}.',
            goal: 'Descubre las cuatro partes de $(x-3)^2$.',
            after: 'Negativo por negativo da positivo: $(-3)(-3)=9$. Una sola fórmula sirve para la suma **y** para la resta.',
          },
          {
            title: 'Casi redondo', Scene: revealScene({ rows: [[20, ''], [-1, '']], cols: [[20, ''], [-1, '']], from: '19^2', final: '361', numbers: true }),
            text: '$19^2$ parece difícil, pero $19=20-1$.',
            goal: 'Descubre las partes.',
            after: '$400-20-20+1=361$. Parte del número redondo, quita dos franjas y devuelve la esquina.',
          },
          {
            title: 'Cuidado con los signos', text: 'Piensa qué piezas salen rayadas y cuáles no.',
            quiz: {
              ask: '$(x-6)^2=\\;?$',
              options: [
                { label: 'x^2-12x-36', why: 'La esquina es $(-6)(-6)=+36$. Un cuadrado nunca resta.' },
                { label: 'x^2-36', why: 'Faltan las dos franjas de $-6x$.' },
                { label: 'x^2-12x+36', ok: true, why: 'Dos franjas de $-6x$ y una esquina positiva de $36$.' },
              ],
            },
          },
        ],
      },
      {
        id: 'conjugados', title: 'Cortar, girar y pegar', idea: 'Suma por diferencia', glyph: 'ell', skill: 'conjugados',
        atajo: { tex: '(a+b)(a-b)=\\A{a^2}-\\B{b^2}', text: 'Si dos números están a la misma distancia de uno redondo, multiplica así: $48\\cdot 52=50^2-2^2=2496$.' },
        steps: [
          {
            title: 'Una L que quiere ser rectángulo', Scene: DiffScene,
            text: 'A un cuadrado $a^2$ le falta la esquina $b^2$. Su área es $a^2-b^2$, pero tiene una forma incómoda.',
            goal: 'Arrastra la franja de abajo hasta el lado derecho.',
            after: 'El área no cambió y ahora es un rectángulo de lados $a+b$ y $a-b$. ¡Esa es toda la demostración!',
            tutor: 'Háganlo también con papel: recortar la esquina, cortar la franja, girarla y pegarla. Se recuerda para siempre.',
          },
          {
            title: 'Pruébalo con números', Scene: DiffNumScene,
            text: 'Cambia $a$ y $b$, y compara las dos formas de la figura.',
            goal: 'Consigue una figura de área 21.',
            after: 'Con $a=5$ y $b=2$: $25-4=21$, que también es $7\\cdot 3$. Dos caminos, la misma área.',
          },
          {
            title: 'Las franjas se cancelan', Scene: revealScene({ rows: [[1, 'x'], [-3, '']], cols: [[1, 'x'], [3, '']], from: '(x+3)(x-3)', final: 'x^2-9' }),
            text: 'Con el rectángulo de cuatro partes se ve otra razón: una franja suma y la otra resta.',
            goal: 'Descubre las partes de $(x+3)(x-3)$.',
            after: '$+3x$ y $-3x$ se anulan. Por eso este producto **no tiene término del medio**.',
          },
          {
            title: 'Atajo mental', Scene: still((done) => <AreaModel spec={numbersArea([20, -1], [20, 1], [[false, !done], [!done, !done]])} label="Rectángulo de diecinueve por veintiuno" max={40} />),
            text: '$19$ y $21$ están a un paso de $20$: uno por debajo y otro por encima.',
            quiz: {
              ask: '$19\\cdot 21=\\;?$',
              options: [
                { label: '399', ok: true, why: '$(20-1)(20+1)=400-1=399$.' },
                { label: '400', why: 'Cerquísima. Falta quitar la esquinita de $1\\cdot 1$.' },
                { label: '401', why: 'La esquina resta: $+1$ por $-1$ es $-1$.' },
              ],
            },
          },
        ],
      },
    ],
  },
  {
    id: 'factorizar', title: 'Volver al rectángulo', text: 'Factorizar es hacer el camino contrario: tienes el área y buscas los lados.',
    lessons: [
      {
        id: 'comun', title: 'El alto compartido', idea: 'Factor común', glyph: 'common', skill: 'comun',
        atajo: { tex: '6x^2+9x=3x(2x+3)', text: 'Siempre es lo primero que se busca: el mayor número que divide a todos y las letras que están en todos.' },
        steps: [
          {
            title: 'Dos áreas, un mismo alto', Scene: HeightScene,
            text: 'Las piezas $6x$ y $12$ están pegadas porque tienen el mismo alto. Si subes el alto, se hacen más angostas, pero su área no cambia.',
            goal: 'Encuentra el alto más grande que les quede justo a las dos.',
            after: 'El más alto es $6$, así que $6x+12=6(x+2)$. Sumar áreas con el mismo alto es tener **un solo rectángulo**.',
            tutor: 'Prueben el 4 a propósito. ¿Por qué no sirve, si el 12 sí se divide entre 4?',
          },
          {
            title: 'Números y letras', Scene: CommonScene,
            text: 'Ahora las áreas sueltas son $6x^2$ y $9x$. Pueden compartir un número **y** una letra: búscalos por separado.',
            goal: 'Encuentra el alto más grande que les quede justo a las dos.',
            after: 'El más alto es $3x$: $6x^2+9x=3x(2x+3)$. Dentro, $2x$ y $3$ ya no comparten nada.',
          },
          {
            title: '¿Del todo?', text: 'Varias respuestas dan el resultado correcto al multiplicar, pero solo una está factorizada por completo.',
            quiz: {
              ask: 'Factoriza $8x^2+12x$',
              options: [
                { label: '2x(4x+6)', why: 'Es correcto pero no está completo: $4x$ y $6$ todavía comparten un $2$.' },
                { label: '4x(2x+3)', ok: true, why: '$4x\\cdot 2x=8x^2$, $4x\\cdot 3=12x$ y dentro ya no hay nada común.' },
                { label: '4x(2x+12)', why: '$4x\\cdot 12=48x$. También hay que dividir el segundo término.' },
              ],
            },
          },
        ],
      },
      {
        id: 'dif-cuadrados', title: 'La L, al revés', idea: 'Diferencia de cuadrados', glyph: 'ell2', skill: 'dif-cuadrados',
        atajo: { tex: 'x^2-9=(x+3)(x-3)', text: 'Un cuadrado menos otro cuadrado: saca las dos raíces y escribe suma por diferencia.' },
        steps: [
          {
            title: 'Encuentra la esquina', Scene: findSideScene(9),
            text: '$x^2-9$ es un cuadrado al que le falta una esquina de área $9$. Si sabes cuánto mide su lado, ya sabes cortarla y girarla.',
            goal: 'Ajusta el lado de la esquina hasta que su área sea 9.',
            after: 'El lado es $3$ porque $3\\cdot 3=9$. Cortas, giras, pegas: $(x+3)(x-3)$.',
          },
          {
            title: 'Entrena el ojo', Scene: pickScene([
              { tex: 'x^2-16', ok: true, why: '$x^2-4^2$. Sí.' },
              { tex: 'x^2+16', ok: false, why: 'Es una **suma**: no hay esquina que cortar.' },
              { tex: '4x^2-25', ok: true, why: '$(2x)^2-5^2$. Sí: $4x^2$ también es un cuadrado.' },
              { tex: 'x^2-7', ok: false, why: '$7$ no es el cuadrado de ningún número entero.' },
              { tex: '1-y^2', ok: true, why: '$1^2-y^2$. Sí: el $1$ es un cuadrado.' },
              { tex: 'x^2-9x', ok: false, why: '$9x$ no es un cuadrado. Aquí lo que hay es factor común $x$.' },
            ]),
            text: 'Hacen falta tres señales: dos términos, una resta en medio y que **los dos** sean cuadrados.',
            goal: 'Toca las tres que son diferencia de cuadrados.',
            after: 'Dos términos, una resta, dos cuadrados. Si falta una señal, no funciona.',
          },
          {
            title: 'Lados más grandes', text: '$9x^2$ es el área de un cuadrado de lado $3x$, porque $3x\\cdot 3x=9x^2$.',
            quiz: {
              ask: 'Factoriza $9x^2-4$',
              options: [
                { label: '(9x+2)(9x-2)', why: '$9x\\cdot 9x=81x^2$. El lado del cuadrado $9x^2$ es $3x$.' },
                { label: '(3x-2)^2', why: 'Ese lleva término del medio: $9x^2-12x+4$.' },
                { label: '(3x+2)(3x-2)', ok: true, why: 'Raíces $3x$ y $2$: una suma y una diferencia.' },
              ],
            },
          },
          {
            title: 'Un truco de magia', text: 'Dile a alguien que calcule $50^2-49^2$. Mientras escribe $2500-2401$, tú ya lo sabes.',
            quiz: {
              ask: '$50^2-49^2=\\;?$',
              options: [
                { label: '1', why: 'Eso es $(50-49)^2$. Aquí son dos cuadrados restados: $(50+49)(50-49)$.' },
                { label: '99', ok: true, why: '$(50+49)(50-49)=99\\cdot 1$. ¡Basta con sumarlos!' },
                { label: '9801', why: 'Ese es $99^2$. Falta multiplicar por la diferencia, que es $1$.' },
              ],
            },
            tutor: 'Pregunta si funciona con cualquier par de números seguidos, y por qué.',
          },
        ],
      },
      {
        id: 'perfecto', title: 'Cuando sale un cuadrado', idea: 'Trinomio cuadrado perfecto', glyph: 'perfect', skill: 'perfecto',
        atajo: { tex: 'x^2+bx+\\left(\\tfrac{b}{2}\\right)^2', text: 'La mitad del número del medio, al cuadrado. Si coincide con el último, es un cuadrado perfecto.' },
        steps: [
          {
            title: 'Repartir las franjas', Scene: splitScene(6, 9),
            text: 'Tienes $x^2$, seis franjas y nueve unidades. Reparte las franjas entre la derecha y abajo; las unidades rellenan la esquina.',
            goal: 'Busca el reparto en el que la esquina quede exactamente llena.',
            after: 'Mitad y mitad: $3$ y $3$. Los dos lados miden lo mismo, así que el rectángulo es un **cuadrado**: $(x+3)^2$.',
            tutor: 'Pide una predicción antes de mover: «¿dónde pondrías las seis franjas para que salga un cuadrado?».',
          },
          {
            title: 'Completar la esquina', Scene: CornerScene,
            text: 'Ahora faltan las unidades. Las ocho franjas ya están repartidas: cuatro y cuatro.',
            goal: '¿Cuántas unidades completan el cuadrado?',
            after: 'La mitad de $8$ es $4$, y $4^2=16$. Este gesto se llama **completar el cuadrado** y volverá en parábolas, circunferencias y cálculo.',
          },
          {
            title: '¿Es perfecto?', text: 'Prueba rápida: toma el número del medio, saca su mitad y elévala al cuadrado.',
            quiz: {
              ask: '¿Cuál de estos es un cuadrado perfecto?',
              options: [
                { label: 'x^2+10x+16', why: 'La mitad de $10$ es $5$ y $5^2=25$, no $16$. Aunque $16$ sea un cuadrado, no encaja.' },
                { label: 'x^2+10x+25', ok: true, why: 'Mitad de $10$: $5$. Y $5^2=25$. Es $(x+5)^2$.' },
                { label: 'x^2+5x+25', why: 'Haría falta que las franjas fueran $10$: el doble de $5$.' },
              ],
            },
          },
          {
            title: 'Con signo menos', Scene: still((done) => <QuadBoard p={-3} q={-3} extent={3} max={34} labels={done} />, 'x^2-6x+9'),
            text: 'Si el término del medio es negativo, las franjas son {N|rayadas}, pero la esquina sigue siendo positiva.',
            quiz: {
              ask: 'Factoriza $x^2-6x+9$',
              options: [
                { label: '(x-3)^2', ok: true, why: 'El signo del lado es el del término del medio.' },
                { label: '(x+3)^2', why: 'Ese tiene franjas positivas: $+6x$.' },
                { label: '(x+3)(x-3)', why: 'Ese no tiene franjas: da $x^2-9$.' },
              ],
            },
          },
        ],
      },
      {
        id: 'trinomio', title: 'Dos números secretos', idea: 'Trinomios $x^2+bx+c$', glyph: 'tri', skill: 'trinomio',
        atajo: { tex: '(x+p)(x+q)=x^2+(p+q)x+pq', text: 'Busca dos números: **sumados** dan el del medio, **multiplicados** dan el último.' },
        steps: [
          {
            title: 'Que la esquina cierre', Scene: splitScene(5, 6),
            text: 'Cinco franjas y seis unidades. Esta vez no hay mitad exacta, pero quizá se pueda armar un rectángulo.',
            goal: 'Reparte las franjas para que la esquina quede llena.',
            after: '$2$ y $3$: suman $5$ franjas y su esquina tiene $2\\cdot 3=6$. Los lados son $x+2$ y $x+3$.',
          },
          {
            title: 'Empieza por el producto', Scene: pairsScene(12, 7),
            text: 'Para $x^2+7x+12$ no hace falta probar al azar. Hay pocas parejas que multiplicadas den $12$: búscalas ahí.',
            goal: 'Toca la pareja que suma 7.',
            after: '$4+3=7$ y $4\\cdot 3=12$, así que $x^2+7x+12=(x+4)(x+3)$.',
            tutor: 'Pregunta por qué conviene empezar por el producto y no por la suma. ¿Cuántas parejas suman 7 si vale usar negativos?',
          },
          {
            title: 'Números con signos contrarios', Scene: pqScene(2, -8, 1, -1),
            text: 'En $x^2+2x-8$ el producto es negativo. Eso solo pasa si un número es positivo y el otro negativo.',
            goal: 'Encuentra dos números con suma 2 y producto −8.',
            after: '$4$ y $-2$. El de mayor tamaño manda en el signo de la suma.',
          },
          {
            title: 'Dos negativos', Scene: pqScene(-5, 6, 1, 1),
            text: 'En $x^2-5x+6$ el producto es positivo pero la suma es negativa. ¿Qué signos tienen que tener?',
            goal: 'Encuentra dos números con suma −5 y producto 6.',
            after: '$-2$ y $-3$. Producto positivo: signos iguales. Suma negativa: los dos negativos.',
          },
          {
            title: 'Léelo de un vistazo', text: 'Primero el signo del último, luego el del medio.',
            quiz: {
              ask: 'Factoriza $x^2-2x-15$',
              options: [
                { label: '(x+5)(x-3)', why: 'El producto sí es $-15$, pero la suma da $+2$. Cambia los signos.' },
                { label: '(x-5)(x+3)', ok: true, why: '$-5+3=-2$ y $-5\\cdot 3=-15$.' },
                { label: '(x-5)(x-3)', why: 'Dos negativos dan producto $+15$.' },
              ],
            },
          },
        ],
      },
      {
        id: 'trinomio-a', title: 'El truco de las diagonales', idea: 'Trinomios $ax^2+bx+c$', glyph: 'diag', skill: 'trinomio-a',
        atajo: { tex: '\\text{producto }a\\cdot c,\\ \\text{suma }b', text: 'El mismo juego de los dos números secretos, pero con $a\\cdot c$. Si $a=1$, es el caso que ya conoces.' },
        steps: [
          {
            title: 'Las diagonales valen lo mismo', Scene: DiagonalScene,
            text: 'Este es el rectángulo de $(2x+1)(x+3)$. Multiplica las dos piezas de una diagonal y luego las de la otra.',
            goal: 'Compara las dos diagonales.',
            after: 'Siempre pasa: en las dos diagonales se multiplican los mismos cuatro lados, solo que en otro orden.',
            tutor: 'Comprueben la regla en una tabla de multiplicar: elijan cuatro casillas que formen un rectángulo y multipliquen en cruz.',
          },
          {
            title: 'Partir el del medio', Scene: acScene(2, 7, 3),
            text: 'En $2x^2+7x+3$ conocemos una diagonal: $2\\cdot 3=6$. Así que las franjas verdes son dos números con producto $6$ y suma $7$.',
            goal: 'Elige la pareja y mira cómo aparecen los lados.',
            after: '$7x=6x+x$. Con las cuatro piezas puestas, cada lado es lo que comparten su fila o su columna.',
          },
          {
            title: 'Otra vez, con más parejas', Scene: acScene(3, 10, 8),
            text: 'Ahora $3x^2+10x+8$. La diagonal da $3\\cdot 8=24$.',
            goal: 'Busca dos números con producto 24 y suma 10.',
            after: '$6$ y $4$. Mismo juego, números más grandes.',
          },
          {
            title: 'Cierra el rectángulo', text: 'Calcula $a\\cdot c$, busca la pareja y lee los lados. Si dudas, multiplica para comprobar.',
            quiz: {
              ask: 'Factoriza $2x^2+5x+3$',
              options: [
                { label: '(2x+1)(x+3)', why: 'Las franjas serían $6x+x=7x$, y necesitamos $5x$.' },
                { label: '(2x+3)(x+1)', ok: true, why: 'Franjas $2x+3x=5x$ y esquina $3$.' },
                { label: '(x+3)(x+2)', why: 'Al multiplicar empieza con $x^2$, y aquí hay $2x^2$.' },
              ],
            },
          },
        ],
      },
      {
        id: 'agrupacion', title: 'Cuatro piezas, un marco', idea: 'Agrupación', glyph: 'group', skill: 'agrupacion',
        atajo: { tex: '(x+2)(y+3)', text: 'Cuatro términos: ponlos en una cuadrícula donde cada fila y cada columna compartan algo.' },
        steps: [
          {
            title: 'Acomoda las piezas', Scene: swapScene([[1, 'ax'], [1, 'by'], [1, 'bx'], [1, 'ay']], 'ax+ay+bx+by=(a+b)(x+y)'),
            text: 'Estas cuatro áreas forman un rectángulo solo si cada fila y cada columna tienen un lado en común.',
            goal: 'Intercambia piezas hasta que todos los lados tengan nombre.',
            after: 'Las piezas que no comparten nada van en **diagonal**. Los lados salen solos: $(a+b)(x+y)$.',
          },
          {
            title: 'Con números dentro', Scene: swapScene([[1, 'xy'], [6, ''], [3, 'x'], [2, 'y']], 'xy+3x+2y+6=(x+2)(y+3)'),
            text: 'Ahora $xy+3x+2y+6$. Pregúntate qué comparte cada pareja.',
            goal: 'Acomoda las piezas en el marco.',
            after: '$xy$ y $6$ no comparten nada: a la diagonal.',
          },
          {
            title: 'Escrito en una línea', Scene: still(() => <AreaModel spec={areaOf([[1, 'x'], [2, '']], [[1, 'y'], [3, '']], { byPos: true })} label="Rectángulo de x más dos por y más tres" max={44} />),
            text: 'En el cuaderno se escribe por filas: $xy+3x+2y+6=x(y+3)+2(y+3)$. El paréntesis repetido es… ¡un factor común!',
            quiz: {
              ask: '$x(y+3)+2(y+3)=\\;?$',
              options: [
                { label: '2x(y+3)', why: 'Hay $x$ veces $(y+3)$ **más** $2$ veces $(y+3)$: se suman, no se multiplican.' },
                { label: '(x+2)(y+3)', ok: true, why: '$x$ veces algo, más $2$ veces lo mismo, son $x+2$ veces ese algo.' },
                { label: '(x+2)(y+3)^2', why: 'El paréntesis se saca una sola vez, como cualquier factor común.' },
              ],
            },
            tutor: 'Compárenlo con «tres manzanas más dos manzanas». El paréntesis entero hace de manzana.',
          },
        ],
      },
      {
        id: 'mapa', title: 'El mapa de todo', idea: 'El patrón que los une', glyph: 'map', skill: 'patron',
        atajo: { tex: '(x+p)(x+q)', text: 'Iguales: cuadrado perfecto. Opuestos: diferencia de cuadrados. Uno es cero: factor común. No son tres fórmulas, son tres lugares del mismo mapa.' },
        steps: [
          {
            title: 'Una sola fórmula', Scene: MapScene,
            text: 'Cada punto del mapa es un producto $(x+p)(x+q)$. Los casos con nombre propio son **caminos especiales** del mapa.',
            goal: 'Mueve el punto hasta encontrar los tres casos famosos.',
            after: 'Todo sale de $x^2+(p+q)x+pq$. Si entiendes este mapa, no necesitas memorizar tres reglas.',
            tutor: 'Pregunta qué ocurre al cruzar un camino: ¿qué franja desaparece o cambia de signo?',
          },
          {
            title: '¿Por dónde empiezo?', text: 'El orden ayuda: primero **factor común**, después **cuenta los términos**. Dos: mira si es diferencia de cuadrados. Tres: mira si es cuadrado perfecto y, si no, busca los números secretos. Cuatro: agrupa.',
            quiz: {
              ask: '¿Qué haces primero con $3x^2-27$?',
              options: [
                { label: '\\text{Diferencia de cuadrados}', why: 'Ni $3x^2$ ni $27$ son cuadrados… todavía. Prueba a sacar algo antes.' },
                { label: '\\text{Factor común }3', ok: true, why: '$3(x^2-9)$, y ahora sí: $3(x+3)(x-3)$.' },
                { label: '\\text{No se puede}', why: 'Los dos términos se dividen entre $3$. ¡Empieza por ahí!' },
              ],
            },
          },
          {
            title: 'Último reto', text: 'Ya tienes todas las piezas. Mira los extremos, mira el medio.',
            quiz: {
              ask: 'Factoriza $x^2-12x+36$',
              options: [
                { label: '(x-6)^2', ok: true, why: 'Mitad de $12$: $6$. Y $6^2=36$. Está en la diagonal del mapa.' },
                { label: '(x+6)(x-6)', why: 'Ese es $x^2-36$: vive en la otra diagonal.' },
                { label: '(x-4)(x-9)', why: 'El producto es $36$, pero la suma es $-13$.' },
              ],
            },
          },
        ],
      },
    ],
  },
]
