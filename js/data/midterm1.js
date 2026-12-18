// PHYS 103 - First Midterm Past Exams (النصفية الأولى)
// Verified directly from KSU College of Engineering / Sciences past exam PDFs

export const MIDTERM1_EXAMS = [
  {
    id: 'mid1-47-2',
    category: 'mid1',
    title: 'الاختبار النصفي الأول — 1447 هـ (الفصل الثاني)',
    shortTitle: 'نصفي أول 47-2',
    semester: '1447-2',
    durationMinutes: 90,
    totalMarks: 15,
    note: 'Take g = 9.8 m/s² wherever needed',
    sourceFile: '47-2-mid1.pdf',
    questions: [
      {
        id: 'm1-47-2-q1',
        num: 1,
        chapter: 1,
        text: 'If the change of position $x$ of a train is given by $x = \\frac{1}{2}at^2 + bt^3$ (where $a$ is the acceleration, $t$ is time). The dimension of $b$ is:',
        options: ['$LT^{-3}$', '$LT^{-1}$', '$LT^{-2}$', '$LT^{3}$'],
        answer: 0,
        explanation: 'بما أن طرفي المعادلة لهما نفس الأبعاد، فإن أبعاد الحد $bt^3$ تساوي أبعاد الموقع $x$ أي $[L]$:\n$$[b] \\cdot T^3 = L \\implies [b] = L T^{-3}$$'
      },
      {
        id: 'm1-47-2-q2',
        num: 2,
        chapter: 2,
        text: 'A particle is moving in a straight line according to the equation: $x(t) = 4 + 2t^2 - t^3\\text{ (m)}$. Its acceleration (in units of $\\text{m/s}^2$) at $t = 2\\text{ s}$ is:',
        options: ['$-4\\text{ m/s}^2$', '$-8\\text{ m/s}^2$', '$4\\text{ m/s}^2$', '$-12\\text{ m/s}^2$'],
        answer: 1,
        explanation: 'نشتق الموقع مرتين بالنسبة للزمن:\n$$v(t) = \\frac{dx}{dt} = 4t - 3t^2$$\n$$a(t) = \\frac{dv}{dt} = 4 - 6t$$\nبالتعويض عند $t = 2\\text{ s}$: $a(2) = 4 - 6(2) = -8\\text{ m/s}^2$.'
      },
      {
        id: 'm1-47-2-q3',
        num: 3,
        chapter: 2,
        text: 'An electron, starting from rest and moving with a constant acceleration, travels $2.0\\text{ cm}$ in $5.0\\text{ ms}$. What is the magnitude of this acceleration?',
        options: ['$2.5\\text{ km/s}^2$', '$0.80\\text{ km/s}^2$', '$1.6\\text{ km/s}^2$', '$1.3\\text{ km/s}^2$'],
        answer: 2,
        explanation: 'نحوّل الوحدات: $\\Delta x = 0.02\\text{ m}$ و $t = 5.0 \\times 10^{-3}\\text{ s}$ و $v_0 = 0$:\n$$\\Delta x = \\frac{1}{2} a t^2 \\implies a = \\frac{2\\Delta x}{t^2} = \\frac{2(0.02)}{(5.0 \\times 10^{-3})^2} = 1600\\text{ m/s}^2 = 1.6\\text{ km/s}^2$$'
      },
      {
        id: 'm1-47-2-q4',
        num: 4,
        chapter: 2,
        text: 'A stone dropped down a well accelerates with a constant value of $g = 10\\text{ m/s}^2$ and hits the bottom after time $t = 3.0\\text{ s}$. The depth of the well is closest to...',
        options: ['$15\\text{ m}$', '$30\\text{ m}$', '$45\\text{ m}$', '$90\\text{ m}$'],
        answer: 2,
        explanation: 'بما أن الحجر سقط من السكون ($v_0 = 0$) وبأخذ $g = 10\\text{ m/s}^2$ كما في نص السؤال:\n$$h = \\frac{1}{2}gt^2 = \\frac{1}{2}(10)(3.0)^2 = 45\\text{ m}$$'
      },
      {
        id: 'm1-47-2-q5',
        num: 5,
        chapter: 2,
        text: 'A ball is thrown straight up. When the ball reached its maximum height, which of the following statements is **not true** for the ball:',
        options: [
          'its acceleration is not zero',
          'its acceleration is zero',
          'its final speed is zero',
          'its initial speed is not zero'
        ],
        answer: 1,
        explanation: 'عند أقصى ارتفاع تصبح السرعة اللحظية صفراً ($v = 0$)، لكن التسارع يظل ثابتاً ويساوي تسارع الجاذبية الأرضية $g = 9.8\\text{ m/s}^2$ نحو الأسفل، لذلك العبارة الخاطئة هي أن تسارعه يساوي صفراً.'
      },
      {
        id: 'm1-47-2-q6',
        num: 6,
        chapter: 2,
        text: 'A ball is thrown vertically upward and is caught $4\\text{ s}$ later by someone at $4\\text{ m}$ above the ground while it is going in the upward direction. The initial velocity of the object is:',
        figure: { type: 'img', src: 'assets/figs/fig_mid1_47_2_q6.png', alt: 'Ball thrown vertically upward' },
        options: ['$16\\text{ m/s}$', '$12\\text{ m/s}$', '$8\\text{ m/s}$', '$21\\text{ m/s}$'],
        answer: 3,
        explanation: 'نطبق معادلة الإزاحة الرأسية $\\Delta y = v_0 t - \\frac{1}{2}gt^2$:\n$$4 = 4v_0 - \\frac{1}{2}(9.8)(4)^2 = 4v_0 - 78.4$$\n$$4v_0 = 82.4 \\implies v_0 = 20.6 \\approx 21\\text{ m/s}$$'
      },
      {
        id: 'm1-47-2-q7',
        num: 7,
        chapter: 3,
        text: 'Vector $\\vec{A}$ has y-component $A_y = +13\\text{ m}$. $\\vec{A}$ makes an angle of $32^\\circ$ with the positive y-axis (See Figure). The x-component $A_x$ of $\\vec{A}$ is:',
        figure: { type: 'img', src: 'assets/figs/fig_mid1_47_2_q7.png', alt: 'Vector A at 32 degrees with y-axis' },
        options: ['$-8.1\\text{ m}$', '$6.5\\text{ m}$', '$8.1\\text{ m}$', '$20.8\\text{ m}$'],
        answer: 2,
        explanation: 'بما أن الزاوية $32^\\circ$ مع محور $y$ الموجب في الربع الأول:\n$$\\tan 32^\\circ = \\frac{A_x}{A_y} \\implies A_x = A_y \\tan 32^\\circ = 13 \\times 0.6249 \\approx 8.1\\text{ m}$$'
      },
      {
        id: 'm1-47-2-q8',
        num: 8,
        chapter: 3,
        text: 'If $\\vec{A} = 5\\hat{i} - 6\\hat{j}$ and $\\vec{B} = -3\\hat{i} + 2\\hat{j}$ are two vectors. The magnitude of the vector $\\vec{C} = \\vec{A} - 2\\vec{B}$ is:',
        options: ['$13.0$', '$11.2$', '$10.0$', '$14.9$'],
        answer: 3,
        explanation: 'نحسب المتجه $\\vec{C}$ أولاً:\n$$\\vec{C} = (5 - 2(-3))\\hat{i} + (-6 - 2(2))\\hat{j} = 11\\hat{i} - 10\\hat{j}$$\nثم نحسب مقداره:\n$$|\\vec{C}| = \\sqrt{11^2 + (-10)^2} = \\sqrt{121 + 100} = \\sqrt{221} \\approx 14.9$$'
      },
      {
        id: 'm1-47-2-q9',
        num: 9,
        chapter: 4,
        text: 'A particle started its motion from rest at the point $\\vec{r}_0 = (-3\\hat{i} + 2\\hat{j})\\text{ m}$ with an acceleration given by $\\vec{a} = 6\\hat{i} - 4\\hat{j}\\text{ m/s}^2$. Its position ($\\vec{r}_f$), after $2\\text{ seconds}$ is:',
        options: [
          '$\\vec{r}_f = 3\\hat{i} - 2\\hat{j}\\text{ m}$',
          '$\\vec{r}_f = 9\\hat{i} - 6\\hat{j}\\text{ m}$',
          '$\\vec{r}_f = 12\\hat{i} - 10\\hat{j}\\text{ m}$',
          '$\\vec{r}_f = 15\\hat{i} - 12\\hat{j}\\text{ m}$'
        ],
        answer: 1,
        explanation: 'بما أن الجسم بدأ من السكون ($\\vec{v}_0 = 0$):\n$$\\vec{r}_f = \\vec{r}_0 + \\frac{1}{2}\\vec{a}t^2 = (-3\\hat{i} + 2\\hat{j}) + \\frac{1}{2}(6\\hat{i} - 4\\hat{j})(2)^2$$\n$$\\vec{r}_f = (-3 + 12)\\hat{i} + (2 - 8)\\hat{j} = 9\\hat{i} - 6\\hat{j}\\text{ m}$$'
      },
      {
        id: 'm1-47-2-q10',
        num: 10,
        chapter: 4,
        text: 'A football is kicked at an angle of $45^\\circ$ and hits the ground $80\\text{ meters}$ from the kick point. What was the initial velocity?',
        options: ['$10\\text{ m/s}$', '$15\\text{ m/s}$', '$28\\text{ m/s}$', '$32\\text{ m/s}$'],
        answer: 2,
        explanation: 'نستخدم قانون المدى الأفقي للمقذوفات:\n$$R = \\frac{v_0^2 \\sin(2\\theta)}{g} \\implies 80 = \\frac{v_0^2 \\sin(90^\\circ)}{9.8}$$\n$$v_0 = \\sqrt{80 \\times 9.8} = \\sqrt{784} = 28\\text{ m/s}$$'
      },
      {
        id: 'm1-47-2-q11',
        num: 11,
        chapter: 4,
        text: 'A car travels at constant speed along the curved path shown from above in Figure. Which vector best represents the car’s acceleration at position A?',
        figure: { type: 'img', src: 'assets/figs/fig_mid1_47_2_q11.png', alt: 'Car on curved path at position A' },
        options: ['$4$', '$3$', '$2$', '$1$'],
        answer: 0,
        explanation: 'بما أن السيارة تتحرك بسرعة ثابتة المقدار (constant speed)، فلا يوجد تسارع مماسي ($a_t = 0$)، ويكون التسارع الكلي هو التسارع المركزي فقط ($a_c$) المتجه دائماً نحو مركز التقوس، وهو المتجه رقم 4.'
      },
      {
        id: 'm1-47-2-q12',
        num: 12,
        chapter: 4,
        text: 'A small stone has been thrown horizontally from a top of $50\\text{ meters}$ high to the roof of another building of $19.5\\text{ meters}$ high from the ground. If the shorter building is $105\\text{ meters}$ away (horizontally) from the taller one, the initial speed of the stone is:',
        figure: { type: 'img', src: 'assets/figs/fig_mid1_47_2_q12.png', alt: 'Stone thrown horizontally between two buildings' },
        options: ['$105\\text{ m/s}$', '$54\\text{ m/s}$', '$16\\text{ m/s}$', '$42\\text{ m/s}$'],
        answer: 3,
        explanation: 'الفرق الرأسي في الارتفاع $\\Delta y = 50 - 19.5 = 30.5\\text{ m}$. نحسب زمن السقوط ($v_{0y} = 0$):\n$$30.5 = \\frac{1}{2}(9.8)t^2 \\implies t = \\sqrt{\\frac{61}{9.8}} \\approx 2.495\\text{ s}$$\nإذن السرعة الأفقية الابتدائية:\n$$v_0 = \\frac{\\Delta x}{t} = \\frac{105}{2.495} \\approx 42\\text{ m/s}$$'
      },
      {
        id: 'm1-47-2-q13',
        num: 13,
        chapter: 5,
        text: 'In the case of the elevator moving downwards (accelerating downwards), the apparent weight of the object is ....... the real weight.',
        options: ['Greater than', 'Less than', 'Twice', 'Equal to'],
        answer: 1,
        explanation: 'عندما يتسارع المصعد نحو الأسفل بتسارع $a$ يكون الوزن الظاهري (القوة العمودية): $N = m(g - a) < mg$، أي أقل من الوزن الحقيقي.'
      },
      {
        id: 'm1-47-2-q14',
        num: 14,
        chapter: 5,
        text: 'A force of $50\\text{ Newtons}$ was applied horizontally to push a box of mass $5\\text{ kg}$ up a rough, sloping surface with an angle of inclination of $30^\\circ$. If the box moved at a constant speed a distance of $5\\text{ meters}$ on the inclined surface, calculate the coefficient of friction between the body and the inclined surface.',
        figure: { type: 'img', src: 'assets/figs/fig_mid1_47_2_q14.png', alt: 'Box pushed horizontally up 30 degree rough incline' },
        options: ['$0.13$', '$0.28$', '$0.36$', '$0.29$'],
        answer: 1,
        explanation: 'بما أن السرعة ثابتة ($a = 0$) والقوة $F = 50\\text{ N}$ أفقية، نحلل القوى موازياً وعمودياً على السطح المائل:\n$$N = mg\\cos 30^\\circ + F\\sin 30^\\circ = 5(9.8)(0.866) + 50(0.5) = 67.44\\text{ N}$$\n$$F\\cos 30^\\circ = mg\\sin 30^\\circ + \\mu_k N$$\n$$50(0.866) = 5(9.8)(0.5) + \\mu_k (67.44) \\implies 43.30 - 24.5 = 67.44\\mu_k \\implies \\mu_k \\approx 0.28$$'
      },
      {
        id: 'm1-47-2-q15',
        num: 15,
        chapter: 5,
        text: 'Calculate the amount of suspended mass in the figure, given that the tension in the horizontal rope is $30\\text{ N}$ and the angle of inclination of the inclined rope with the horizontal is $40^\\circ$.',
        figure: { type: 'img', src: 'assets/figs/fig_mid1_47_2_q15.png', alt: 'Suspended mass with horizontal 30N rope and 40 degree rope' },
        options: ['$25.17\\text{ kg}$', '$39.16\\text{ kg}$', '$2.57\\text{ kg}$', '$5.57\\text{ kg}$'],
        answer: 2,
        explanation: 'من شروط الاتزان عند العقدة:\n$$T_1 \\cos 40^\\circ = 30\\text{ N}, \\quad T_1 \\sin 40^\\circ = mg$$\nبقسمة المعادلتين:\n$$\\tan 40^\\circ = \\frac{mg}{30} \\implies m = \\frac{30 \\tan 40^\\circ}{9.8} = \\frac{25.17}{9.8} \\approx 2.57\\text{ kg}$$'
      }
    ]
  },

  {
    id: 'mid1-47-1',
    category: 'mid1',
    title: 'الاختبار النصفي الأول — 1447 هـ (الفصل الأول)',
    shortTitle: 'نصفي أول 47-1',
    semester: '1447-1',
    durationMinutes: 90,
    totalMarks: 15,
    note: 'Take g = 9.8 m/s² wherever needed',
    sourceFile: '47-1.pdf',
    questions: [
      {
        id: 'm1-47-1-q1',
        num: 1,
        chapter: 1,
        text: 'If $a$ is acceleration, $v$ is velocity, $x$ is position, and $t$ is time, then which equation is **not** dimensionally correct?',
        options: ['$t = x/v$', '$t^2 = 2x/a$', '$a = v^2/(2x)$', '$v = a/t$'],
        answer: 3,
        explanation: 'نتحقق من الأبعاد: $[a/t] = (LT^{-2})/T = LT^{-3}$ بينما أبعاد السرعة $[v] = LT^{-1}$. إذن المعادلة $v = a/t$ غير صحيحة بعدياً (الصحيح $v = at$).'
      },
      {
        id: 'm1-47-1-q2',
        num: 2,
        chapter: 2,
        text: 'A particle is moving in a straight line according to the equation: $x(t) = 4 + 2t^2 - t^3\\text{ (m)}$. Its acceleration (in units of $\\text{m/s}^2$) at $t = 2\\text{ s}$ is:',
        options: ['$-8\\text{ m/s}^2$', '$-4\\text{ m/s}^2$', '$4\\text{ m/s}^2$', '$-12\\text{ m/s}^2$'],
        answer: 0,
        explanation: 'المشتقة الأولى $v(t) = 4t - 3t^2$، والمشتقة الثانية $a(t) = 4 - 6t$. عند $t = 2\\text{ s}$:\n$$a(2) = 4 - 6(2) = -8\\text{ m/s}^2$$'
      },
      {
        id: 'm1-47-1-q3',
        num: 3,
        chapter: 2,
        text: 'A particle starts moving from rest with constant acceleration of $5\\text{ m/s}^2$. What is the velocity of the particle after $3\\text{ seconds}$ (in units of $\\text{m/s}$)?',
        options: ['$30\\text{ m/s}$', 'zero', '$15\\text{ m/s}$', '$1.2\\text{ m/s}$'],
        answer: 2,
        explanation: 'من معادلة الحركة $v = v_0 + at$ وبما أن $v_0 = 0$:\n$$v = 0 + (5)(3) = 15\\text{ m/s}$$'
      },
      {
        id: 'm1-47-1-q4',
        num: 4,
        chapter: 2,
        text: 'A ball is thrown straight up in the air. At the highest point, the ball’s:',
        options: [
          'velocity and acceleration are both nonzero',
          'acceleration is nonzero, but its velocity is zero',
          'velocity is nonzero but its acceleration is zero',
          'velocity and acceleration are zero'
        ],
        answer: 1,
        explanation: 'عند أقصى ارتفاع تتوقف الكرة لحظياً ($v = 0$) لكن تسارع الجاذبية الأرضية لا يزال يؤثر عليها للأسفل ($a = -9.8\\text{ m/s}^2 \\neq 0$).'
      },
      {
        id: 'm1-47-1-q5',
        num: 5,
        chapter: 2,
        text: 'A hot air balloon is rising at $6\\text{ m/s}$. From a height of $30\\text{ m}$ above the ground, a passenger releases a package. Neglect air resistance. The speed of the package just before it hits the ground is:',
        options: ['$19\\text{ m/s}$', '$27\\text{ m/s}$', '$22\\text{ m/s}$', '$25\\text{ m/s}$'],
        answer: 3,
        explanation: 'السرعة الابتدائية للطرد هي سرعة المنطاد $v_0 = +6\\text{ m/s}$ والإزاحة $\\Delta y = -30\\text{ m}$:\n$$v_f^2 = v_0^2 - 2g\\Delta y = (6)^2 - 2(9.8)(-30) = 36 + 588 = 624$$\n$$v_f = \\sqrt{624} \\approx 25\\text{ m/s}$$'
      },
      {
        id: 'm1-47-1-q6',
        num: 6,
        chapter: 2,
        text: 'A student throws one ball upward and another downward from the top of a building, each with the same initial speed $v_i$. When they reach the ground, their final speeds are:',
        options: [
          'The upward-thrown ball is faster',
          'Both have the same final speed',
          'The downward-thrown ball is faster',
          'Cannot be determined'
        ],
        answer: 1,
        explanation: 'من المعادلة $v_f^2 = v_i^2 + 2gh$، يعتمد مربع السرعة النهائية على مربع السرعة الابتدائية ($+v_i$ و $-v_i$ لهما نفس المربع) وعلى الارتفاع $h$ فقط، لذا تصل الكرتان بنفس مقدار السرعة النهائية.'
      },
      {
        id: 'm1-47-1-q7',
        num: 7,
        chapter: 2,
        text: 'A stone is thrown from the top of a building of height $60\\text{ m}$ with an initial velocity of $20\\text{ m/s}$ **downward**. Neglecting air resistance, the time taken for the stone to reach the ground is:',
        options: ['$2.0\\text{ s}$', '$2.5\\text{ s}$', '$3.5\\text{ s}$', '$3.0\\text{ s}$'],
        answer: 0,
        explanation: 'بأخذ الاتجاه نحو الأسفل موجباً: $y = v_0 t + \\frac{1}{2}gt^2$:\n$$60 = 20t + 4.9t^2 \\implies 4.9t^2 + 20t - 60 = 0$$\nبحل المعادلة التربيعية:\n$$t = \\frac{-20 + \\sqrt{400 + 1176}}{9.8} = \\frac{-20 + 39.7}{9.8} \\approx 2.0\\text{ s}$$'
      },
      {
        id: 'm1-47-1-q8',
        num: 8,
        chapter: 3,
        text: 'Vector $\\vec{A}$ has y-component $A_y = +13\\text{ m}$. $\\vec{A}$ makes an angle of $32^\\circ$ with the positive y-axis (See Figure). The x-component $A_x$ of $\\vec{A}$ is:',
        figure: { type: 'img', src: 'assets/figs/fig_mid1_47_2_q7.png', alt: 'Vector A at 32 degrees with y-axis' },
        options: ['$-8.1\\text{ m}$', '$8.1\\text{ m}$', '$6.5\\text{ m}$', '$20.8\\text{ m}$'],
        answer: 1,
        explanation: 'من المثلث القائم في الربع الأول:\n$$A_x = A_y \\tan 32^\\circ = 13 \\times 0.6249 \\approx 8.1\\text{ m}$$'
      },
      {
        id: 'm1-47-1-q9',
        num: 9,
        chapter: 3,
        text: 'If $\\vec{A} = 5\\hat{i} - 6\\hat{j}$ and $\\vec{B} = -3\\hat{i} + 2\\hat{j}$ are two vectors. The magnitude of the vector $\\vec{C} = \\vec{A} - 2\\vec{B}$ is:',
        options: ['$13.0$', '$11.2$', '$10.0$', '$14.9$'],
        answer: 3,
        explanation: 'نوجد $\\vec{C} = (5+6)\\hat{i} + (-6-4)\\hat{j} = 11\\hat{i} - 10\\hat{j}$، إذن:\n$$|\\vec{C}| = \\sqrt{11^2 + (-10)^2} = \\sqrt{221} \\approx 14.9$$'
      },
      {
        id: 'm1-47-1-q10',
        num: 10,
        chapter: 3,
        text: 'If the component of vector $\\vec{A}$ along the direction of vector $\\vec{B}$ is zero, what can you conclude about the two vectors?',
        options: [
          'The two vectors are perpendicular.',
          'The two vectors are parallel.',
          'The two vectors are perpendicular to the x-axis.',
          'The two vectors are perpendicular to the y-axis.'
        ],
        answer: 0,
        explanation: 'مركّبة المتجه $\\vec{A}$ باتجاه $\\vec{B}$ هي $A\\cos\\theta$. ولكي تساوي صفراً يجب أن يكون $\\cos\\theta = 0 \\implies \\theta = 90^\\circ$، أي أن المتجهين متعامدان.'
      },
      {
        id: 'm1-47-1-q11',
        num: 11,
        chapter: 4,
        text: 'The position of a particle is given by $\\vec{r} = 3t\\hat{i} + 2t^2\\hat{j}$ where $t$ is in seconds and $\\vec{r}$ is in meters. The magnitude of $\\vec{v}(t)$ at $t = 7\\text{ sec}$ is:',
        options: ['$16.4\\text{ m/s}$', '$12.4\\text{ m/s}$', '$15.2\\text{ m/s}$', '$28.2\\text{ m/s}$'],
        answer: 3,
        explanation: 'نشتق متجه الموقع لإيجاد متجه السرعة:\n$$\\vec{v}(t) = \\frac{d\\vec{r}}{dt} = 3\\hat{i} + 4t\\hat{j}$$\nعند $t = 7\\text{ s}$: $\\vec{v}(7) = 3\\hat{i} + 28\\hat{j}$، ومقدار السرعة:\n$$v = \\sqrt{3^2 + 28^2} = \\sqrt{793} \\approx 28.2\\text{ m/s}$$'
      },
      {
        id: 'm1-47-1-q12',
        num: 12,
        chapter: 4,
        text: 'Which of the following best describes the effect of launching the projectile from an elevated position, compared to launching from ground level, assuming the same initial speed and angle?',
        options: [
          'The projectile will land sooner and travel a shorter horizontal distance.',
          'The projectile will take the same time to land and reach the same range.',
          'The projectile will take longer to land and travel a greater horizontal distance.',
          'The projectile will take less time to land but travel a greater distance.'
        ],
        answer: 2,
        explanation: 'الإطلاق من موضع مرتفع يزيد من زمن التحليق في الهواء، وبما أن السرعة الأفقية ثابتة ($v_x = v_0\\cos\\theta$) فإن المدى الأفقي $x = v_x t$ يزداد أيضاً.'
      },
      {
        id: 'm1-47-1-q13',
        num: 13,
        chapter: 4,
        text: 'A cargo plane flying horizontally at a constant speed of $200\\text{ m/s}$ and altitude $800\\text{ m}$ drops a package. Assume there is no air resistance. At what angle below the horizontal does the package approach the ground?',
        figure: { type: 'img', src: 'assets/figs/fig_mid1_47_1_q13.png' },
        options: ['$42^\\circ$', '$15^\\circ$', '$32^\\circ$', '$22^\\circ$'],
        answer: 2,
        explanation: 'السرعة الأفقية ثابتة $v_x = 200\\text{ m/s}$. أما السرعة الرأسية عند الوصول للأرض:\n$$v_y = \\sqrt{2gh} = \\sqrt{2(9.8)(800)} = 125.2\\text{ m/s}$$\nالزاوية أسفل الأفقي:\n$$\\theta = \\tan^{-1}\\left(\\frac{v_y}{v_x}\\right) = \\tan^{-1}\\left(\\frac{125.2}{200}\\right) \\approx 32^\\circ$$'
      },
      {
        id: 'm1-47-1-q14',
        num: 14,
        chapter: 4,
        text: 'The figure represents the total acceleration ($a = 15\\text{ m/s}^2$) of a particle moving clockwise in a circle of radius $2.5\\text{ m}$ at a certain instant of time. At this instant, the speed of the particle is:',
        figure: { type: 'img', src: 'assets/figs/fig_mid1_47_1_q14.png' },
        options: ['$2.1\\text{ m/s}$', '$5.7\\text{ m/s}$', '$4.3\\text{ m/s}$', '$7.4\\text{ m/s}$'],
        answer: 1,
        explanation: 'المركّبة المركزية (القطرية) للتسارع هي:\n$$a_c = a\\cos 30^\\circ = 15 \\times 0.866 = 12.99\\text{ m/s}^2$$\nوبما أن $a_c = \\frac{v^2}{r}$:\n$$v = \\sqrt{a_c r} = \\sqrt{12.99 \\times 2.5} = \\sqrt{32.48} \\approx 5.7\\text{ m/s}$$'
      },
      {
        id: 'm1-47-1-q15',
        num: 15,
        chapter: 4,
        text: 'A particle completes $3$ full revolutions every $6\\text{ seconds}$ while moving in a horizontal circle of radius $2\\text{ m}$. What is the magnitude of its acceleration?',
        options: ['$9.8\\text{ m/s}^2$', '$6.28\\text{ m/s}^2$', '$29.6\\text{ m/s}^2$', '$19.7\\text{ m/s}^2$'],
        answer: 3,
        explanation: 'الزمن الدوري للدورة الواحدة $T = \\frac{6}{3} = 2\\text{ s}$. نحسب التسارع المركزي:\n$$a_c = \\frac{4\\pi^2 r}{T^2} = \\frac{4\\pi^2 (2)}{(2)^2} = 2\\pi^2 \\approx 19.7\\text{ m/s}^2$$'
      }
    ]
  },

  {
    id: 'mid1-45-1',
    category: 'mid1',
    title: 'الاختبار النصفي الأول — 1445 هـ (الفصل الأول)',
    shortTitle: 'نصفي أول 45-1',
    semester: '1445-1',
    durationMinutes: 90,
    totalMarks: 15,
    note: 'Take g = 9.8 m/s² wherever needed',
    sourceFile: '45-1.pdf',
    questions: [
      {
        id: 'm1-45-1-q1',
        num: 1,
        chapter: 1,
        text: 'If the change of position, $x$, of a car is given by $x = \\frac{1}{2}at^2 + bt^3$ (where $a$ is the acceleration and $b$ is constant). The dimensions of $b$ are:',
        options: ['$LT^{-2}$', '$LT^{3}$', '$LT^{2}$', '$LT^{-3}$'],
        answer: 3,
        explanation: 'يجب أن تكون أبعاد $bt^3$ مساوية لأبعاد الإزاحة $L$، وبالتالي $[b] = L/T^3 = LT^{-3}$.'
      },
      {
        id: 'm1-45-1-q2',
        num: 2,
        chapter: 2,
        text: 'A motor bike is moving at constant acceleration of $3\\text{ m/s}^2$. The time taken to change the velocity of it from $20\\text{ km/h}$ to $40\\text{ km/h}$ is:',
        options: ['$7.58\\text{ s}$', '$2.78\\text{ s}$', '$1.85\\text{ s}$', '$10.42\\text{ s}$'],
        answer: 2,
        explanation: 'التغير في السرعة $\\Delta v = 40 - 20 = 20\\text{ km/h} = \\frac{20}{3.6} = 5.556\\text{ m/s}$. إذن الزمن:\n$$t = \\frac{\\Delta v}{a} = \\frac{5.556}{3} \\approx 1.85\\text{ s}$$'
      },
      {
        id: 'm1-45-1-q3',
        num: 3,
        chapter: 2,
        text: 'A car travels in a straight line at $40\\text{ km/h}$ for $1\\text{ hour}$ and at $60\\text{ km/h}$ for $2\\text{ hours}$. The average speed of the car during the whole trip is:',
        options: ['$192\\text{ m/s}$', '$14.8\\text{ m/s}$', '$53.3\\text{ m/s}$', '$29.6\\text{ m/s}$'],
        answer: 1,
        explanation: 'المسافة الكلية $d = 40(1) + 60(2) = 160\\text{ km}$ والزمن الكلي $t = 3\\text{ h}$. السرعة المتوسطة:\n$$v_{\\text{avg}} = \\frac{160}{3} = 53.33\\text{ km/h} = \\frac{53.33}{3.6} \\approx 14.8\\text{ m/s}$$'
      },
      {
        id: 'm1-45-1-q4',
        num: 4,
        chapter: 2,
        text: 'In one-dimensional motion, if an object moves from one place to another and then back to its original place, its average speed:',
        options: ['is positive', 'is negative', 'is zero', 'depends on the direction'],
        answer: 0,
        explanation: 'متوسط السرعة القياسية (average speed) يساوي المسافة الكلية المقطوعة مقسومة على الزمن، وكلاهما موجب دائماً (بخلاف متوسط السرعة المتجهة الذي يساوي صفراً عند العودة لنقطة البداية).'
      },
      {
        id: 'm1-45-1-q5',
        num: 5,
        chapter: 2,
        text: 'A stone is thrown upward from the top of a building. The acceleration of the stone while in the air under free fall:',
        options: ['increases', 'remains constant', 'decreases and then increases', 'decreases'],
        answer: 1,
        explanation: 'في السقوط الحر (مع إهمال مقاومة الهواء) يظل التسارع ثابتاً مقداراً واتجاهاً ويساوي $g = 9.8\\text{ m/s}^2$ للأسفل.'
      },
      {
        id: 'm1-45-1-q6',
        num: 6,
        chapter: 2,
        text: 'A ball is thrown vertically upward. It reaches its maximum height in $3\\text{ s}$. The maximum height achieved by the ball is:',
        options: ['$132\\text{ m}$', '$118\\text{ m}$', '$88\\text{ m}$', '$44\\text{ m}$'],
        answer: 3,
        explanation: 'السرعة الابتدائية $v_0 = gt = 9.8 \\times 3 = 29.4\\text{ m/s}$. أقصى ارتفاع:\n$$h_{\\max} = \\frac{v_0^2}{2g} = \\frac{1}{2}gt^2 = \\frac{1}{2}(9.8)(3)^2 = 44.1 \\approx 44\\text{ m}$$'
      },
      {
        id: 'm1-45-1-q7',
        num: 7,
        chapter: 2,
        text: 'A box falls from an elevator that is ascending (moving upward) with velocity of $2\\text{ m/s}$. How long will it take the box to reach its maximum height?',
        options: ['$0.2\\text{ s}$', '$1.2\\text{ s}$', '$0.8\\text{ s}$', '$1.5\\text{ s}$'],
        answer: 0,
        explanation: 'يكتسب الصندوق لحظة إفلاته سرعة المصعد للأعلى $v_0 = 2\\text{ m/s}$. يصل لأقصى ارتفاع عندما $v = 0$:\n$$t = \\frac{v_0}{g} = \\frac{2}{9.8} \\approx 0.2\\text{ s}$$'
      },
      {
        id: 'm1-45-1-q8',
        num: 8,
        chapter: 3,
        text: 'Consider the vectors $\\vec{A} = 3\\hat{i} - \\hat{j}$ and $\\vec{B} = 7\\hat{i} - 11\\hat{j}$. The vector $\\vec{C} = \\vec{A} - 2\\vec{B}$ is:',
        options: ['$-23\\hat{i} - 11\\hat{j}$', '$-23\\hat{i} + 22\\hat{j}$', '$-11\\hat{i} - 11\\hat{j}$', '$-11\\hat{i} + 21\\hat{j}$'],
        answer: 3,
        explanation: 'نعوض مباشرة:\n$$\\vec{C} = (3 - 2(7))\\hat{i} + (-1 - 2(-11))\\hat{j} = -11\\hat{i} + 21\\hat{j}$$'
      },
      {
        id: 'm1-45-1-q9',
        num: 9,
        chapter: 3,
        text: 'The vector $\\vec{C}$ has components $(-1.5, -2.5)$. What is the value of the angle $\\phi$ (in degrees) shown in the figure?',
        figure: { type: 'img', src: 'assets/figs/fig_mid1_45_1_q9.png' },
        options: ['$71^\\circ$', '$31^\\circ$', '$34^\\circ$', '$29^\\circ$'],
        answer: 1,
        explanation: 'الزاوية $\\phi$ في الرسم محصورة بين المتجه $\\vec{C}$ ومحور $y$ السالب في الربع الثالث:\n$$\\tan\\phi = \\frac{|C_x|}{|C_y|} = \\frac{1.5}{2.5} = 0.6 \\implies \\phi = \\tan^{-1}(0.6) \\approx 31^\\circ$$'
      },
      {
        id: 'm1-45-1-q10',
        num: 10,
        chapter: 3,
        text: 'The magnitude of the sum of two vectors $\\vec{A}$ and $\\vec{B}$ is maximum, when:',
        options: [
          'angle between vectors $\\vec{A}$ and $\\vec{B}$ is $45^\\circ$',
          'vectors $\\vec{A}$ and $\\vec{B}$ are perpendicular',
          'vectors $\\vec{A}$ and $\\vec{B}$ are in opposite direction',
          'vectors $\\vec{A}$ and $\\vec{B}$ are in the same direction'
        ],
        answer: 3,
        explanation: 'مقدار المحصلة $|\\vec{A}+\\vec{B}| = \\sqrt{A^2 + B^2 + 2AB\\cos\\theta}$ يكون أكبر ما يمكن عندما $\\cos\\theta = 1$ ($\theta = 0^\\circ$) أي عندما يكون المتجهان في نفس الاتجاه.'
      },
      {
        id: 'm1-45-1-q11',
        num: 11,
        chapter: 4,
        text: 'A particle moves in the $xy$ plane with a constant acceleration given by $\\vec{a} = -4\\hat{j}\\text{ m/s}^2$. At $t = 0$, its position and velocity are $10\\hat{i}\\text{ m}$ and $(-2\\hat{i} + 8\\hat{j})\\text{ m/s}$ respectively. The distance from the origin to the particle at $t = 2\\text{ s}$ will be:',
        options: ['$12\\text{ m}$', '$10\\text{ m}$', '$6.2\\text{ m}$', '$2.5\\text{ m}$'],
        answer: 1,
        explanation: 'نحسب متجه الموقع عند $t = 2\\text{ s}$:\n$$\\vec{r}(2) = 10\\hat{i} + (-2\\hat{i} + 8\\hat{j})(2) + \\frac{1}{2}(-4\\hat{j})(2)^2 = 6\\hat{i} + 8\\hat{j}\\text{ m}$$\nالمسافة من نقطة الأصل:\n$$r = \\sqrt{6^2 + 8^2} = \\sqrt{100} = 10\\text{ m}$$'
      },
      {
        id: 'm1-45-1-q12',
        num: 12,
        chapter: 4,
        text: 'The maximum range of a projectile ($R_{\\max}$) occurs when it is launched at an angle of $45.0^\\circ$. $R_{\\max}$ will be given then by:',
        options: ['$2v_i^2/g$', '$v_i^2/(2g)$', '$v_i^2/g$', '$v_i/g$'],
        answer: 2,
        explanation: 'بتعويض $\\theta = 45^\\circ$ في قانون المدى $R = \\frac{v_i^2 \\sin(2\\theta)}{g}$ يصبح $\\sin(90^\\circ) = 1$ فنحصل على $R_{\\max} = \\frac{v_i^2}{g}$.'
      },
      {
        id: 'm1-45-1-q13',
        num: 13,
        chapter: 4,
        text: 'A stone is thrown horizontally from the top of a building with initial velocity $30\\text{ m/s}$. If the building height is $30\\text{ m}$, what is the stone speed before it strikes the ground?',
        options: ['$38.6\\text{ m/s}$', '$43.1\\text{ m/s}$', '$54.5\\text{ m/s}$', '$31.3\\text{ m/s}$'],
        answer: 0,
        explanation: 'السرعة الأفقية $v_x = 30\\text{ m/s}$، ومربع السرعة الرأسية $v_y^2 = 2gh = 2(9.8)(30) = 588$. إذن:\n$$v = \\sqrt{v_x^2 + v_y^2} = \\sqrt{900 + 588} = \\sqrt{1488} \\approx 38.6\\text{ m/s}$$'
      },
      {
        id: 'm1-45-1-q14',
        num: 14,
        chapter: 4,
        text: 'The tangential acceleration is affected by changes in:',
        options: ['direction', 'distance', 'time', 'speed'],
        answer: 3,
        explanation: 'التسارع المماسي $a_t = \\frac{dv}{dt}$ ناتج عن تغير **مقدار السرعة (speed)**، بينما التسارع المركزي ناتج عن تغير الاتجاه.'
      },
      {
        id: 'm1-45-1-q15',
        num: 15,
        chapter: 4,
        text: 'A plane is flying in a horizontal circle of radius $1000\\text{ m}$ above the ground with total acceleration of $6.4\\text{ m/s}^2$. If the radial acceleration ($a_r$) is equal to $\\sqrt{3}\\,a_t$ ($a_t$ is the tangential acceleration). The speed of the plane is:',
        figure: { type: 'img', src: 'assets/figs/fig_mid1_45_1_q15.png' },
        options: ['$98.7\\text{ m/s}$', '$74.4\\text{ m/s}$', '$55.2\\text{ m/s}$', '$85.9\\text{ m/s}$'],
        answer: 1,
        explanation: 'بما أن $a = \\sqrt{a_r^2 + a_t^2}$ و $a_r = \\sqrt{3}\\,a_t$:\n$$a = \\sqrt{3a_t^2 + a_t^2} = 2a_t \\implies a_t = \\frac{6.4}{2} = 3.2\\text{ m/s}^2$$\nإذن $a_r = 3.2\\sqrt{3} = 5.543\\text{ m/s}^2$، ومنه:\n$$v = \\sqrt{a_r r} = \\sqrt{5.543 \\times 1000} \\approx 74.4\\text{ m/s}$$'
      }
    ]
  }
];
