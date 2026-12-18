// PHYS 103 - Second Midterm Past Exams (النصفية الثانية)
// Every single answer mathematically verified against KSU PHYS 103 exam PDFs

export const MIDTERM2_EXAMS = [
  {
    id: 'mid2-47-2',
    category: 'mid2',
    title: 'الاختبار النصفي الثاني — 1447 هـ (الفصل الثاني)',
    shortTitle: 'نصفي ثاني 47-2',
    semester: '1447-2',
    durationMinutes: 90,
    totalMarks: 15,
    note: 'Take g = 9.8 m/s² wherever needed',
    sourceFile: '47-2-mid2-103.pdf',
    questions: [
      {
        id: 'm2-47-2-q1',
        num: 1,
        chapter: 6,
        text: 'The centripetal acceleration is always:',
        options: [
          'Perpendicular to radius ($r$)',
          'Perpendicular to velocity ($v$)',
          'Not depending on radius ($r$)',
          'Not depending on velocity ($v$)'
        ],
        answer: 1,
        explanation: 'التسارع المركزي يتجه دائماً نحو مركز الدائرة، بينما السرعة مماسية للمسار الدائري، لذا فالتسارع المركزي عمودي دائماً على متجه السرعة ($\\vec{v}$).'
      },
      {
        id: 'm2-47-2-q2',
        num: 2,
        chapter: 6,
        text: 'A race car travels $40\\text{ m/s}$ around a banked ($45^\\circ$ with the horizontal) circular (radius $= 0.20\\text{ km}$) track. What is the magnitude of the resultant force on the $80\\text{-kg}$ driver of this car?',
        options: ['$0.64\\text{ kN}$', '$0.22\\text{ kN}$', '$0.52\\text{ kN}$', '$0.73\\text{ kN}$'],
        answer: 0,
        explanation: 'القوة المحصلة المؤثرة على السائق في حركة دائرية منتظمة هي القوة المركزية (مع تحويل $r = 0.20\\text{ km} = 200\\text{ m}$):\n$$F_{\\text{net}} = F_c = \\frac{mv^2}{r} = \\frac{80 \\times 40^2}{200} = 640\\text{ N} = 0.64\\text{ kN}$$'
      },
      {
        id: 'm2-47-2-q3',
        num: 3,
        chapter: 6,
        text: 'A conical pendulum having an object $0.2\\text{ kg}$ at the end of its string revolves with a constant speed. If the length of the string is $0.29\\text{ m}$ making an angle $30^\\circ$ with the vertical, the centripetal force needed to produce the acceleration is:',
        figure: { type: 'img', src: 'assets/figs/fig_mid2_47_2_q3.png' },
        options: ['$0.57\\text{ N}$', '$2.26\\text{ N}$', '$3.4\\text{ N}$', '$1.13\\text{ N}$'],
        answer: 3,
        explanation: 'في البندول المخروطي: $T\\cos\\theta = mg$ و $F_c = T\\sin\\theta$. بقسمة المعادلتين:\n$$F_c = mg\\tan\\theta = (0.2)(9.8)\\tan 30^\\circ = 1.96 \\times 0.5774 \\approx 1.13\\text{ N}$$'
      },
      {
        id: 'm2-47-2-q4',
        num: 4,
        chapter: 6,
        text: 'A $4\\text{ kg}$ mass on the end of a string rotates in a circular motion on a horizontal frictionless table. The mass has a constant speed of $2\\text{ m/s}$ and the radius of the circle is $0.8\\text{ m}$. What is the magnitude of the resultant force acting on the mass?',
        options: ['$39\\text{ N}$', '$0\\text{ N}$', '$44\\text{ N}$', '$20\\text{ N}$'],
        answer: 3,
        explanation: 'القوة العمودية تلغي الوزن، فتكون المحصلة هي القوة المركزية فقط:\n$$F_{\\text{net}} = \\frac{mv^2}{r} = \\frac{4 \\times 2^2}{0.8} = 20\\text{ N}$$'
      },
      {
        id: 'm2-47-2-q5',
        num: 5,
        chapter: 7,
        text: 'Two balls, A and B, of mass $m$ and $2m$ respectively, are carried to height $h$ at constant velocity, but B rises twice as fast as A. The work the gravitational force does on B is:',
        options: [
          'twice the work done on A.',
          'one half the work done on A.',
          'one quarter the work done on A.',
          'one half the work done on B.'
        ],
        answer: 0,
        explanation: 'شغل الجاذبية $W_g = -mgh$ لا يعتمد على السرعة بل على الكتلة والارتفاع. وبما أن $m_B = 2m_A$ ولهما نفس الارتفاع $h$، فإن شغل الجاذبية على B يساوي ضعف شغلها على A.'
      },
      {
        id: 'm2-47-2-q6',
        num: 6,
        chapter: 7,
        text: 'The force acting on a particle varies as in the figure. Find the work done by this force on the particle as it moves from $x = 0$ to $x = 10\\text{ m}$.',
        figure: { type: 'img', src: 'assets/figs/fig_mid2_47_2_q6.png' },
        options: ['$12\\text{ J}$', '$21\\text{ J}$', '$35\\text{ J}$', '$24\\text{ J}$'],
        answer: 1,
        explanation: 'الشغل يساوي المساحة المحصورة تحت منحنى $(F_x - x)$:\n- المثلث الموجب من $x=0$ إلى $x=8$ بارتفاع $6$: $A_1 = \\frac{1}{2}(8)(6) = +24\\text{ J}$\n- المثلث السالب من $x=8$ إلى $x=10$ بارتفاع $-3$: $A_2 = \\frac{1}{2}(2)(-3) = -3\\text{ J}$\nإذن الشغل الكلي: $W = 24 - 3 = 21\\text{ J}$.'
      },
      {
        id: 'm2-47-2-q7',
        num: 7,
        chapter: 7,
        text: 'During a storm, a box is sliding across a frictionless surface through a displacement $\\vec{d} = -3.0\\hat{i}\\text{ m}$ while a steady wind pushes against the box with a force $\\vec{F} = (2.0\\hat{i} - 6.0\\hat{j})\\text{ N}$. The situation and coordinate axes are shown in the Fig. How much work does this force do on the box during the displacement?',
        figure: { type: 'img', src: 'assets/figs/fig_mid2_47_2_q7.png' },
        options: ['$-25\\text{ J}$', '$15\\text{ J}$', '$10\\text{ J}$', '$-6\\text{ J}$'],
        answer: 3,
        explanation: 'الشغل هو الضرب النقطي للقوة في الإزاحة:\n$$W = \\vec{F} \\cdot \\vec{d} = (2.0)(-3.0) + (-6.0)(0) = -6.0\\text{ J}$$'
      },
      {
        id: 'm2-47-2-q8',
        num: 8,
        chapter: 8,
        text: 'The power delivered by a motor to lift a $100\\text{ kg}$ block at a constant speed of $3.00\\text{ m/s}$ is:',
        options: ['$1980\\text{ W}$', '$2940\\text{ W}$', '$2200\\text{ W}$', '$3200\\text{ W}$'],
        answer: 1,
        explanation: 'بما أن السرعة ثابتة فإن قوة الرفع $F = mg$. إذن القدرة:\n$$P = Fv = mgv = (100)(9.8)(3.00) = 2940\\text{ W}$$'
      },
      {
        id: 'm2-47-2-q9',
        num: 9,
        chapter: 8,
        text: 'A skier weighing $W$ goes over a frictionless circular hill as shown ($R = 10\\text{ m}$). If the skier’s speed at point A ($45^\\circ$ from the top) is $9.2\\text{ m/s}$, what is his speed at the top of the hill (point B)?',
        figure: { type: 'img', src: 'assets/figs/fig_mid2_47_2_q9.png' },
        options: ['$3.1\\text{ m/s}$', '$5.2\\text{ m/s}$', '$6.2\\text{ m/s}$', '$4.1\\text{ m/s}$'],
        answer: 1,
        explanation: 'فرق الارتفاع بين A و B هو $h = R(1 - \\cos 45^\\circ) = 10(1 - 0.7071) = 2.929\\text{ m}$. من حفظ الطاقة:\n$$v_B = \\sqrt{v_A^2 - 2gh} = \\sqrt{9.2^2 - 2(9.8)(2.929)} = \\sqrt{84.64 - 57.41} \\approx 5.2\\text{ m/s}$$'
      },
      {
        id: 'm2-47-2-q10',
        num: 10,
        chapter: 8,
        text: 'A mass of $0.6\\text{ kg}$ attached to the end of a $2\\text{ m}$ string and began to swing (pendulum). If the mass velocity at the lowest point is $4\\text{ m/s}$, what is the maximum angle of the thread with the vertical?',
        options: ['$30.2^\\circ$', '$40.2^\\circ$', '$45.7^\\circ$', '$53.7^\\circ$'],
        answer: 3,
        explanation: 'من حفظ الطاقة الميكانيكية $\\frac{1}{2}mv^2 = mgh$:\n$$h = \\frac{v^2}{2g} = \\frac{16}{19.6} = 0.8163\\text{ m}$$\nوبما أن $h = L(1 - \\cos\\theta)$:\n$$\\cos\\theta = 1 - \\frac{h}{L} = 1 - \\frac{0.8163}{2} = 0.5918 \\implies \\theta = \\cos^{-1}(0.5918) \\approx 53.7^\\circ$$'
      },
      {
        id: 'm2-47-2-q11',
        num: 11,
        chapter: 8,
        text: 'In an isolated system (with conservative forces), which of the following is the correct statement of the quantity that is conserved?',
        options: [
          'kinetic energy',
          'potential energy',
          'kinetic energy minus potential energy',
          'kinetic energy plus potential energy'
        ],
        answer: 3,
        explanation: 'في النظام المعزول تُحفظ الطاقة الميكانيكية الكلية، وهي مجموع الطاقة الحركية وطاقة الوضع ($E = K + U = \\text{const}$).'
      },
      {
        id: 'm2-47-2-q12',
        num: 12,
        chapter: 8,
        text: 'A $10\\text{ kg}$ block is released from rest at $100\\text{ m}$ above the ground. When it has fallen $50\\text{ m}$, its kinetic energy is:',
        options: ['$9800\\text{ J}$', '$4200\\text{ J}$', '$3600\\text{ J}$', '$4900\\text{ J}$'],
        answer: 3,
        explanation: 'الطاقة الحركية المكتسبة تساوي النقص في طاقة الوضع:\n$$K = mg\\Delta h = (10)(9.8)(50) = 4900\\text{ J}$$'
      },
      {
        id: 'm2-47-2-q13',
        num: 13,
        chapter: 8,
        text: 'The friction force is:',
        options: ['Nonconservative force', 'conservative force', 'cannot be defined', 'Electromagnetic force'],
        answer: 0,
        explanation: 'قوة الاحتكاك قوة **غير محافظة (Nonconservative force)** لأن الشغل الذي تبذله يعتمد على المسار ويحول الطاقة الميكانيكية إلى طاقة حرارية.'
      },
      {
        id: 'm2-47-2-q14',
        num: 14,
        chapter: 8,
        text: 'A $3.00\\text{-kg}$ crate slides down a ramp. The ramp is $1.00\\text{ m}$ in length and inclined at an angle of $30.0^\\circ$, as shown in Figure. The crate starts from rest at the top, experiences a constant friction force, and comes to rest again at the bottom of the ramp. Use energy methods to determine the force of friction on the crate.',
        figure: { type: 'img', src: 'assets/figs/fig_mid2_47_2_q14.png' },
        options: ['$8.0\\text{ N}$', '$21.7\\text{ N}$', '$14.7\\text{ N}$', '$31.4\\text{ N}$'],
        answer: 2,
        explanation: 'بما أن الصندوق بدأ من السكون وتوقف عند الأسفل ($\\Delta K = 0$)، فإن شغل الاحتكاك يساوي تماماً الفقد في طاقة الوضع:\n$$f_k d = mg d \\sin 30^\\circ \\implies f_k = mg\\sin 30^\\circ = (3.00)(9.8)(0.5) = 14.7\\text{ N}$$'
      },
      {
        id: 'm2-47-2-q15',
        num: 15,
        chapter: 8,
        text: 'A $12\\text{ kg}$ block on a horizontal frictionless surface is attached to a spring (force constant $= 800\\text{ N/m}$). The block is initially at rest at its equilibrium position when a force (of magnitude $P = 80\\text{ N}$) acting parallel to the surface is applied to the block. The speed of the block when it is $13\\text{ cm}$ from its equilibrium position is:',
        figure: { type: 'img', src: 'assets/figs/fig_mid2_47_2_q15.png' },
        options: ['$2.85\\text{ m/s}$', '$1.35\\text{ m/s}$', '$4.24\\text{ m/s}$', '$0.78\\text{ m/s}$'],
        answer: 3,
        explanation: 'شغل القوة الخارجية $P$ يتحول إلى طاقة وضع مرونية في النابض وطاقة حركية (مع $x = 0.13\\text{ m}$):\n$$Px = \\frac{1}{2}kx^2 + \\frac{1}{2}mv^2$$\n$$(80)(0.13) = \\frac{1}{2}(800)(0.13)^2 + \\frac{1}{2}(12)v^2 \\implies 10.4 - 6.76 = 6v^2$$\n$$v = \\sqrt{\\frac{3.64}{6}} \\approx 0.78\\text{ m/s}$$'
      }
    ]
  },

  {
    id: 'mid2-47-1',
    category: 'mid2',
    title: 'الاختبار النصفي الثاني — 1447 هـ (الفصل الأول)',
    shortTitle: 'نصفي ثاني 47-1',
    semester: '1447-1',
    durationMinutes: 90,
    totalMarks: 15,
    note: 'Take g = 9.8 m/s² wherever needed (Official Ver 2)',
    sourceFile: '47-1.pdf',
    questions: [
      {
        id: 'm2-47-1-q1',
        num: 1,
        chapter: 5,
        text: 'You push an object, initially at rest, across a frictionless floor with a constant force for a time interval $\\Delta t$, resulting in a final speed of $v$ for the object. You repeat the experiment, but with a force that is twice as large. What time interval is now required to reach the same final speed $v$?',
        options: ['$\\Delta t$', '$\\Delta t / 2$', '$4\\Delta t$', '$2\\Delta t$'],
        answer: 1,
        explanation: 'من قانون نيوتن الثاني $a = F/m$ و $v = a\\Delta t = \\frac{F}{m}\\Delta t$. عند مضاعفة القوة ($2F$) يتضاعف التسارع، لذا نحتاج نصف الزمن ($\\Delta t / 2$) للوصول لنفس السرعة $v$.'
      },
      {
        id: 'm2-47-1-q2',
        num: 2,
        chapter: 5,
        text: 'If $\\alpha = 40^\\circ$ and the tension in string 2 is $30\\text{ N}$, determine $M$:',
        figure: { type: 'img', src: 'assets/figs/fig_mid2_47_1_q2.png', alt: 'Two symmetric suspended masses with angle alpha and horizontal string 2' },
        options: ['$2.6\\text{ kg}$', '$3.4\\text{ kg}$', '$4.9\\text{ kg}$', '$7.5\\text{ kg}$'],
        answer: 0,
        explanation: 'عند العقدة اليسرى (اتزان): $T_1\\cos 40^\\circ = T_2 = 30\\text{ N}$ و $T_1\\sin 40^\\circ = Mg$. بقسمتهما:\n$$M = \\frac{T_2 \\tan 40^\\circ}{g} = \\frac{30 \\times 0.8391}{9.8} \\approx 2.6\\text{ kg}$$'
      },
      {
        id: 'm2-47-1-q3',
        num: 3,
        chapter: 5,
        text: 'Two boxes A ($10\\text{ kg}$) and B ($15\\text{ kg}$) are connected by a light cord and sitting on a frictionless table. A horizontal force of $50\\text{ N}$ is applied to box A. The acceleration is:',
        figure: { type: 'img', src: 'assets/figs/fig_mid2_47_1_q3.png', alt: 'Two boxes A and B pulled by horizontal force F' },
        options: ['$1.2\\text{ m/s}^2$', '$2.0\\text{ m/s}^2$', '$5.4\\text{ m/s}^2$', '$3.3\\text{ m/s}^2$'],
        answer: 1,
        explanation: 'نطبق قانون نيوتن الثاني على النظام ككل:\n$$a = \\frac{F}{m_A + m_B} = \\frac{50}{10 + 15} = 2.0\\text{ m/s}^2$$'
      },
      {
        id: 'm2-47-1-q4',
        num: 4,
        chapter: 5,
        text: 'In the figure shown, the coefficient of kinetic friction between the block ($2M$) and the incline ($30^\\circ$) is $0.29$. What is the magnitude of the acceleration of the suspended block ($M$) as it falls? Disregard any pulley mass or friction in the pulley.',
        figure: { type: 'img', src: 'assets/figs/fig_mid2_47_1_q4.png', alt: 'Block 2M on 30 degree incline connected to hanging mass M' },
        options: ['$2.4\\text{ m/s}^2$', '$9.8\\text{ m/s}^2$', '$4.9\\text{ m/s}^2$', '$0\\text{ m/s}^2$'],
        answer: 2,
        explanation: 'نلاحظ اتجاه الميل: الكتلة $2M$ تنزلق لأسفل الميل مع سقوط الكتلة $M$ نحو الأسفل:\n$$F_{\\text{net}} = Mg + 2Mg\\sin 30^\\circ - \\mu_k(2Mg\\cos 30^\\circ)$$\n$$a = \\frac{g(1 + 1 - 2(0.29)(0.866))}{3} = \\frac{9.8(2 - 0.502)}{3} = \\frac{9.8(1.498)}{3} \\approx 4.9\\text{ m/s}^2$$'
      },
      {
        id: 'm2-47-1-q5',
        num: 5,
        chapter: 6,
        text: 'A car follows a curved path and the centripetal force is $5000\\text{ N}$. If the car is moving at a constant speed of $20\\text{ m/s}$, and the radius is $100\\text{ m}$, what is the mass of the car?',
        options: ['$1250\\text{ kg}$', '$1500\\text{ kg}$', '$500\\text{ kg}$', '$1000\\text{ kg}$'],
        answer: 0,
        explanation: 'من قانون القوة المركزية $F_c = \\frac{mv^2}{r}$:\n$$m = \\frac{F_c r}{v^2} = \\frac{5000 \\times 100}{20^2} = 1250\\text{ kg}$$'
      },
      {
        id: 'm2-47-1-q6',
        num: 6,
        chapter: 6,
        text: 'The same centripetal force is being applied to two equal masses, $M_1$ and $M_2$, which are traveling along two curved paths: the first with radius $R_1$ and velocity $V_1$, the second with radius $R_2$ and velocity $V_2$. If $R_1 = 4 R_2$, then the relation between velocities is:',
        options: ['$V_1 = \\frac{1}{2} V_2$', '$V_1 = \\frac{1}{4} V_2$', '$V_1 = 4 V_2$', '$V_1 = 2 V_2$'],
        answer: 3,
        explanation: 'بتساوي القوة المركزية والكتلتين:\n$$\\frac{V_1^2}{R_1} = \\frac{V_2^2}{R_2} \\implies \\frac{V_1^2}{4R_2} = \\frac{V_2^2}{R_2} \\implies V_1^2 = 4V_2^2 \\implies V_1 = 2V_2$$'
      },
      {
        id: 'm2-47-1-q7',
        num: 7,
        chapter: 7,
        text: 'Two forces $\\vec{F}_1$ and $\\vec{F}_2$, each of equal magnitude, are acting on the box shown in the figure (drawing is up to scale), causing the box to move across a frictionless floor. Which one of the following statements is correct?',
        figure: { type: 'img', src: 'assets/figs/fig_mid2_47_1_q7.png', alt: 'Box pulled by horizontal F1 and angled F2' },
        options: [
          '$\\vec{F}_1$ does more work than $\\vec{F}_2$ does.',
          'Both forces do the same amount of work.',
          '$\\vec{F}_2$ does more work than $\\vec{F}_1$ does.',
          'Neither force does any work.'
        ],
        answer: 0,
        explanation: 'الشغل هو $W = Fd\\cos\\theta$. بما أن $\\vec{F}_1$ باتجاه الإزاحة ($\\cos 0^\\circ = 1$) بينما $\\vec{F}_2$ تصنع زاوية $\\theta > 0$ ($\\cos\\theta < 1$)، فإن $W_1 > W_2$.'
      },
      {
        id: 'm2-47-1-q8',
        num: 8,
        chapter: 7,
        text: 'A $58\\text{ kg}$ skier is coasting down a $25^\\circ$ slope, as shown in the figure. Near the top of the slope, his speed is $3.6\\text{ m/s}$. He accelerates down the slope because of the gravitational force, even though a kinetic frictional force of magnitude $71\\text{ N}$ opposes his motion. Determine the speed at a point that is displaced $57\\text{ m}$ downhill.',
        figure: { type: 'img', src: 'assets/figs/fig_mid2_47_1_q8.png', alt: 'Skier moving down 25 degree slope' },
        options: ['$54\\text{ m/s}$', '$34\\text{ m/s}$', '$105\\text{ m/s}$', '$19\\text{ m/s}$'],
        answer: 3,
        explanation: 'نطبق مبرهنة الشغل والطاقة $W_{\\text{net}} = \\Delta K$:\n$$(mg\\sin 25^\\circ - f_k)s = \\frac{1}{2}m(v_f^2 - v_0^2)$$\n$$((58)(9.8)(0.4226) - 71)(57) = 29(v_f^2 - 3.6^2)$$\n$$(240.2 - 71)(57) = 9644 = 29(v_f^2 - 12.96) \\implies v_f = \\sqrt{332.5 + 12.96} \\approx 19\\text{ m/s}$$'
      },
      {
        id: 'm2-47-1-q9',
        num: 9,
        chapter: 7,
        text: 'A block of mass $M = 20\\text{ kg}$ is moving to the right with a $400\\text{ J}$ initial kinetic energy. It is pulled along a horizontal rough surface ($\\mu_k = 0.2$) with a constant force $F = 100\\text{ N}$ at angle $\\theta = 25^\\circ$. Find the final speed of the block after a displacement of $10\\text{ m}$.',
        figure: { type: 'img', src: 'assets/figs/fig_mid2_47_1_q9.png', alt: 'Block pulled by force F at angle theta on rough surface' },
        options: ['$13\\text{ m/s}$', '$10\\text{ m/s}$', '$8\\text{ m/s}$', '$6\\text{ m/s}$'],
        answer: 1,
        explanation: 'القوة العمودية $N = Mg - F\\sin 25^\\circ = 196 - 42.26 = 153.74\\text{ N}$، والاحتكاك $f_k = 0.2 \\times 153.74 = 30.75\\text{ N}$.\nالشغل المحصل: $W_{\\text{net}} = (100\\cos 25^\\circ - 30.75)(10) = (90.63 - 30.75)(10) = 598.8\\text{ J}$.\nإذن $K_f = K_i + W_{\\text{net}} = 400 + 598.8 = 998.8\\text{ J}$، ومنه:\n$$v_f = \\sqrt{\\frac{2K_f}{M}} = \\sqrt{\\frac{1997.6}{20}} \\approx 10\\text{ m/s}$$'
      },
      {
        id: 'm2-47-1-q10',
        num: 10,
        chapter: 8,
        text: 'An elevator car inside a building has a mass of $1500\\text{ kg}$ and is carrying passengers having a total mass of $500\\text{ kg}$. A constant friction force of $3000\\text{ N}$ opposes its motion. What power must the elevator motor deliver to lift the elevator car when its speed is $2\\text{ m/s}$ and with constant upward acceleration of $1\\text{ m/s}^2$?',
        options: ['$41.2\\text{ kW}$', '$45.2\\text{ kW}$', '$49.2\\text{ kW}$', '$37.2\\text{ kW}$'],
        answer: 2,
        explanation: 'الكتلة الكلية $M = 1500 + 500 = 2000\\text{ kg}$. من قانون نيوتن الثاني للأعلى:\n$$T = M(g + a) + f = 2000(9.8 + 1) + 3000 = 24600\\text{ N}$$\nإذن القدرة اللحظية:\n$$P = Tv = 24600 \\times 2 = 49200\\text{ W} = 49.2\\text{ kW}$$'
      },
      {
        id: 'm2-47-1-q11',
        num: 11,
        chapter: 8,
        text: 'A ball of mass $m$ is dropped from a height $h$ above the ground. When the ball strikes the ground, its velocity is $v$. If the height is doubled, the ball will strike the ground with a velocity of (Neglecting air resistance):',
        options: ['$4v$', '$v/2$', '$2v$', 'none of them'],
        answer: 3,
        explanation: 'بما أن $v = \\sqrt{2gh}$، فعند مضاعفة الارتفاع إلى $2h$ تصبح السرعة $v\' = \\sqrt{2g(2h)} = \\sqrt{2}\\,v$، وهي غير موجودة بين الخيارات الأولى إذن الجواب (none of them).'
      },
      {
        id: 'm2-47-1-q12',
        num: 12,
        chapter: 8,
        text: 'A block of mass $0.25\\text{ kg}$ is placed on top of a light vertical spring of force constant $5000\\text{ N/m}$ and pushed downward so that the spring is compressed by $0.1\\text{ m}$. After the block is released from rest, it travels upward and then leaves the spring. To what maximum height above the point of release does it rise?',
        figure: { type: 'img', src: 'assets/figs/fig_mid2_47_1_q12.png', alt: 'Block launched upward by vertical spring' },
        options: ['$15.1\\text{ m}$', '$10.2\\text{ m}$', '$8.6\\text{ m}$', '$12.7\\text{ m}$'],
        answer: 1,
        explanation: 'تتحول طاقة الوضع المرونية بالكامل إلى طاقة وضع جاذبية عند أقصى ارتفاع:\n$$\\frac{1}{2}kx^2 = mgh \\implies h = \\frac{kx^2}{2mg} = \\frac{5000(0.1)^2}{2(0.25)(9.8)} = \\frac{50}{4.9} \\approx 10.2\\text{ m}$$'
      },
      {
        id: 'm2-47-1-q13',
        num: 13,
        chapter: 8,
        text: 'What does the slope of a graph of $U(x)$ versus $x$ represent?',
        options: [
          'the negative of the magnitude of the force on the object.',
          'the x component of the force on the object.',
          'the negative of the x component of the force on the object.',
          'the magnitude of the force on the object.'
        ],
        answer: 2,
        explanation: 'بما أن القوة المحافظة تُعطى بالعلاقة $F_x = -\\frac{dU}{dx}$، فإن ميل المنحنى $\\frac{dU}{dx} = -F_x$ يمثل سالب المركّبة السينية للقوة.'
      },
      {
        id: 'm2-47-1-q14',
        num: 14,
        chapter: 8,
        text: 'A $12\\text{ kg}$ projectile is launched with an initial vertical speed of $20\\text{ m/s}$. It rises to a maximum height of $18\\text{ m}$ above the launch point. What is the change in mechanical energy caused by the dissipative (air) resistive force on the projectile during this ascent?',
        options: ['$-0.28\\text{ kJ}$', '$-0.64\\text{ kJ}$', '$-0.40\\text{ kJ}$', '$-0.52\\text{ kJ}$'],
        answer: 0,
        explanation: 'الطاقة الابتدائية $E_i = \\frac{1}{2}(12)(20)^2 = 2400\\text{ J}$. والطاقة عند أقصى ارتفاع $E_f = mgh = (12)(9.8)(18) = 2116.8\\text{ J}$.\nالتغير في الطاقة الميكانيكية:\n$$\\Delta E = E_f - E_i = 2116.8 - 2400 = -283.2\\text{ J} \\approx -0.28\\text{ kJ}$$'
      },
      {
        id: 'm2-47-1-q15',
        num: 15,
        chapter: 8,
        text: 'A $2\\text{ kg}$ block situated on a rough incline ($37.0^\\circ$) is connected to a spring of negligible mass having a spring constant of $100\\text{ N/m}$ (see Figure). The pulley is frictionless and massless. The block is released from rest when the spring is unstretched. The block moves $20\\text{ cm}$ down the incline before coming to rest. Then the coefficient of kinetic friction between block and incline is:',
        figure: { type: 'img', src: 'assets/figs/fig_mid2_47_1_q15.png', alt: 'Block on 37 degree rough incline connected to spring over pulley' },
        options: ['$0.25$', '$0.31$', '$0.04$', '$0.11$'],
        answer: 3,
        explanation: 'بدأ الجسم من السكون وتوقف بعد $x = 0.20\\text{ m}$ ($\\Delta K = 0$). النقص في طاقة وضع الجاذبية يساوي طاقة النابض + شغل الاحتكاك:\n$$mgx\\sin 37^\\circ = \\frac{1}{2}kx^2 + \\mu_k (mg\\cos 37^\\circ) x$$\n$$(2)(9.8)(0.2)(0.6018) = 0.5(100)(0.04) + \\mu_k(2)(9.8)(0.7986)(0.2)$$\n$$2.359 = 2.00 + 3.131\\mu_k \\implies \\mu_k = \\frac{0.359}{3.131} \\approx 0.11$$'
      }
    ]
  },

  {
    id: 'mid2-46-2',
    category: 'mid2',
    title: 'الاختبار النصفي الثاني — 1446 هـ (الفصل الثاني)',
    shortTitle: 'نصفي ثاني 46-2',
    semester: '1446-2',
    durationMinutes: 90,
    totalMarks: 15,
    note: 'Take g = 9.8 m/s² wherever needed',
    sourceFile: '46-2.pdf',
    questions: [
      {
        id: 'm2-46-2-q1',
        num: 1,
        chapter: 5,
        text: 'A student is pushing a book with a horizontal force $F$ against a vertical wall. If the book mass is $m$, the magnitude of the normal force from the wall on the book is:',
        options: ['$F$', '$mg$', '$F + mg$', '$F - mg$'],
        answer: 0,
        explanation: 'القوة العمودية من الجدار أفقية وتعاكس قوة الدفع الأفقية $F$؛ وبما أن الكتاب لا يتحرك أفقياً ($\\sum F_x = 0$) فإن $N = F$.'
      },
      {
        id: 'm2-46-2-q2',
        num: 2,
        chapter: 5,
        text: 'A $25\\text{ kg}$ box is pushed across a frictionless horizontal floor with a force of $20\\text{ N}$, directed $20^\\circ$ below the horizontal. The acceleration of the box is:',
        figure: { type: 'img', src: 'assets/figs/fig_mid2_46_2_q2.png' },
        options: ['$0.95\\text{ m/s}^2$', '$0.2\\text{ m/s}^2$', '$0.75\\text{ m/s}^2$', '$1.7\\text{ m/s}^2$'],
        answer: 2,
        explanation: 'السطح أملس، فالقوة الأفقية الوحيدة هي $F\\cos 20^\\circ$:\n$$a = \\frac{F\\cos 20^\\circ}{m} = \\frac{20 \\times 0.9397}{25} \\approx 0.75\\text{ m/s}^2$$'
      },
      {
        id: 'm2-46-2-q3',
        num: 3,
        chapter: 5,
        text: 'A truck is pulling a $3000\\text{ kg}$ cargo by a cable as shown in the figure. If the cable is rated for a maximum tension of $1500\\text{ N}$, what is the maximum acceleration before the cable breaks (ignore the friction forces)?',
        figure: { type: 'img', src: 'assets/figs/fig_mid2_46_2_q3.png' },
        options: ['$0.5\\text{ m/s}^2$', '$2\\text{ m/s}^2$', '$1500\\text{ m/s}^2$', '$4.5 \\times 10^6\\text{ m/s}^2$'],
        answer: 0,
        explanation: 'من قانون نيوتن الثاني للحمولة:\n$$a_{\\max} = \\frac{T_{\\max}}{m} = \\frac{1500}{3000} = 0.5\\text{ m/s}^2$$'
      },
      {
        id: 'm2-46-2-q4',
        num: 4,
        chapter: 5,
        text: 'A system of two masses is shown in the figure. What is the acceleration of the system ($m_1 = 3\\text{ kg}$, $m_2 = 6\\text{ kg}$, $\\theta = 30^\\circ$, ignore friction forces)?',
        figure: { type: 'img', src: 'assets/figs/fig_mid2_46_2_q4.png' },
        options: ['$9.8\\text{ m/s}^2$', '$2.4\\text{ m/s}^2$', '$5.7\\text{ m/s}^2$', '$0\\text{ m/s}^2$'],
        answer: 3,
        explanation: 'نقارن بين القوتين المتعاكستين على الخيط:\n$$m_1 g = 3g, \\quad m_2 g \\sin 30^\\circ = 6g(0.5) = 3g$$\nبما أن القوتين متساويتان فإن المحصلة صفر ويكون التسارع $a = 0\\text{ m/s}^2$.'
      },
      {
        id: 'm2-46-2-q5',
        num: 5,
        chapter: 5,
        text: 'A car is sliding down through an inclined road $30^\\circ$ above the horizontal with constant speed. The coefficient of kinetic friction of the road is:',
        options: ['$5$', '$0.35$', '$0.86$', '$0.58$'],
        answer: 3,
        explanation: 'عند الانزلاق بسرعة ثابتة ($a = 0$) يتساوى الاحتكاك مع مركّبة الوزن:\n$$\\mu_k mg\\cos 30^\\circ = mg\\sin 30^\\circ \\implies \\mu_k = \\tan 30^\\circ \\approx 0.58$$'
      },
      {
        id: 'm2-46-2-q6',
        num: 6,
        chapter: 5,
        text: 'A car has a weight of $10\\text{ kN}$ traveling up through an inclined road $30^\\circ$ above the horizontal. The coefficient of friction force of the road is $\\mu_k = 0.2$. How much force does the car need to maintain its constant speed?',
        options: ['$13.7\\text{ kN}$', '$6.7\\text{ kN}$', '$7\\text{ kN}$', '$5\\text{ kN}$'],
        answer: 1,
        explanation: 'للصعود بسرعة ثابتة يجب التغلب على مركّبة الوزن وقوة الاحتكاك:\n$$F = W\\sin 30^\\circ + \\mu_k W\\cos 30^\\circ = 10(0.5 + 0.2 \\times 0.866) = 6.73 \\approx 6.7\\text{ kN}$$'
      },
      {
        id: 'm2-46-2-q7',
        num: 7,
        chapter: 6,
        text: 'The centripetal force is an application of:',
        options: ['Average acceleration', 'Newton’s 2nd law', 'Projectile motion', 'Normal force'],
        answer: 1,
        explanation: 'القوة المركزية $F_c = ma_c = m\\frac{v^2}{r}$ ليست نوعاً جديداً من القوى بل هي تطبيق مباشر لقانون نيوتن الثاني في الحركة الدائرية.'
      },
      {
        id: 'm2-46-2-q8',
        num: 8,
        chapter: 6,
        text: 'The maximum force that a $0.5\\text{ meter}$ wire can sustain before breaking is $135\\text{ N}$. If a boy attached a stone to the end of this string and whirls it horizontally in a circle with speed of $15\\text{ m/s}$, what is the maximum mass of this stone?',
        figure: { type: 'img', src: 'assets/figs/fig_mid2_46_2_q8.png' },
        options: ['$0.1\\text{ kg}$', '$4\\text{ kg}$', '$1.5\\text{ kg}$', '$0.3\\text{ kg}$'],
        answer: 3,
        explanation: 'من علاقة القوة المركزية $T_{\\max} = \\frac{m_{\\max} v^2}{r}$:\n$$m_{\\max} = \\frac{T_{\\max} r}{v^2} = \\frac{135 \\times 0.5}{15^2} = \\frac{67.5}{225} = 0.3\\text{ kg}$$'
      },
      {
        id: 'm2-46-2-q9',
        num: 9,
        chapter: 6,
        text: 'A coin is placed on a rotating table with static friction coefficient of $0.15$. When the coin reaches the speed of $0.86\\text{ m/s}$ it slides out. At what distance ($r$) was the coin from the axis of the rotating table before it slides?',
        figure: { type: 'img', src: 'assets/figs/fig_mid2_46_2_q9.png' },
        options: ['$1\\text{ m}$', '$1.5\\text{ m}$', '$0.5\\text{ m}$', '$0.75\\text{ m}$'],
        answer: 2,
        explanation: 'قبل الانزلاق مباشرة توفر قوة الاحتكاك السكوني القصوى القوة المركزية:\n$$\\mu_s mg = \\frac{mv^2}{r} \\implies r = \\frac{v^2}{\\mu_s g} = \\frac{0.86^2}{0.15 \\times 9.8} \\approx 0.5\\text{ m}$$'
      },
      {
        id: 'm2-46-2-q10',
        num: 10,
        chapter: 7,
        text: 'A $5\\text{ kg}$ object is pulled along a horizontal surface at a constant speed by a $15\\text{ N}$ force acting $20^\\circ$ above the horizontal. How much work is done by this force as the object moves $6\\text{ m}$?',
        options: ['$85\\text{ J}$', '$105\\text{ J}$', '$71\\text{ J}$', '$42\\text{ J}$'],
        answer: 0,
        explanation: 'شغل القوة $F$ هو:\n$$W = Fd\\cos\\theta = (15)(6)\\cos 20^\\circ = 90 \\times 0.9397 \\approx 85\\text{ J}$$'
      },
      {
        id: 'm2-46-2-q11',
        num: 11,
        chapter: 7,
        text: 'Ball A has **half** the mass and **$8$ times** the kinetic energy of ball B. The speed ratio of ball B to ball A ($v_B / v_A$) is:',
        options: ['$1$', '$0.5$', '$0.75$', '$0.25$'],
        answer: 3,
        explanation: 'لدينا $m_A = \\frac{1}{2}m_B$ و $K_A = 8K_B$:\n$$\\frac{1}{2}\\left(\\frac{1}{2}m_B\\right)v_A^2 = 8\\left(\\frac{1}{2}m_B v_B^2\\right) \\implies \\frac{1}{2}v_A^2 = 8v_B^2 \\implies \\frac{v_B^2}{v_A^2} = \\frac{1}{16} \\implies \\frac{v_B}{v_A} = 0.25$$'
      },
      {
        id: 'm2-46-2-q12',
        num: 12,
        chapter: 7,
        text: 'A dart is loaded into a spring-loaded toy dart gun by pushing the spring in by a distance $d$. For the next loading, the spring is compressed a distance $d/2$. The dart would gain kinetic energy compared to the first one ($K_2 / K_1$):',
        options: ['half as much', 'one-fourth as much', 'two times as much', 'the same'],
        answer: 1,
        explanation: 'الطاقة المختزنة في النابض تتناسب مع مربع الانضغاط ($K = \\frac{1}{2}kx^2$). بتقليص الانضغاط إلى النصف ($d/2$) تصبح الطاقة الحركية الربع ($\\frac{1}{4}$).'
      },
      {
        id: 'm2-46-2-q13',
        num: 13,
        chapter: 7,
        text: 'A box with $m = 2\\text{ kg}$ moves to the left on a horizontal frictionless surface with velocity $v = 6\\text{ m/s}$ and collides with a spring that has spring constant of $k = 2000\\text{ N/m}$. Using work-kinetic energy theorem, if the spring is compressed for a distance $15\\text{ cm}$, then the velocity of the box becomes:',
        figure: { type: 'img', src: 'assets/figs/fig_mid2_46_2_q13.png' },
        options: ['$2.5\\text{ m/s}$', '$5.1\\text{ m/s}$', '$3.7\\text{ m/s}$', '$6.3\\text{ m/s}$'],
        answer: 2,
        explanation: 'بتطبيق حفظ الطاقة / مبرهنة الشغل والطاقة ($x = 0.15\\text{ m}$):\n$$\\frac{1}{2}mv_f^2 = \\frac{1}{2}mv_i^2 - \\frac{1}{2}kx^2 = \\frac{1}{2}(2)(36) - \\frac{1}{2}(2000)(0.15)^2 = 36 - 22.5 = 13.5\\text{ J}$$\n$$v_f = \\sqrt{13.5} \\approx 3.7\\text{ m/s}$$'
      },
      {
        id: 'm2-46-2-q14',
        num: 14,
        chapter: 7,
        text: 'A $5\\text{ kg}$ block is pulled over a rough horizontal surface by a constant force of $20\\text{ N}$ at an angle of $20^\\circ$ above the horizontal. If the speed of the block increases from $4\\text{ m/s}$ to $8\\text{ m/s}$ in a displacement of $12\\text{ m}$, the magnitude of the work done in joules by the friction force during this displacement is:',
        options: ['$82.1\\text{ J}$', '$105.5\\text{ J}$', '$120.8\\text{ J}$', '$225.5\\text{ J}$'],
        answer: 1,
        explanation: 'من مبرهنة الشغل والطاقة $W_F + W_f = \\Delta K$:\n$$W_F = (20)(12)\\cos 20^\\circ = 225.53\\text{ J}$$\n$$\\Delta K = \\frac{1}{2}(5)(8^2 - 4^2) = 120\\text{ J}$$\nإذن مقدار شغل الاحتكاك $|W_f| = 225.53 - 120 = 105.5\\text{ J}$.'
      },
      {
        id: 'm2-46-2-q15',
        num: 15,
        chapter: 8,
        text: 'A man on a bicycle has a total mass of $90\\text{ kg}$. The power required for the cyclist to maintain a constant speed of $30\\text{ km/h}$ up an incline of $10^\\circ$ above the horizontal is:',
        options: ['$153\\text{ W}$', '$357\\text{ W}$', '$1276\\text{ W}$', '$4590\\text{ W}$'],
        answer: 2,
        explanation: 'نحول السرعة $v = \\frac{30}{3.6} = 8.333\\text{ m/s}$. القوة اللازمة لصعود المنحدر بسرعة ثابتة $F = mg\\sin 10^\\circ$:\n$$P = (mg\\sin 10^\\circ)v = (90)(9.8)(0.17365)(8.333) \\approx 1276\\text{ W}$$'
      }
    ]
  }
];
