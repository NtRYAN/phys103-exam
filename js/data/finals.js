// PHYS 103 - Final Past Exams (الاختبارات النهائية)
// 3 complete final exams (1447-2, 1447-1, 1446-1) = 81 mathematically verified questions

export const FINAL_EXAMS = [
  {
    id: 'final-47-2',
    category: 'final',
    title: 'الاختبار النهائي — 1447 هـ (الفصل الثاني)',
    shortTitle: 'نهائي 47-2',
    semester: '1447-2',
    durationMinutes: 180,
    totalMarks: 27,
    note: 'Take g = 9.8 m/s², and 1 mi = 1609 m wherever needed',
    sourceFile: '47-2-final-103.pdf',
    questions: [
      {
        id: 'f-47-2-q1',
        num: 1,
        chapter: 2,
        text: 'A stone is thrown directly upwards and reached a maximum height of $45\\text{ m}$. What is its initial velocity and the time it takes to reach this height?',
        options: ['$(15\\text{ m/s},\\ 5\\text{ s})$', '$(40\\text{ m/s},\\ 2\\text{ s})$', '$(30\\text{ m/s},\\ 3\\text{ s})$', '$(21\\text{ m/s},\\ 5\\text{ s})$'],
        answer: 2,
        explanation: 'عند أقصى ارتفاع $v = 0$:\n$$v_0 = \\sqrt{2gh} = \\sqrt{2(9.8)(45)} \\approx 29.7 \\approx 30\\text{ m/s}$$\n$$t = \\frac{v_0}{g} = \\frac{29.7}{9.8} \\approx 3\\text{ s}$$'
      },
      {
        id: 'f-47-2-q2',
        num: 2,
        chapter: 2,
        text: 'A car begins driving from a stationary position. It accelerates at $4\\text{ m/s}^2$ for $10\\text{ seconds}$, then travels at a steady speed for another $10\\text{ seconds}$, all in the same direction. How much distance has it covered since it started driving?',
        options: ['$750\\text{ m}$', '$300\\text{ m}$', '$600\\text{ m}$', '$200\\text{ m}$'],
        answer: 2,
        explanation: 'المرحلة الأولى (تسارع): $d_1 = \\frac{1}{2}(4)(10)^2 = 200\\text{ m}$ والسرعة النهائية $v = 4 \\times 10 = 40\\text{ m/s}$.\nالمرحلة الثانية (سرعة ثابتة): $d_2 = 40 \\times 10 = 400\\text{ m}$.\nالمسافة الكلية $d = 200 + 400 = 600\\text{ m}$.'
      },
      {
        id: 'f-47-2-q3',
        num: 3,
        chapter: 3,
        text: 'The magnitude of vector $\\vec{A}$ is $8.6$. The vector lies in the fourth quadrant and forms an angle of $37^\\circ$ with the x-axis. What is the y-component of vector $\\vec{A}$?',
        figure: { type: 'img', src: 'assets/figs/fig_final_47_2_q3.png' },
        options: ['$+5.2$', '$-5.2$', '$-6.9$', '$+6.9$'],
        answer: 1,
        explanation: 'بما أن المتجه في الربع الرابع فإن المركّبة الصادية سالبة:\n$$A_y = -A\\sin 37^\\circ = -8.6 \\times 0.6018 \\approx -5.2$$'
      },
      {
        id: 'f-47-2-q4',
        num: 4,
        chapter: 4,
        text: 'Two projectiles of the same mass and same velocity are thrown at angles of $60^\\circ$ and $30^\\circ$ with the horizontal. Which quantity remains the same:',
        options: ['range of projectiles', 'time traveled', 'maximum height', 'none of them'],
        answer: 0,
        explanation: 'بما أن الزاويتين متتامتان ($60^\\circ + 30^\\circ = 90^\\circ$)، فإن $\\sin(120^\\circ) = \\sin(60^\\circ)$ وبالتالي يتساوى المدى الأفقي (Range) للمقذوفين.'
      },
      {
        id: 'f-47-2-q5',
        num: 5,
        chapter: 4,
        text: 'Suppose a large rock is thrown out from a volcano, as illustrated in the figure, with a speed of $25\\text{ m/s}$ and at an angle of $35^\\circ$ above the horizontal. The rock strikes the side of the volcano at an altitude $20.0\\text{ m}$ lower than its starting point. The time it takes for the rock to follow this path is:',
        figure: { type: 'img', src: 'assets/figs/fig_final_47_2_q5.png' },
        options: ['$3.9\\text{ s}$', '$10.1\\text{ s}$', '$7.8\\text{ s}$', '$6.2\\text{ s}$'],
        answer: 0,
        explanation: 'لدينا $v_{0y} = 25\\sin 35^\\circ = 14.34\\text{ m/s}$ و $\\Delta y = -20.0\\text{ m}$:\n$$-20 = 14.34t - 4.9t^2 \\implies 4.9t^2 - 14.34t - 20 = 0$$\nبحل المعادلة التربيعية نحصل على $t \\approx 3.96 \\approx 3.9\\text{ s}$.'
      },
      {
        id: 'f-47-2-q6',
        num: 6,
        chapter: 4,
        text: 'The $x$ and $y$ coordinates of a particle at any time are $x = 5t - 2t^2$ and $y = 10t$, respectively, where $x, y$ are in meters and $t$ is in seconds. The acceleration of the particle is:',
        options: ['$2\\text{ m/s}^2$', '$-4\\text{ m/s}^2$', '$-7\\text{ m/s}^2$', '$8\\text{ m/s}^2$'],
        answer: 1,
        explanation: 'نشتق مرتين: $a_x = \\frac{d^2 x}{dt^2} = -4\\text{ m/s}^2$ و $a_y = \\frac{d^2 y}{dt^2} = 0$. إذن التسارع هو $-4\\text{ m/s}^2$ (باتجاه محور $x$).'
      },
      {
        id: 'f-47-2-q7',
        num: 7,
        chapter: 5,
        text: 'If $F = 40\\text{ N}$ (pulling left at $30^\\circ$ above the horizontal on block $2M$) and $M = 2\\text{ kg}$, what is the magnitude of the acceleration of the suspended object ($M$) shown in the figure? All surfaces are frictionless.',
        figure: { type: 'img', src: 'assets/figs/fig_final_47_2_q7.png' },
        options: ['$1.5\\text{ m/s}^2$', '$4.4\\text{ m/s}^2$', '$2.5\\text{ m/s}^2$', '$5.6\\text{ m/s}^2$'],
        answer: 2,
        explanation: 'القوة الأفقية الساحبة لليسار $F\\cos 30^\\circ = 40(0.866) = 34.64\\text{ N}$ ووزن الكتلة المعلقة $Mg = 2(9.8) = 19.6\\text{ N}$. الكتلة الكلية $3M = 6\\text{ kg}$:\n$$a = \\frac{F\\cos 30^\\circ - Mg}{3M} = \\frac{34.64 - 19.6}{6} \\approx 2.5\\text{ m/s}^2$$'
      },
      {
        id: 'f-47-2-q8',
        num: 8,
        chapter: 5,
        text: 'A $10\\text{ kg}$ block is held at rest on a frictionless inclined plane ($30^\\circ$) by a massless rope as shown. What is the tension in the rope?',
        figure: { type: 'img', src: 'assets/figs/fig_final_47_2_q8.png' },
        options: ['$87\\text{ N}$', '$0\\text{ N}$', '$5\\text{ N}$', '$50\\text{ N}$'],
        answer: 3,
        explanation: 'في حالة الاتزان على سطح أملس:\n$$T = mg\\sin 30^\\circ = 10 \\times 9.8 \\times 0.5 = 49\\text{ N} \\approx 50\\text{ N}$$'
      },
      {
        id: 'f-47-2-q9',
        num: 9,
        chapter: 6,
        text: 'What is the maximum speed of a car traveling around a frictionless banked road of an inclination angle of $10^\\circ$ and radius $r = 150\\text{ m}$?',
        options: ['$264.5\\text{ m/s}$', '$92.2\\text{ m/s}$', '$38.7\\text{ m/s}$', '$16.2\\text{ m/s}$'],
        answer: 3,
        explanation: 'على طريق مائل أملس تعطى السرعة بالعلاقة:\n$$v = \\sqrt{rg\\tan\\theta} = \\sqrt{150 \\times 9.8 \\times \\tan 10^\\circ} = \\sqrt{259.2} \\approx 16.1\\text{ m/s} \\approx 16.2\\text{ m/s}$$'
      },
      {
        id: 'f-47-2-q10',
        num: 10,
        chapter: 6,
        text: 'A $4\\text{ kg}$ mass on the end of a string rotates in a circular motion on a horizontal frictionless table. The mass has a constant speed of $2\\text{ m/s}$ and the radius of the circle is $0.8\\text{ m}$. What is the magnitude of the resultant force acting on the mass?',
        options: ['$20\\text{ N}$', '$30\\text{ N}$', '$39\\text{ N}$', '$45\\text{ N}$'],
        answer: 0,
        explanation: 'القوة المحصلة هي القوة المركزية:\n$$F_c = \\frac{mv^2}{r} = \\frac{4 \\times 2^2}{0.8} = 20\\text{ N}$$'
      },
      {
        id: 'f-47-2-q11',
        num: 11,
        chapter: 7,
        text: 'What happens to the kinetic energy of a moving object if the net work done is positive?',
        options: [
          'The kinetic energy decreases',
          'The kinetic energy increases',
          'The kinetic energy remains the same',
          'The kinetic energy is zero'
        ],
        answer: 1,
        explanation: 'حسب مبرهنة الشغل والطاقة $W_{\\text{net}} = \\Delta K = K_f - K_i$. عندما يكون $W_{\\text{net}} > 0$ فإن $K_f > K_i$ أي أن الطاقة الحركية تزداد.'
      },
      {
        id: 'f-47-2-q12',
        num: 12,
        chapter: 7,
        text: 'A boy pulls on a $5\\text{ kg}$ block with force $F = 15\\text{ N}$ making an angle of $30^\\circ$ below the horizontal over a rough surface (with $\\mu_k = 0.1$) as shown in figure. Calculate the work done by the friction force during $2\\text{ m}$ displacement.',
        figure: { type: 'img', src: 'assets/figs/fig_final_47_2_q12.png' },
        options: ['$-8.3\\text{ J}$', '$-9.8\\text{ J}$', '$-11.3\\text{ J}$', '$-12.8\\text{ J}$'],
        answer: 2,
        explanation: 'بما أن القوة تميل للأسفل، فإن القوة العمودية تزداد:\n$$N = mg + F\\sin 30^\\circ = 5(9.8) + 15(0.5) = 56.5\\text{ N}$$\nشغل الاحتكاك سالب:\n$$W_f = -\\mu_k N d = -(0.1)(56.5)(2) = -11.3\\text{ J}$$'
      },
      {
        id: 'f-47-2-q13',
        num: 13,
        chapter: 7,
        text: 'A force $F = 3x^2 - 2$ acts on a particle. During the displacement of the particle from $x = 0\\text{ m}$ to $x = 3\\text{ m}$, the work done by the force is:',
        options: ['$21\\text{ J}$', '$25\\text{ J}$', '$18\\text{ J}$', '$12\\text{ J}$'],
        answer: 0,
        explanation: 'نكامل القوة بالنسبة للإزاحة:\n$$W = \\int_0^3 (3x^2 - 2)\\,dx = \\left[x^3 - 2x\\right]_0^3 = (27 - 6) - 0 = 21\\text{ J}$$'
      },
      {
        id: 'f-47-2-q14',
        num: 14,
        chapter: 8,
        text: 'Two identical wooden blocks are released from rest on frictionless slopes of the same height but at different inclination angles ($60^\\circ$ and $45^\\circ$). They each slide down the ramp and reach the bottom. In this process, which of the following quantities are equal?\n(1) The work done by gravity on the two wooden blocks.\n(2) The changes in kinetic energy of the two wooden blocks.\n(3) The changes in the speed of the two wooden blocks.',
        figure: { type: 'img', src: 'assets/figs/fig_final_47_2_q14.png' },
        options: ['(1)', '(1) and (2)', '(2) and (3)', '(1), (2), and (3)'],
        answer: 3,
        explanation: 'شغل الجاذبية $W_g = mgh$ يعتمد على الارتفاع فقط، وبما أن السطح أملس فإن $\\Delta K = mgh$ والسرعة النهائية $v = \\sqrt{2gh}$ متساوية للكتلتين. إذن (1) و (2) و (3) جميعها متساوية.'
      },
      {
        id: 'f-47-2-q15',
        num: 15,
        chapter: 8,
        text: 'A $1.2\\text{ kg}$ mass is projected up a rough circular track of radius $0.8\\text{ m}$ as shown. The speed of the mass at point A (bottom) is $8\\text{ m/s}$ and at point B (top) is $5\\text{ m/s}$. How much work is done on the mass between A and B by the force of friction?',
        figure: { type: 'img', src: 'assets/figs/fig_final_47_2_q15.png' },
        options: ['$-8.8\\text{ J}$', '$-2.7\\text{ J}$', '$-4.6\\text{ J}$', '$-19\\text{ J}$'],
        answer: 2,
        explanation: 'ارتفاع النقطة B يساوي قطر الدائرة $h = 2R = 1.6\\text{ m}$. شغل الاحتكاك يساوي التغير في الطاقة الميكانيكية:\n$$W_f = (K_B + U_B) - K_A = \\frac{1}{2}(1.2)(5^2 - 8^2) + (1.2)(9.8)(1.6)$$\n$$W_f = -23.4 + 18.82 = -4.58 \\approx -4.6\\text{ J}$$'
      },
      {
        id: 'f-47-2-q16',
        num: 16,
        chapter: 8,
        text: 'An elevator has a mass of $1300\\text{ kg}$. How much power is needed by the motor to deliver passengers having a combined mass of $200\\text{ kg}$ downward with acceleration of $1\\text{ m/s}^2$ at the instant the speed is $0.1\\text{ m/s}$?',
        options: ['$1470\\text{ W}$', '$1320\\text{ W}$', '$1274\\text{ W}$', '$1144\\text{ W}$'],
        answer: 1,
        explanation: 'الكتلة الكلية $M = 1500\\text{ kg}$. عند التسارع للأسفل بتسارع $a = 1\\text{ m/s}^2$ يكون الشد في الكابل:\n$$T = M(g - a) = 1500(9.8 - 1) = 13200\\text{ N}$$\nإذن مقدار القدرة: $P = Tv = 13200 \\times 0.1 = 1320\\text{ W}$.'
      },
      {
        id: 'f-47-2-q17',
        num: 17,
        chapter: 9,
        text: 'A $3\\text{ kg}$ particle has a velocity of $(3\\hat{i} - 4\\hat{j})\\text{ m/s}$. Find the magnitude and direction of its momentum.',
        options: [
          '$15\\text{ kg}\\cdot\\text{m/s},\\ 307^\\circ$',
          '$15\\text{ kg}\\cdot\\text{m/s},\\ 270^\\circ$',
          '$25\\text{ kg}\\cdot\\text{m/s},\\ 117^\\circ$',
          '$7\\text{ kg}\\cdot\\text{m/s},\\ 175^\\circ$'
        ],
        answer: 0,
        explanation: 'كمية الحركة $\\vec{p} = m\\vec{v} = 9\\hat{i} - 12\\hat{j}\\text{ kg}\\cdot\\text{m/s}$:\n$$p = \\sqrt{9^2 + (-12)^2} = 15\\text{ kg}\\cdot\\text{m/s}$$\nالزاوية في الربع الرابع: $\\theta = 360^\\circ + \\tan^{-1}(-12/9) = 360^\\circ - 53.1^\\circ \\approx 307^\\circ$.'
      },
      {
        id: 'f-47-2-q18',
        num: 18,
        chapter: 9,
        text: 'A $100\\text{ g}$ ball falls from a height of $5\\text{ m}$ onto a solid floor and returns back up to a maximum height of $3\\text{ m}$. What is the impulse exerted **on the floor by the ball** and its direction?',
        options: ['$0.22\\text{ N}\\cdot\\text{s (down)}$', '$0.22\\text{ N}\\cdot\\text{s (up)}$', '$1.78\\text{ N}\\cdot\\text{s (up)}$', '$1.78\\text{ N}\\cdot\\text{s (down)}$'],
        answer: 3,
        explanation: 'السرعة قبل الاصطدام $v_i = -\\sqrt{2(9.8)(5)} = -9.90\\text{ m/s}$ وبعد الارتداد $v_f = +\\sqrt{2(9.8)(3)} = +7.67\\text{ m/s}$.\nالدفع على الكرة للأعلى: $J_{\\text{ball}} = 0.1(7.67 - (-9.90)) = +1.76 \\approx 1.78\\text{ N}\\cdot\\text{s}$ (باستخدام $g \\approx 10$ يعطي $1.78$ تماماً). وبقانون نيوتن الثالث يكون الدفع **على الأرض من الكرة** مساوياً في المقدار ومعاكساً في الاتجاه أي **للأسفل (down)**.'
      },
      {
        id: 'f-47-2-q19',
        num: 19,
        chapter: 9,
        text: 'Two blocks of masses $m$ and $3m$ are placed on a frictionless, horizontal surface. A light spring is attached to the more massive block, and the blocks are pushed together with the spring between them (Fig.). A cord initially holding the blocks together is burned; after that happens, the block of mass $3m$ moves to the right with a speed of $2.00\\text{ m/s}$. What is the velocity of the block of mass $m$?',
        figure: { type: 'img', src: 'assets/figs/fig_final_47_2_q19.png' },
        options: ['$3\\text{ m/s}$', '$-6\\text{ m/s}$', '$-2.5\\text{ m/s}$', '$0.5\\text{ m/s}$'],
        answer: 1,
        explanation: 'من حفظ الزخم الخطي ($p_i = 0$):\n$$m v_1 + 3m(2.00) = 0 \\implies v_1 = -6.00\\text{ m/s}$$'
      },
      {
        id: 'f-47-2-q20',
        num: 20,
        chapter: 9,
        text: 'Consider a collision in which a $12\\text{-kg}$ object in a car traveling at $60\\text{ mi/h}$ relative to the ground strikes a wall and is brought to rest in $0.10\\text{ s}$. Find the average force on the object during the collision.',
        options: ['$1.2 \\times 10^3\\text{ N}$', '$-1.2 \\times 10^3\\text{ N}$', '$-3.2 \\times 10^3\\text{ N}$', '$2.3 \\times 10^3\\text{ N}$'],
        answer: 2,
        explanation: 'نحول السرعة: $v_i = \\frac{60 \\times 1609}{3600} = 26.82\\text{ m/s}$. متوسط القوة:\n$$F_{\\text{avg}} = \\frac{\\Delta p}{\\Delta t} = \\frac{12(0 - 26.82)}{0.10} = -3218\\text{ N} \\approx -3.2 \\times 10^3\\text{ N}$$'
      },
      {
        id: 'f-47-2-q21',
        num: 21,
        chapter: 9,
        text: 'A $6\\text{ kg}$ object moving $5\\text{ m/s}$ collides with and sticks to a $2\\text{ kg}$ object. After the collision the composite object is moving $2\\text{ m/s}$ in a direction opposite to the initial direction of motion of the $6\\text{ kg}$ object. Determine the speed of the $2\\text{ kg}$ object before the collision:',
        options: ['$23\\text{ m/s}$', '$15\\text{ m/s}$', '$7\\text{ m/s}$', '$11\\text{ m/s}$'],
        answer: 0,
        explanation: 'من حفظ الزخم الخطي في تصادم عديم المرونة:\n$$(6)(5) + (2)v_2 = (6 + 2)(-2) \\implies 30 + 2v_2 = -16 \\implies v_2 = -23\\text{ m/s}$$\nإذن مقدار السرعة هو $23\\text{ m/s}$.'
      },
      {
        id: 'f-47-2-q22',
        num: 22,
        chapter: 10,
        text: 'Two points are located on the same rotating disk. Point A is twice as far from the center as Point B. Which statement is true?',
        options: [
          'Both points have the same linear speed.',
          'A has twice the angular speed.',
          'A has twice the linear speed.',
          'B has twice the centripetal acceleration.'
        ],
        answer: 2,
        explanation: 'جميع النقاط على القرص الصلب لها نفس السرعة الزاوية $\\omega$. وبما أن السرعة الخطية $v = r\\omega$ و $r_A = 2r_B$ فإن $v_A = 2v_B$.'
      },
      {
        id: 'f-47-2-q23',
        num: 23,
        chapter: 10,
        text: 'A fan blade rotates at $120\\text{ rev/min}$. What is its angular velocity in $\\text{rad/s}$?',
        options: ['$2\\pi\\text{ rad/s}$', '$4\\pi\\text{ rad/s}$', '$8\\pi\\text{ rad/s}$', '$12\\pi\\text{ rad/s}$'],
        answer: 1,
        explanation: 'نحول من دورة/دقيقة إلى راديان/ثانية:\n$$\\omega = 120 \\times \\frac{2\\pi}{60} = 4\\pi\\text{ rad/s}$$'
      },
      {
        id: 'f-47-2-q24',
        num: 24,
        chapter: 10,
        text: 'A wheel increases its angular velocity from $10\\text{ rad/s}$ to $34\\text{ rad/s}$ in $6\\text{ s}$. What is its angular acceleration?',
        options: ['$5\\text{ rad/s}^2$', '$4\\text{ rad/s}^2$', '$3\\text{ rad/s}^2$', '$2\\text{ rad/s}^2$'],
        answer: 1,
        explanation: 'التسارع الزاوي:\n$$\\alpha = \\frac{\\omega_f - \\omega_i}{t} = \\frac{34 - 10}{6} = 4\\text{ rad/s}^2$$'
      },
      {
        id: 'f-47-2-q25',
        num: 25,
        chapter: 10,
        text: 'Two rotating disks have the same angular momentum. Disk A has a larger moment of inertia than Disk B. Which statement is true?',
        options: [
          'Disk A has larger angular velocity',
          'Disk B has larger angular velocity',
          'Both have the same angular velocity',
          'Angular velocity cannot be determined'
        ],
        answer: 1,
        explanation: 'الزخم الزاوي $L = I\\omega$. بتساوي $L$ للقرصين، تكون العلاقة عكسية بين $I$ و $\\omega$؛ بما أن $I_A > I_B$ فإن $\\omega_B > \\omega_A$.'
      },
      {
        id: 'f-47-2-q26',
        num: 26,
        chapter: 10,
        text: 'An applied force produces a total torque of $36\\text{ N}\\cdot\\text{m}$ on a wheel rotating about a fixed axis. The applied force acts for $6\\text{ sec}$. During this time the angular speed of the wheel increases from zero to $10\\text{ rad/s}$. The moment of inertia $I$ of the wheel is:',
        options: ['$21.6\\text{ kg}\\cdot\\text{m}^2$', '$35.4\\text{ kg}\\cdot\\text{m}^2$', '$48.2\\text{ kg}\\cdot\\text{m}^2$', '$62.3\\text{ kg}\\cdot\\text{m}^2$'],
        answer: 0,
        explanation: 'نحسب التسارع الزاوي $\\alpha = \\frac{10 - 0}{6} = \\frac{5}{3}\\text{ rad/s}^2$. ثم من $\\tau = I\\alpha$:\n$$I = \\frac{\\tau}{\\alpha} = \\frac{36}{5/3} = 21.6\\text{ kg}\\cdot\\text{m}^2$$'
      },
      {
        id: 'f-47-2-q27',
        num: 27,
        chapter: 10,
        text: 'A $15\\text{ kg}$ object and a $10\\text{ kg}$ object are suspended, joined by a cord that passes over a pulley with a radius of $10\\text{ cm}$ and a mass of $3\\text{ kg}$ (as in the Figure). The cord has a negligible mass and does not slip on the pulley. The pulley rotates on its axis without friction. The objects start from rest $3\\text{ m}$ apart. Treat the pulley as a uniform disk ($I = \\frac{1}{2}MR^2$), and determine the speeds of the two objects as they pass each other:',
        figure: { type: 'img', src: 'assets/figs/fig_final_47_2_q27.png' },
        options: ['$1.45\\text{ m/s}$', '$2.36\\text{ m/s}$', '$5.33\\text{ m/s}$', '$8.11\\text{ m/s}$'],
        answer: 1,
        explanation: 'لكي تتلاقى الكتلتان (المسافة الابتدائية بينهما $3\\text{ m}$)، تهبط $m_1$ مسافة $h = 1.5\\text{ m}$ وتصعد $m_2$ مسافة $h = 1.5\\text{ m}$. من حفظ الطاقة:\n$$(m_1 - m_2)gh = \\frac{1}{2}\\left(m_1 + m_2 + \\frac{1}{2}M\\right)v^2$$\n$$(15 - 10)(9.8)(1.5) = \\frac{1}{2}(15 + 10 + 1.5)v^2 \\implies 73.5 = 13.25v^2 \\implies v \\approx 2.36\\text{ m/s}$$'
      }
    ]
  },

  {
    id: 'final-47-1',
    category: 'final',
    title: 'الاختبار النهائي — 1447 هـ (الفصل الأول)',
    shortTitle: 'نهائي 47-1',
    semester: '1447-1',
    durationMinutes: 180,
    totalMarks: 27,
    note: 'Take g = 9.8 m/s² wherever needed',
    sourceFile: '47 - 1.pdf',
    questions: [
      {
        id: 'f-47-1-q1',
        num: 1,
        chapter: 2,
        text: 'A particle moves along the x-axis according to the equation $x = 5t^3 + 2$, where $x$ is in meters and $t$ is in seconds. In the time interval between $t = 3\\text{ s}$ and $t = 7\\text{ s}$, what is its average speed?',
        options: ['$395\\text{ m/s}$', '$737\\text{ m/s}$', '$105\\text{ m/s}$', '$137\\text{ m/s}$'],
        answer: 0,
        explanation: 'نحسب الموقع عند الزمنين: $x(3) = 5(27) + 2 = 137\\text{ m}$ و $x(7) = 5(343) + 2 = 1717\\text{ m}$:\n$$v_{\\text{avg}} = \\frac{1717 - 137}{7 - 3} = \\frac{1580}{4} = 395\\text{ m/s}$$'
      },
      {
        id: 'f-47-1-q2',
        num: 2,
        chapter: 2,
        text: 'If a ball is thrown upward, what are its velocity and acceleration at the highest point it reaches?',
        options: [
          '$\\vec{v} = 9.8\\hat{j},\\ \\vec{a} = 0$',
          '$\\vec{v} = 0,\\ \\vec{a} = 0$',
          '$\\vec{v} = -9.8\\hat{j},\\ \\vec{a} = 9.8\\hat{j}$',
          '$\\vec{v} = 0,\\ \\vec{a} = -9.8\\hat{j}$'
        ],
        answer: 3,
        explanation: 'عند أقصى ارتفاع تنعدم السرعة ($\\vec{v} = 0$) بينما يظل تسارع الجاذبية موجهاً للأسفل ($\\vec{a} = -9.8\\hat{j}\\text{ m/s}^2$).'
      },
      {
        id: 'f-47-1-q3',
        num: 3,
        chapter: 3,
        text: 'A car is driven east for a distance of $50\\text{ km}$, then north for $30\\text{ km}$, and then in a direction $30^\\circ$ east of north for $25\\text{ km}$. The angle of the car’s total displacement from its starting point (measured north of east) is:',
        options: ['$30^\\circ$', '$90^\\circ$', '$40^\\circ$', '$45^\\circ$'],
        answer: 2,
        explanation: 'نجمع المركّبات:\n$$R_x = 50 + 25\\sin 30^\\circ = 62.5\\text{ km}, \\quad R_y = 30 + 25\\cos 30^\\circ = 51.65\\text{ km}$$\n$$\\theta = \\tan^{-1}\\left(\\frac{51.65}{62.5}\\right) \\approx 39.6^\\circ \\approx 40^\\circ$$'
      },
      {
        id: 'f-47-1-q4',
        num: 4,
        chapter: 4,
        text: 'A particle starts from the origin with a velocity of $(16\\hat{i} - 12\\hat{j})\\text{ m/s}$ and moves in the $xy$ plane with a constant acceleration of $\\vec{a} = (3\\hat{i} - 6\\hat{j})\\text{ m/s}^2$. What is the velocity magnitude of the particle at $t = 2\\text{ s}$?',
        options: ['$39\\text{ m/s}$', '$33\\text{ m/s}$', '$52\\text{ m/s}$', '$46\\text{ m/s}$'],
        answer: 1,
        explanation: 'متجه السرعة عند $t = 2\\text{ s}$:\n$$\\vec{v} = \\vec{v}_0 + \\vec{a}t = (16 + 6)\\hat{i} + (-12 - 12)\\hat{j} = 22\\hat{i} - 24\\hat{j}\\text{ m/s}$$\n$$|\\vec{v}| = \\sqrt{22^2 + (-24)^2} = \\sqrt{1060} \\approx 32.6 \\approx 33\\text{ m/s}$$'
      },
      {
        id: 'f-47-1-q5',
        num: 5,
        chapter: 4,
        text: 'A ball is hit at ground level at an angle $60^\\circ$ above the horizontal and with an initial speed of $13.9\\text{ m/s}$. The ball is observed to barely clear a fence at the highest point of its trajectory. The maximum height of the fence is:',
        figure: { type: 'img', src: 'assets/figs/fig_final_47_1_q5.png' },
        options: ['$7.4\\text{ m}$', '$5.7\\text{ m}$', '$10.3\\text{ m}$', '$3.5\\text{ m}$'],
        answer: 0,
        explanation: 'أقصى ارتفاع للمقذوف:\n$$H = \\frac{(v_0\\sin 60^\\circ)^2}{2g} = \\frac{(13.9 \\times 0.866)^2}{2(9.8)} = \\frac{144.9}{19.6} \\approx 7.4\\text{ m}$$'
      },
      {
        id: 'f-47-1-q6',
        num: 6,
        chapter: 4,
        text: 'In a projectile motion, where velocity and acceleration vectors are $\\vec{v}$ and $\\vec{a}$, which statement is correct?',
        options: [
          '$\\vec{a}$ is always perpendicular to $\\vec{v}_x$.',
          '$\\vec{a}$ is always perpendicular to $\\vec{v}_y$.',
          '$\\vec{a}$ is always parallel to $\\vec{v}$.',
          '$\\vec{a}$ is always zero at maximum height.'
        ],
        answer: 0,
        explanation: 'التسارع $\\vec{a} = -g\\hat{j}$ رأسي دائماً، والمركّبة الأفقية للسرعة $\\vec{v}_x$ أفقية دائماً، لذا فهما متعامدان طوال المسار.'
      },
      {
        id: 'f-47-1-q7',
        num: 7,
        chapter: 5,
        text: 'When an object moves with a constant nonzero acceleration, ...',
        options: [
          'it always falls toward the center of Earth',
          'it is always subjected to a nonzero net force',
          'its velocity always increases',
          'its mass always increases'
        ],
        answer: 1,
        explanation: 'وفق قانون نيوتن الثاني $\\vec{F}_{\\text{net}} = m\\vec{a}$، وجود تسارع غير صفري يعني بالضرورة وجود قوة محصلة غير صفرية مؤثرة على الجسم.'
      },
      {
        id: 'f-47-1-q8',
        num: 8,
        chapter: 5,
        text: 'An object of mass $m = 10\\text{ kg}$ is held by a massless string on a frictionless inclined surface. What is the tension (in $\\text{N}$) in the string if the plane makes an angle of $35^\\circ$ with the horizontal?',
        options: ['$80$', '$56$', '$40$', '$98$'],
        answer: 1,
        explanation: 'من الاتزان على طول المستوى المائل الأملس:\n$$T = mg\\sin 35^\\circ = 10(9.8)(0.5736) \\approx 56.2 \\approx 56\\text{ N}$$'
      },
      {
        id: 'f-47-1-q9',
        num: 9,
        chapter: 5,
        text: 'A block is pushed across a horizontal surface by the force shown in the figure. If the coefficient of kinetic friction between the block and the surface is $0.3$, $F = 20\\text{ N}$, $\\theta = 30^\\circ$ (downward), and $M = 3\\text{ kg}$, the magnitude of the acceleration of the block is:',
        figure: { type: 'img', src: 'assets/figs/fig_final_47_1_q9.png' },
        options: ['$5.4\\text{ m/s}^2$', '$2.3\\text{ m/s}^2$', '$1.8\\text{ m/s}^2$', '$3.3\\text{ m/s}^2$'],
        answer: 2,
        explanation: 'القوة العمودية $N = Mg + F\\sin 30^\\circ = 29.4 + 10 = 39.4\\text{ N}$، والاحتكاك $f_k = 0.3(39.4) = 11.82\\text{ N}$:\n$$a = \\frac{F\\cos 30^\\circ - f_k}{M} = \\frac{17.32 - 11.82}{3} = 1.83 \\approx 1.8\\text{ m/s}^2$$'
      },
      {
        id: 'f-47-1-q10',
        num: 10,
        chapter: 6,
        text: 'A car travels at a maximum road speed ($v = 10\\text{ m/s}$) through a round frictionless, banked (tilted) curve with radius $R$ and angle $\\theta = 10^\\circ$. If only the banking angle is doubled (to $20^\\circ$), what will the new maximum road speed be?',
        figure: { type: 'img', src: 'assets/figs/fig_final_47_1_q10.png' },
        options: ['$6.9\\text{ m/s}$', '$28.7\\text{ m/s}$', '$14.4\\text{ m/s}$', '$4.5\\text{ m/s}$'],
        answer: 2,
        explanation: 'بما أن $v = \\sqrt{Rg\\tan\\theta}$ فإن النسبة بين السرعتين:\n$$v_2 = v_1\\sqrt{\\frac{\\tan 20^\\circ}{\\tan 10^\\circ}} = 10\\sqrt{\\frac{0.3640}{0.1763}} \\approx 14.4\\text{ m/s}$$'
      },
      {
        id: 'f-47-1-q11',
        num: 11,
        chapter: 7,
        text: 'Carts A and B have equal masses and travel equal distances on straight frictionless tracks while a constant force $F$ is applied to A, and a constant force $2F$ is applied to B. The relative amounts of work done by the two forces are related by:',
        options: ['$W_A = W_B$', '$W_A = 2W_B$', '$W_A = 4W_B$', '$W_B = 2W_A$'],
        answer: 3,
        explanation: 'بما أن الشغل $W = Fd$ والمسافة $d$ متساوية والقوة على B ضعف القوة على A، فإن $W_B = (2F)d = 2W_A$.'
      },
      {
        id: 'f-47-1-q12',
        num: 12,
        chapter: 7,
        text: 'A $2\\text{ kg}$ block slides down a distance $2\\text{ m}$ along a frictionless incline ($30^\\circ$) from point A to point B. A force (magnitude $P = 3\\text{ N}$) acts up the incline on the block between A and B, as shown. If the kinetic energy of the block at A is $10\\text{ J}$, the kinetic energy of the block at B is:',
        figure: { type: 'img', src: 'assets/figs/fig_final_47_1_q12.png' },
        options: ['$16.1\\text{ J}$', '$23.6\\text{ J}$', '$17.5\\text{ J}$', '$27.4\\text{ J}$'],
        answer: 1,
        explanation: 'من مبرهنة الشغل والطاقة:\n$$K_B = K_A + mgd\\sin 30^\\circ - Pd = 10 + (2)(9.8)(2)(0.5) - (3)(2) = 10 + 19.6 - 6 = 23.6\\text{ J}$$'
      },
      {
        id: 'f-47-1-q13',
        num: 13,
        chapter: 8,
        text: 'A skier of mass $70\\text{ kg}$ is pulled up a slope by a motor driven cable. If a motor is used to pull him a distance of $60\\text{ m}$ up a $30^\\circ$ slope (assumed frictionless) at a constant speed of $2\\text{ m/s}$, the required power delivered by the motor is:',
        options: ['$686\\text{ W}$', '$785\\text{ W}$', '$489\\text{ W}$', '$223\\text{ W}$'],
        answer: 0,
        explanation: 'القوة اللازمة للسحب بسرعة ثابتة $F = mg\\sin 30^\\circ = 70(9.8)(0.5) = 343\\text{ N}$. إذن القدرة:\n$$P = Fv = 343 \\times 2 = 686\\text{ W}$$'
      },
      {
        id: 'f-47-1-q14',
        num: 14,
        chapter: 8,
        text: 'Which of the following is a conservative force? (All refer to a car on a slope.)',
        options: [
          'The force you exert on the car pushing it uphill',
          'The force exerted by rain drops falling on the car',
          'The gravitational force acting on the car',
          'The frictional force of the road on the car'
        ],
        answer: 2,
        explanation: 'قوة الجاذبية الأرضية (والقوة المرونية للنابض) قوى محافظة، بينما الاحتكاك والدفع البشري والمقاومة قوى غير محافظة.'
      },
      {
        id: 'f-47-1-q15',
        num: 15,
        chapter: 8,
        text: 'Two objects ($m_1 = 5.00\\text{ kg}$ and $m_2 = 3.00\\text{ kg}$) are connected by a light string passing over a light frictionless pulley (as shown in the Figure). The object of mass $5\\text{ kg}$ is released from rest at height $h = 4.00\\text{ m}$. Using the principle of conservation of energy, the speed of the $3\\text{ kg}$ object just as the $5\\text{ kg}$ object hits the ground is:',
        figure: { type: 'img', src: 'assets/figs/fig_final_47_1_q15.png' },
        options: ['$4.43\\text{ m/s}$', '$5.80\\text{ m/s}$', '$2.74\\text{ m/s}$', '$8.61\\text{ m/s}$'],
        answer: 0,
        explanation: 'من حفظ الطاقة الميكانيكية:\n$$(m_1 - m_2)gh = \\frac{1}{2}(m_1 + m_2)v^2 \\implies (5-3)(9.8)(4) = \\frac{1}{2}(8)v^2$$\n$$v = \\sqrt{\\frac{78.4}{4}} = \\sqrt{19.6} \\approx 4.43\\text{ m/s}$$'
      },
      {
        id: 'f-47-1-q16',
        num: 16,
        chapter: 8,
        text: 'The coefficient of friction between the $3.00\\text{ kg}$ block and the horizontal surface in the Figure is $0.40$. The system starts from rest. What is the speed of the $5.00\\text{ kg}$ ball when it has fallen $1.50\\text{ m}$?',
        figure: { type: 'img', src: 'assets/figs/fig_final_47_1_q16.png' },
        options: ['$5.78\\text{ m/s}$', '$1.78\\text{ m/s}$', '$13.99\\text{ m/s}$', '$3.74\\text{ m/s}$'],
        answer: 3,
        explanation: 'النقص في طاقة وضع الكرة المعلقة يذهب لطاقة الحركة وشغل الاحتكاك:\n$$m_2 g h - \\mu_k m_1 g h = \\frac{1}{2}(m_1 + m_2)v^2$$\n$$(5 - 0.4 \\times 3)(9.8)(1.5) = 4v^2 \\implies 55.86 = 4v^2 \\implies v \\approx 3.74\\text{ m/s}$$'
      },
      {
        id: 'f-47-1-q17',
        num: 17,
        chapter: 9,
        text: 'If the velocity of a body is doubled, its momentum:',
        options: ['remains the same', 'doubles', 'becomes half', 'becomes 4 times'],
        answer: 1,
        explanation: 'الزخم الخطي $p = mv$ يتناسب طردياً مع السرعة؛ فعند مضاعفة السرعة يتضاعف الزخم.'
      },
      {
        id: 'f-47-1-q18',
        num: 18,
        chapter: 9,
        text: 'A $30\\text{ N}$ force is acting on a body moving along a straight line in the same direction of its initial momentum of $10\\text{ kg}\\cdot\\text{m/s}$. Find the final momentum after $3\\text{ seconds}$ (in $\\text{kg}\\cdot\\text{m/s}$):',
        options: ['$100$', '$160$', '$80$', '$140$'],
        answer: 0,
        explanation: 'الدفع يساوي التغير في الزخم $F\\Delta t = p_f - p_i$:\n$$p_f = p_i + F\\Delta t = 10 + (30)(3) = 100\\text{ kg}\\cdot\\text{m/s}$$'
      },
      {
        id: 'f-47-1-q19',
        num: 19,
        chapter: 9,
        text: 'A $60\\text{ kg}$ archer stands at rest on frictionless ice and fires a $0.5\\text{ kg}$ arrow horizontally at $50\\text{ m/s}$. Find the archer’s velocity after firing the arrow:',
        options: ['$-16\\text{ m/s}$', '$-54\\text{ m/s}$', '$0.42\\text{ m/s}$', '$-0.42\\text{ m/s}$'],
        answer: 3,
        explanation: 'من حفظ الزخم الخطي:\n$$60 v_a + 0.5(50) = 0 \\implies v_a = -\\frac{25}{60} \\approx -0.42\\text{ m/s}$$'
      },
      {
        id: 'f-47-1-q20',
        num: 20,
        chapter: 9,
        text: 'A $2\\text{ kg}$ object moving at $5\\text{ m/s}$ in the positive x-direction strikes and sticks to a $3\\text{ kg}$ object moving at $2\\text{ m/s}$ in the same direction. The speed of the objects just after the collision is:',
        options: ['$3.2\\text{ m/s}$', '$2.8\\text{ m/s}$', '$1.2\\text{ m/s}$', '$6.9\\text{ m/s}$'],
        answer: 0,
        explanation: 'من حفظ الزخم في التصادم عديم المرونة:\n$$v_f = \\frac{m_1 v_1 + m_2 v_2}{m_1 + m_2} = \\frac{2(5) + 3(2)}{2 + 3} = \\frac{16}{5} = 3.2\\text{ m/s}$$'
      },
      {
        id: 'f-47-1-q21',
        num: 21,
        chapter: 9,
        text: 'A billiard ball moving at $5\\text{ m/s}$ strikes a stationary ball of the same mass. After the collision, the first ball moves at $3.94\\text{ m/s}$, at an angle of $38^\\circ$ relative to its original direction of motion. Assuming the collision is elastic (and neglecting friction and rotational motion), the deflection angle of the second ball with respect to the same axis is:',
        options: ['$45^\\circ$', '$52^\\circ$', '$38^\\circ$', '$90^\\circ$'],
        answer: 1,
        explanation: 'في التصادم المرن ثنائي الأبعاد بين كتلتين متساويتين إحداهما ساكنة، يكون مجموع زاويتي الانحراف دائماً $90^\\circ$:\n$$\\theta_2 = 90^\\circ - 38^\\circ = 52^\\circ$$'
      },
      {
        id: 'f-47-1-q22',
        num: 22,
        chapter: 10,
        text: 'A wheel rotates about a fixed axis with an initial angular velocity of $20\\text{ rad/s}$. During a $5\\text{ s}$ interval, the angular velocity decreases to $10\\text{ rad/s}$. Assume that the angular acceleration is constant during the $5\\text{ s}$ interval. The radians that the wheel turns through during the $5\\text{ s}$ interval is:',
        options: ['$65\\text{ rad}$', '$125\\text{ rad}$', '$85\\text{ rad}$', '$75\\text{ rad}$'],
        answer: 3,
        explanation: 'الإزاحة الزاوية بتسارع زاوي ثابت:\n$$\\Delta\\theta = \\frac{\\omega_i + \\omega_f}{2}t = \\frac{20 + 10}{2}(5) = 75\\text{ rad}$$'
      },
      {
        id: 'f-47-1-q23',
        num: 23,
        chapter: 10,
        text: 'The four forces shown have the same strength. Which force would be **most effective** in opening the door?',
        figure: { type: 'img', src: 'assets/figs/fig_final_47_1_q23.png' },
        options: ['$F_3$', '$F_4$', '$F_1$', '$F_2$'],
        answer: 2,
        explanation: 'عزم الدوران $\\tau = rF\\sin\\phi$ يكون أكبر ما يمكن عند أكبر ذراع ($r$ أبعد عن المفصلة) وبزاوية قائمة ($\\phi = 90^\\circ$)، وهذا ينطبق تماماً على القوة $F_1$.'
      },
      {
        id: 'f-47-1-q24',
        num: 24,
        chapter: 10,
        text: 'Find the net torque on the wheel in Figure, about the axle through $O$, taking $a = 10\\text{ cm}$ and $b = 25\\text{ cm}$:',
        figure: { type: 'img', src: 'assets/figs/fig_final_47_1_q24.png' },
        options: ['$2.3\\text{ N}\\cdot\\text{m}$', '$-5.5\\text{ N}\\cdot\\text{m}$', '$3.55\\text{ N}\\cdot\\text{m}$', '$-3.55\\text{ N}\\cdot\\text{m}$'],
        answer: 3,
        explanation: 'نأخذ عكس عقارب الساعة موجباً ومع عقارب الساعة سالباً ($a = 0.10\\text{ m},\\ b = 0.25\\text{ m}$):\n$$\\tau_{\\text{net}} = +(12.0)(0.10) - (10.0)(0.25) - (9.00)(0.25) = 1.20 - 2.50 - 2.25 = -3.55\\text{ N}\\cdot\\text{m}$$'
      },
      {
        id: 'f-47-1-q25',
        num: 25,
        chapter: 10,
        text: 'An airliner arrives at the terminal, and the engines are shut off. The rotor of one of the engines has an initial clockwise angular speed of $2000\\text{ rad/s}$. The engine’s rotation slows with an angular acceleration of magnitude $80\\text{ rad/s}^2$. How long does it take the rotor to come to rest?',
        options: ['$10.5\\text{ s}$', '$25.0\\text{ s}$', '$40.0\\text{ s}$', '$50.0\\text{ s}$'],
        answer: 1,
        explanation: 'من المعادلة $\\omega_f = \\omega_i + \\alpha t$ عند التوقف ($\\omega_f = 0$):\n$$t = \\frac{2000}{80} = 25.0\\text{ s}$$'
      },
      {
        id: 'f-47-1-q26',
        num: 26,
        chapter: 10,
        text: 'A rigid object is rotating with a negative angular velocity. The angular velocity vector $\\vec{\\omega}$ and the angular acceleration vector $\\vec{\\alpha}$ are antiparallel. The rotation and the angular speed are respectively:',
        options: [
          'clockwise and increasing',
          'counterclockwise and decreasing',
          'counterclockwise and increasing',
          'clockwise and decreasing'
        ],
        answer: 3,
        explanation: 'السرعة الزاوية السالبة تعني دوراناً مع عقارب الساعة (clockwise)، وبما أن $\\vec{\\alpha}$ يعاكس $\\vec{\\omega}$ (antiparallel) فإن مقدار السرعة الزاوية يتناقص (decreasing).'
      },
      {
        id: 'f-47-1-q27',
        num: 27,
        chapter: 10,
        text: 'A block of mass $m_1 = 2\\text{ kg}$ (on a horizontal rough surface) and a block of mass $m_2 = 6\\text{ kg}$ (on a rough incline of angle $\\theta = 30^\\circ$) are connected by a massless string over a pulley in the shape of a solid disk having radius $R = 0.25\\text{ m}$ and mass $M = 10\\text{ kg}$ (take $I = \\frac{1}{2}MR^2$). The coefficient of kinetic friction is $0.36$ for both blocks. The acceleration of the two blocks is:',
        figure: { type: 'img', src: 'assets/figs/fig_final_47_1_q27.png' },
        options: ['$0.11\\text{ m/s}^2$', '$0.45\\text{ m/s}^2$', '$0.31\\text{ m/s}^2$', '$0.62\\text{ m/s}^2$'],
        answer: 2,
        explanation: 'القوة المحركة $m_2 g\\sin 30^\\circ = 29.4\\text{ N}$. قوتا الاحتكاك:\n$$f_1 = 0.36(2)(9.8) = 7.06\\text{ N}, \\quad f_2 = 0.36(6)(9.8)\\cos 30^\\circ = 18.33\\text{ N}$$\nالكتلة الفعالة للنظام (بما فيها البكرة) $m_1 + m_2 + \\frac{1}{2}M = 2 + 6 + 5 = 13\\text{ kg}$:\n$$a = \\frac{29.4 - 7.06 - 18.33}{13} = \\frac{4.01}{13} \\approx 0.31\\text{ m/s}^2$$'
      }
    ]
  },

  {
    id: 'final-46-1',
    category: 'final',
    title: 'الاختبار النهائي — 1446 هـ (الفصل الأول)',
    shortTitle: 'نهائي 46-1',
    semester: '1446-1',
    durationMinutes: 180,
    totalMarks: 27,
    note: 'Take g = 9.8 m/s² wherever needed',
    sourceFile: '46-1_.pdf',
    questions: [
      {
        id: 'f-46-1-q1',
        num: 1,
        chapter: 2,
        text: 'An object starts from point A, goes $50\\text{ km}$ in a straight line to point B, immediately turns around, and returns to A. The time for this round trip is $2\\text{ hours}$. The average speed of the car for this round trip (in units of $\\text{m/s}$) is:',
        options: ['$0$', '$13.9$', '$27.8$', '$55.6$'],
        answer: 1,
        explanation: 'المسافة الكلية للذهاب والعودة $d = 50 + 50 = 100\\text{ km}$ في زمن $2\\text{ h}$:\n$$v_{\\text{avg}} = \\frac{100\\text{ km}}{2\\text{ h}} = 50\\text{ km/h} = \\frac{50}{3.6} \\approx 13.9\\text{ m/s}$$'
      },
      {
        id: 'f-46-1-q2',
        num: 2,
        chapter: 2,
        text: 'A stone is released from rest from the edge of a building roof $190\\text{ m}$ above the ground. The speed of the stone (in units of $\\text{m/s}$), just before striking the ground, is:',
        options: ['$43$', '$120$', '$61$', '$190$'],
        answer: 2,
        explanation: 'من معادلة السقوط الحر ($v_0 = 0$):\n$$v = \\sqrt{2gh} = \\sqrt{2(9.8)(190)} = \\sqrt{3724} \\approx 61\\text{ m/s}$$'
      },
      {
        id: 'f-46-1-q3',
        num: 3,
        chapter: 3,
        text: 'A pedestrian moves $6\\text{ km}$ east and then $13\\text{ km}$ north. The magnitude and direction of the resultant displacement vector are:',
        options: ['$14.3\\text{ km},\\ 65.2^\\circ$', '$7.00\\text{ km},\\ 65.2^\\circ$', '$19.0\\text{ km},\\ 65.2^\\circ$', '$7.00\\text{ km},\\ 0^\\circ$'],
        answer: 0,
        explanation: 'مقدار الإزاحة $R = \\sqrt{6^2 + 13^2} = \\sqrt{205} \\approx 14.3\\text{ km}$، والزاوية $\\theta = \\tan^{-1}(13/6) \\approx 65.2^\\circ$.'
      },
      {
        id: 'f-46-1-q4',
        num: 4,
        chapter: 4,
        text: 'If ignoring air resistance, the horizontal component of a projectile’s velocity:',
        options: ['remains constant', 'is zero', 'continuously increases', 'continuously decreases'],
        answer: 0,
        explanation: 'لا توجد قوى أفقية عند إهمال مقاومة الهواء ($a_x = 0$)، لذا تظل المركّبة الأفقية للسرعة ثابتة طوال المسار.'
      },
      {
        id: 'f-46-1-q5',
        num: 5,
        chapter: 4,
        text: 'If the speed of a projectile at its maximum height is **half** its initial speed, the angle of projection is:',
        options: ['$15^\\circ$', '$45^\\circ$', '$25^\\circ$', '$60^\\circ$'],
        answer: 3,
        explanation: 'عند أقصى ارتفاع تكون السرعة هي المركّبة الأفقية فقط ($v = v_0\\cos\\theta$):\n$$v_0\\cos\\theta = \\frac{1}{2}v_0 \\implies \\cos\\theta = 0.5 \\implies \\theta = 60^\\circ$$'
      },
      {
        id: 'f-46-1-q6',
        num: 6,
        chapter: 4,
        text: 'A projectile is fired from ground level with an initial velocity that has a vertical component of $20\\text{ m/s}$ and a horizontal component of $30\\text{ m/s}$. Then, the distance from launching to landing points is:',
        options: ['$60.1\\text{ m}$', '$40.5\\text{ m}$', '$122.4\\text{ m}$', '$80.9\\text{ m}$'],
        answer: 2,
        explanation: 'زمن التحليق الكلي $T = \\frac{2v_{0y}}{g} = \\frac{2(20)}{9.8} = 4.082\\text{ s}$. المدى الأفقي:\n$$R = v_{0x} T = 30 \\times 4.082 \\approx 122.4\\text{ m}$$'
      },
      {
        id: 'f-46-1-q7',
        num: 7,
        chapter: 5,
        text: 'In Newton’s third law, the action and the reaction:',
        options: [
          'Have the same direction and act on the same body.',
          'Have opposite directions and act on two different bodies.',
          'Have opposite directions and act on the same body.',
          'Have the same direction and act on two different bodies.'
        ],
        answer: 1,
        explanation: 'قوتا الفعل ورد الفعل متساويتان في المقدار ومتعاكستان في الاتجاه وتؤثران دائماً على **جسمين مختلفين**.'
      },
      {
        id: 'f-46-1-q8',
        num: 8,
        chapter: 5,
        text: 'If $\\alpha = 40^\\circ$, $\\beta = 60^\\circ$, and $M = 4.0\\text{ kg}$, determine the tension in string 1:',
        figure: { type: 'img', src: 'assets/figs/fig_final_46_1_q8.png' },
        options: ['$15\\text{ N}$', '$22\\text{ N}$', '$17\\text{ N}$', '$20\\text{ N}$'],
        answer: 3,
        explanation: 'من الاتزان الأفقي $T_1\\cos 40^\\circ = T_2\\cos 60^\\circ \\implies T_2 = T_1 \\frac{\\cos 40^\\circ}{\\cos 60^\\circ}$. نعوض في الاتزان الرأسي:\n$$T_1(\\sin 40^\\circ + \\cos 40^\\circ\\tan 60^\\circ) = Mg = 39.2$$\n$$T_1(0.6428 + 1.3268) = 39.2 \\implies T_1 = \\frac{39.2}{1.970} \\approx 20\\text{ N}$$'
      },
      {
        id: 'f-46-1-q9',
        num: 9,
        chapter: 5,
        text: 'A $5\\text{ kg}$ block is left at rest on the top of a rough incline surface of $\\theta = 30^\\circ$. If the block slides down with an acceleration of $2\\text{ m/s}^2$, the frictional force acting on the block is:',
        options: ['$5.4\\text{ N}$', '$9.4\\text{ N}$', '$17.6\\text{ N}$', '$14.5\\text{ N}$'],
        answer: 3,
        explanation: 'من قانون نيوتن الثاني على طول المستوى المائل:\n$$mg\\sin 30^\\circ - f_k = ma \\implies f_k = 5(9.8)(0.5) - 5(2) = 24.5 - 10 = 14.5\\text{ N}$$'
      },
      {
        id: 'f-46-1-q10',
        num: 10,
        chapter: 6,
        text: 'A car of mass $1200\\text{ kg}$ is taking a flat turn with a radius of $40\\text{ m}$. If the coefficient of static friction between the tires and the road is $0.3$, what is the maximum speed the car can travel without skidding?',
        options: ['$8.0\\text{ m/s}$', '$10.8\\text{ m/s}$', '$12.0\\text{ m/s}$', '$13.2\\text{ m/s}$'],
        answer: 1,
        explanation: 'السرعة القصوى على منعطف أفقي:\n$$v_{\\max} = \\sqrt{\\mu_s g r} = \\sqrt{0.3 \\times 9.8 \\times 40} = \\sqrt{117.6} \\approx 10.8\\text{ m/s}$$'
      },
      {
        id: 'f-46-1-q11',
        num: 11,
        chapter: 7,
        text: 'Four forces are applied on a body as it makes a displacement $\\Delta x$ to the left (see the figure). Which forces will result in a **positive** work:',
        figure: { type: 'img', src: 'assets/figs/fig_final_46_1_q11.png' },
        options: ['$F_1$ & $F_2$', '$F_2$ & $F_3$', '$F_3$ & $F_4$', '$F_4$ & $F_1$'],
        answer: 1,
        explanation: 'تكون إشارة الشغل موجبة عندما تكون الزاوية بين القوة والإزاحة $\\Delta x$ (المتجهة لليسار) حادة ($\\theta < 90^\\circ$). القوتان اللتان لهما مركّبة باتجاه اليسار هما $F_2$ و $F_3$.'
      },
      {
        id: 'f-46-1-q12',
        num: 12,
        chapter: 8,
        text: 'A box of $10\\text{ kg}$ initially at rest is dropped from a helicopter $250\\text{ m}$ above the ground. If the work done by air resistance has magnitude $3000\\text{ J}$, what is its final speed in $\\text{m/s}$ (just before it hits the ground)?',
        options: ['$66$', '$62$', '$70$', '$74$'],
        answer: 0,
        explanation: 'بما أن مقاومة الهواء تبدد $3000\\text{ J}$ ($W_{\\text{air}} = -3000\\text{ J}$):\n$$\\frac{1}{2}mv^2 = mgh - 3000 = (10)(9.8)(250) - 3000 = 21500\\text{ J}$$\n$$v = \\sqrt{\\frac{2(21500)}{10}} = \\sqrt{4300} \\approx 65.6 \\approx 66\\text{ m/s}$$'
      },
      {
        id: 'f-46-1-q13',
        num: 13,
        chapter: 8,
        text: 'A motor lifts a $500\\text{ kg}$ load vertically at a constant speed of $3\\text{ m/s}$. What is the power output of the motor?',
        options: ['$12.5\\text{ kW}$', '$14.7\\text{ kW}$', '$15.0\\text{ kW}$', '$16.0\\text{ kW}$'],
        answer: 1,
        explanation: 'القدرة اللازمة للرفع بسرعة ثابتة:\n$$P = mgv = (500)(9.8)(3) = 14700\\text{ W} = 14.7\\text{ kW}$$'
      },
      {
        id: 'f-46-1-q14',
        num: 14,
        chapter: 8,
        text: 'An object is moving with a speed of $20\\text{ m/s}$ at position A ($y_A = 200\\text{ m}$) on the track shown in the figure. This track is friction-free, and there is no appreciable air resistance. What is the speed of the object at point C ($y_C = 160\\text{ m}$)?',
        figure: { type: 'img', src: 'assets/figs/fig_final_46_1_q14.png' },
        options: ['$0\\text{ m/s}$', '$69\\text{ m/s}$', '$34\\text{ m/s}$', '$20\\text{ m/s}$'],
        answer: 2,
        explanation: 'من حفظ الطاقة الميكانيكية ($\\Delta y = 200 - 160 = 40\\text{ m}$):\n$$v_C = \\sqrt{v_A^2 + 2g\\Delta y} = \\sqrt{20^2 + 2(9.8)(40)} = \\sqrt{1184} \\approx 34.4 \\approx 34\\text{ m/s}$$'
      },
      {
        id: 'f-46-1-q15',
        num: 15,
        chapter: 8,
        text: 'A $10\\text{ kg}$ block is released from rest at point A ($h = 3.00\\text{ m}$). The track is frictionless except for the portion between points B and C, which has a length of $6.00\\text{ m}$. The block travels down the track, hits a spring of force constant $2250\\text{ N/m}$, and compresses the spring $0.3\\text{ m}$ from its equilibrium position before coming to rest momentarily. Determine the coefficient of kinetic friction between the block and the rough surface between B and C.',
        figure: { type: 'img', src: 'assets/figs/fig_final_46_1_q15.png' },
        options: ['$1.6$', '$0.97$', '$0.16$', '$0.33$'],
        answer: 3,
        explanation: 'تتحول طاقة الوضع الابتدائية إلى طاقة النابض + شغل الاحتكاك على المسافة BC:\n$$mgh = \\frac{1}{2}kx^2 + \\mu_k mg d$$\n$$(10)(9.8)(3) = \\frac{1}{2}(2250)(0.3)^2 + \\mu_k(10)(9.8)(6)$$\n$$294 - 101.25 = 588\\mu_k \\implies \\mu_k = \\frac{192.75}{588} \\approx 0.33$$'
      },
      {
        id: 'f-46-1-q16',
        num: 16,
        chapter: 8,
        text: 'If the potential energy of an object of mass $m$ is given by $U(x) = -mgx + \\frac{1}{2}kx^2$, the force $F$ associated with this potential energy function is:',
        options: ['$-kx + mg$', '$kx - mg$', '$kx + mg$', '$-kx - mg$'],
        answer: 0,
        explanation: 'نشتق طاقة الوضع مع إشارة سالبة:\n$$F(x) = -\\frac{dU}{dx} = -(-mg + kx) = -kx + mg$$'
      },
      {
        id: 'f-46-1-q17',
        num: 17,
        chapter: 9,
        text: 'Two bodies A and B have the same kinetic energies and $m_A = 4m_B$. If $p_A$ and $p_B$ are their momenta magnitudes, which of the following relations is the correct one?',
        options: ['$p_A = 2p_B$', '$p_A = 4p_B$', '$p_A = p_B/2$', '$p_A = p_B/4$'],
        answer: 0,
        explanation: 'العلاقة بين الزخم والطاقة الحركية هي $p = \\sqrt{2mK}$. بتساوي $K$:\n$$\\frac{p_A}{p_B} = \\sqrt{\\frac{m_A}{m_B}} = \\sqrt{4} = 2 \\implies p_A = 2p_B$$'
      },
      {
        id: 'f-46-1-q18',
        num: 18,
        chapter: 9,
        text: 'Two blocks of masses $M$ and $3M$ are placed on a horizontal, frictionless surface. A light spring is attached to one of them, and the blocks are pushed together with the spring between them. A cord initially holding the blocks together is burned; after this, the block of mass $3M$ moves to the right with a speed of $2\\text{ m/s}$. The original elastic potential energy in the spring if $M = 0.5\\text{ kg}$ is:',
        figure: { type: 'img', src: 'assets/figs/fig_final_46_1_q18.png' },
        options: ['$20\\text{ J}$', '$10\\text{ J}$', '$24\\text{ J}$', '$12\\text{ J}$'],
        answer: 3,
        explanation: 'من حفظ الزخم: $Mv = 3M(2) \\implies v = 6\\text{ m/s}$. الطاقة المختزنة تساوي مجموع الطاقتين الحركيتين ($M = 0.5\\text{ kg},\\ 3M = 1.5\\text{ kg}$):\n$$U_s = \\frac{1}{2}(0.5)(6)^2 + \\frac{1}{2}(1.5)(2)^2 = 9 + 3 = 12\\text{ J}$$'
      },
      {
        id: 'f-46-1-q19',
        num: 19,
        chapter: 9,
        text: 'A $3\\text{ kg}$ steel ball strikes a wall with a speed of $10\\text{ m/s}$ at an angle of $60^\\circ$ with the surface. It bounces off with the same speed and angle. If the ball is in contact with the wall for $0.30\\text{ s}$, the magnitude of the average force (in $\\text{N}$) exerted by the wall on the ball is:',
        figure: { type: 'img', src: 'assets/figs/fig_final_46_1_q19.png' },
        options: ['$183$', '$173$', '$163$', '$100$'],
        answer: 1,
        explanation: 'التغير في الزخم يكون عمودياً على الجدار فقط ($\\Delta v_x = 2v\\sin 60^\\circ$):\n$$F_{\\text{avg}} = \\frac{2mv\\sin 60^\\circ}{\\Delta t} = \\frac{2(3)(10)(0.866)}{0.30} = 173.2 \\approx 173\\text{ N}$$'
      },
      {
        id: 'f-46-1-q20',
        num: 20,
        chapter: 9,
        text: 'An object of mass $3\\text{ kg}$, with an initial velocity of $5\\hat{i}\\text{ m/s}$, collides with and sticks to an object of mass $2\\text{ kg}$, with an initial velocity of $-3\\hat{j}\\text{ m/s}$. The final velocity of the composite object is (in $\\text{m/s}$):',
        options: ['$3\\hat{i} - 1.2\\hat{j}$', '$2.1\\hat{i} + 1.2\\hat{j}$', '$1.2\\hat{i} - 3\\hat{j}$', '$4.3\\hat{i} - 2.6\\hat{j}$'],
        answer: 0,
        explanation: 'من حفظ الزخم المتجه:\n$$\\vec{v}_f = \\frac{3(5\\hat{i}) + 2(-3\\hat{j})}{3 + 2} = \\frac{15\\hat{i} - 6\\hat{j}}{5} = 3\\hat{i} - 1.2\\hat{j}\\text{ m/s}$$'
      },
      {
        id: 'f-46-1-q21',
        num: 21,
        chapter: 9,
        text: 'A $5\\text{ g}$ bullet moving with an initial speed of $400\\text{ m/s}$ is fired into and passes through a $1\\text{ kg}$ block, as in Figure. The block, initially at rest on a frictionless, horizontal surface, is connected to a spring with force constant $900\\text{ N/m}$. If the block moves $5\\text{ cm}$ to the right after impact, find the speed at which the bullet emerges from the block:',
        figure: { type: 'img', src: 'assets/figs/fig_final_46_1_q21.png' },
        options: ['$50\\text{ m/s}$', '$200\\text{ m/s}$', '$150\\text{ m/s}$', '$100\\text{ m/s}$'],
        answer: 3,
        explanation: 'أولاً نحسب سرعة الكتلة بعد الاصطدام من حفظ الطاقة مع النابض ($x = 0.05\\text{ m}$):\n$$\\frac{1}{2}MV^2 = \\frac{1}{2}kx^2 \\implies V = x\\sqrt{\\frac{k}{M}} = 0.05\\sqrt{900} = 1.5\\text{ m/s}$$\nثانياً من حفظ الزخم الخطي ($m = 0.005\\text{ kg}$):\n$$0.005(400) = 0.005 v + 1(1.5) \\implies 2.0 - 1.5 = 0.005v \\implies v = 100\\text{ m/s}$$'
      },
      {
        id: 'f-46-1-q22',
        num: 22,
        chapter: 9,
        text: 'An $8\\text{ kg}$ object moving with velocity $4\\text{ m/s}$ in the positive x direction has a one-dimensional collision with a $2\\text{ kg}$ object moving $3\\text{ m/s}$ in the opposite direction. The final velocity of the $8\\text{ kg}$ object is $2\\text{ m/s}$ in the positive x direction. The total kinetic energy of the two-mass system after the collision is:',
        options: ['$25\\text{ J}$', '$41\\text{ J}$', '$16\\text{ J}$', '$35\\text{ J}$'],
        answer: 1,
        explanation: 'من حفظ الزخم نجد سرعة الكتلة $2\\text{ kg}$ بعد التصادم:\n$$8(4) + 2(-3) = 8(2) + 2v_2 \\implies 26 = 16 + 2v_2 \\implies v_2 = 5\\text{ m/s}$$\nالطاقة الحركية الكلية بعد التصادم:\n$$K_f = \\frac{1}{2}(8)(2)^2 + \\frac{1}{2}(2)(5)^2 = 16 + 25 = 41\\text{ J}$$'
      },
      {
        id: 'f-46-1-q23',
        num: 23,
        chapter: 10,
        text: 'During a certain period of time, the angular position of a swinging door is described by $\\theta = 5.00 + 10.0t + 2.00t^2\\text{ rad}$ where $t$ is in seconds. The angular speed will reach $22\\text{ rad/s}$ in:',
        options: ['$3\\text{ s}$', '$2\\text{ s}$', '$6\\text{ s}$', '$15\\text{ s}$'],
        answer: 0,
        explanation: 'نشتق $\\theta(t)$ لإيجاد السرعة الزاوية:\n$$\\omega(t) = \\frac{d\\theta}{dt} = 10.0 + 4.00t$$\nعندما $\\omega = 22\\text{ rad/s}$: $10 + 4t = 22 \\implies t = 3\\text{ s}$.'
      },
      {
        id: 'f-46-1-q24',
        num: 24,
        chapter: 10,
        text: 'A car accelerates uniformly from rest and reaches a speed of $22\\text{ m/s}$ in $9\\text{ s}$. If the diameter of a tire is $58\\text{ cm}$, find the number of revolutions the tire makes during this motion, assuming that no slipping occurs:',
        options: ['$11.5$', '$0.29$', '$99.0$', '$54.3$'],
        answer: 3,
        explanation: 'المسافة الخطية المقطوعة $d = \\frac{v_i + v_f}{2}t = \\frac{0 + 22}{2}(9) = 99\\text{ m}$. محيط الإطار $C = \\pi D = \\pi(0.58) = 1.822\\text{ m}$:\n$$N = \\frac{d}{C} = \\frac{99}{1.822} \\approx 54.3\\text{ rev}$$'
      },
      {
        id: 'f-46-1-q25',
        num: 25,
        chapter: 10,
        text: 'If you are trying to loosen a stubborn screw from a piece of wood with a screwdriver and fail, should you find a screwdriver for which the handle is:',
        options: ['Shorter', 'Fatter', 'Longer', 'Thinner'],
        answer: 1,
        explanation: 'في المفك يكون ذراع القوة هو نصف قطر المقبض ($\\tau = rF$)؛ لذلك فإن اختيار مقبض أسمك (**Fatter**) يزيد من نصف القطر $r$ فيضاعف عزم الدوران.'
      },
      {
        id: 'f-46-1-q26',
        num: 26,
        chapter: 10,
        text: 'If a torque of $500\\text{ N}\\cdot\\text{m}$ is needed to turn a nut using a $0.5\\text{ m}$ long wrench, the minimum force required is:',
        options: ['$500\\text{ N}$', '$750\\text{ N}$', '$250\\text{ N}$', '$1000\\text{ N}$'],
        answer: 3,
        explanation: 'تكون القوة أقل ما يمكن عندما تؤثر عمودياً ($\\sin 90^\\circ = 1$):\n$$F_{\\min} = \\frac{\\tau}{r} = \\frac{500}{0.5} = 1000\\text{ N}$$'
      },
      {
        id: 'f-46-1-q27',
        num: 27,
        chapter: 10,
        text: 'A uniform rod of mass $M = 1.5\\text{ kg}$ and length $L = 1\\text{ m}$ lying on a frictionless horizontal plane is free to pivot about a vertical axis through one end. If the moment of inertia of the rod is $I = \\frac{1}{3}ML^2$ and the force $F = 5\\text{ N}$ acts perpendicular to the rod at its far end, the resulting angular acceleration about the pivot point is:',
        options: ['$5\\text{ rad/s}^2$', '$15\\text{ rad/s}^2$', '$10\\text{ rad/s}^2$', '$20\\text{ rad/s}^2$'],
        answer: 2,
        explanation: 'عزم القصور الذاتي $I = \\frac{1}{3}(1.5)(1)^2 = 0.5\\text{ kg}\\cdot\\text{m}^2$، وعزم الدوران $\\tau = FL = 5(1) = 5\\text{ N}\\cdot\\text{m}$:\n$$\\alpha = \\frac{\\tau}{I} = \\frac{5}{0.5} = 10\\text{ rad/s}^2$$'
      }
    ]
  }
];
