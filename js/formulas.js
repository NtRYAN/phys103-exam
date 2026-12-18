// PHYS 103 Chapters & Formula Sheet aligned with شرائح أبو الريش (103-CH1.pdf to 103-CH10.pdf)

export const CHAPTERS = [
  {
    num: 1,
    slideFile: '103-CH1.pdf',
    titleAr: 'الفصل 1: الفيزياء والقياس والأبعاد',
    titleEn: 'CH 1: Physics & Measurement',
    constants: [
      'Take $g = 9.8\\text{ m/s}^2$ wherever needed',
      '$1\\text{ km/h} = \\frac{1}{3.6}\\text{ m/s}, \\quad 1\\text{ mi} = 1609\\text{ m}$'
    ],
    formulas: [
      { label: 'الأبعاد الأساسية', eq: '$[x] = L,\\quad [t] = T,\\quad [m] = M$' },
      { label: 'السرعة والتسارع', eq: '$[v] = LT^{-1},\\quad [a] = LT^{-2}$' },
      { label: 'القوة والشغل', eq: '$[F] = MLT^{-2},\\quad [W] = ML^2T^{-2}$' }
    ]
  },
  {
    num: 2,
    slideFile: '103-CH2.pdf',
    titleAr: 'الفصل 2: الحركة في بُعد واحد',
    titleEn: 'CH 2: Motion in One Dimension',
    formulas: [
      { label: 'السرعة والتسارع اللحظيان', eq: '$v = \\frac{dx}{dt},\\quad a = \\frac{dv}{dt} = \\frac{d^2x}{dt^2}$' },
      { label: 'السرعة المتوسطة', eq: '$v_{\\text{avg}} = \\frac{\\Delta x}{\\Delta t},\\quad \\text{avg speed} = \\frac{\\text{total distance}}{\\Delta t}$' },
      { label: 'معادلات الحركة بتسارع ثابت', eq: '$v_f = v_i + at$' },
      { label: 'الإزاحة بدلالة الزمن', eq: '$\\Delta x = v_i t + \\frac{1}{2}at^2 = \\frac{v_i + v_f}{2}t$' },
      { label: 'معادلة بدون زمن', eq: '$v_f^2 = v_i^2 + 2a\\Delta x$' },
      { label: 'السقوط الحر', eq: '$a_y = -g = -9.8\\text{ m/s}^2,\\quad h_{\\max} = \\frac{v_0^2}{2g}$' }
    ]
  },
  {
    num: 3,
    slideFile: '103-CH3.pdf',
    titleAr: 'الفصل 3: المتجهات',
    titleEn: 'CH 3: Vectors',
    formulas: [
      { label: 'تحليل المتجه', eq: '$A_x = A\\cos\\theta,\\quad A_y = A\\sin\\theta$' },
      { label: 'المقدار والاتجاه', eq: '$|\\vec{A}| = \\sqrt{A_x^2 + A_y^2},\\quad \\tan\\theta = \\frac{A_y}{A_x}$' },
      { label: 'الضرب النقطي', eq: '$\\vec{A}\\cdot\\vec{B} = AB\\cos\\theta = A_xB_x + A_yB_y$' },
      { label: 'الشرط للتعامد', eq: '$\\vec{A} \\perp \\vec{B} \\iff \\vec{A}\\cdot\\vec{B} = 0$' }
    ]
  },
  {
    num: 4,
    slideFile: '103-CH4.pdf',
    titleAr: 'الفصل 4: الحركة في بُعدين والمقذوفات',
    titleEn: 'CH 4: Motion in Two Dimensions',
    formulas: [
      { label: 'الحركة المتجهية', eq: '$\\vec{r}_f = \\vec{r}_i + \\vec{v}_i t + \\frac{1}{2}\\vec{a}t^2$' },
      { label: 'أقصى ارتفاع للمقذوف', eq: '$H = \\frac{v_i^2\\sin^2\\theta}{2g}$' },
      { label: 'المدى الأفقي للمقذوف', eq: '$R = \\frac{v_i^2\\sin(2\\theta)}{g},\\quad R_{\\max} = \\frac{v_i^2}{g}\\ (\\theta=45^\\circ)$' },
      { label: 'التسارع المركزي والزمن الدوري', eq: '$a_c = \\frac{v^2}{r} = \\frac{4\\pi^2 r}{T^2}$' },
      { label: 'التسارع الكلي', eq: '$a = \\sqrt{a_r^2 + a_t^2}$' }
    ]
  },
  {
    num: 5,
    slideFile: '103-CH5.pdf',
    titleAr: 'الفصل 5: قوانين نيوتن للحركة',
    titleEn: 'CH 5: The Laws of Motion',
    formulas: [
      { label: 'قانون نيوتن الثاني', eq: '$\\sum \\vec{F} = m\\vec{a},\\quad \\vec{W} = m\\vec{g}$' },
      { label: 'قوة الاحتكاك', eq: '$f_{s,\\max} = \\mu_s N,\\quad f_k = \\mu_k N$' },
      { label: 'السطح المائل بزاوية θ', eq: '$W_{\\parallel} = mg\\sin\\theta,\\quad W_{\\perp} = mg\\cos\\theta$' },
      { label: 'الاتزان السكوني', eq: '$\\sum F_x = 0,\\quad \\sum F_y = 0$' }
    ]
  },
  {
    num: 6,
    slideFile: '103-CH6.pdf',
    titleAr: 'الفصل 6: الحركة الدائرية وتطبيقات نيوتن',
    titleEn: 'CH 6: Circular Motion',
    formulas: [
      { label: 'القوة المركزية', eq: '$F_c = \\frac{mv^2}{r}$' },
      { label: 'منعطف أفقي بدون انزلاق', eq: '$v_{\\max} = \\sqrt{\\mu_s g r}$' },
      { label: 'منعطف مائل أملس', eq: '$\\tan\\theta = \\frac{v^2}{rg} \\implies v = \\sqrt{rg\\tan\\theta}$' },
      { label: 'البندول المخروطي', eq: '$F_c = mg\\tan\\theta,\\quad T\\cos\\theta = mg$' }
    ]
  },
  {
    num: 7,
    slideFile: '103-CH7.pdf',
    titleAr: 'الفصل 7: الشغل والطاقة الحركية',
    titleEn: 'CH 7: Energy of a System',
    formulas: [
      { label: 'شغل قوة ثابتة', eq: '$W = \\vec{F}\\cdot\\Delta\\vec{r} = F d \\cos\\theta$' },
      { label: 'شغل قوة متغيرة', eq: '$W = \\int_{x_i}^{x_f} F_x\\,dx = \\text{Area under } F_x\\text{-}x$' },
      { label: 'مبرهنة الشغل والطاقة', eq: '$W_{\\text{net}} = \\Delta K = \\frac{1}{2}mv_f^2 - \\frac{1}{2}mv_i^2$' },
      { label: 'قوة النابض وطاقته', eq: '$F_s = -kx,\\quad U_s = \\frac{1}{2}kx^2$' }
    ]
  },
  {
    num: 8,
    slideFile: '103-CH8.pdf',
    titleAr: 'الفصل 8: حفظ الطاقة والقدرة',
    titleEn: 'CH 8: Conservation of Energy',
    formulas: [
      { label: 'حفظ الطاقة (نظام معزول)', eq: '$K_i + U_i = K_f + U_f$' },
      { label: 'بوجود احتكاك', eq: '$\\Delta E_{\\text{mech}} = W_{\\text{nc}} = -f_k d$' },
      { label: 'القوة من طاقة الوضع', eq: '$F_x = -\\frac{dU}{dx}$' },
      { label: 'القدرة اللحظية والمتوسطة', eq: '$P = \\frac{dW}{dt} = \\vec{F}\\cdot\\vec{v} = Fv\\cos\\theta$' }
    ]
  },
  {
    num: 9,
    slideFile: '103-CH9.pdf',
    titleAr: 'الفصل 9: الزخم الخطي والتصادمات',
    titleEn: 'CH 9: Linear Momentum & Collisions',
    formulas: [
      { label: 'الزخم الخطي والدفع', eq: '$\\vec{p} = m\\vec{v},\\quad \\vec{I} = \\Delta\\vec{p} = \\vec{F}_{\\text{avg}}\\Delta t$' },
      { label: 'العلاقة مع الطاقة الحركية', eq: '$K = \\frac{p^2}{2m} \\implies p = \\sqrt{2mK}$' },
      { label: 'حفظ الزخم الخطي', eq: '$m_1\\vec{v}_{1i} + m_2\\vec{v}_{2i} = m_1\\vec{v}_{1f} + m_2\\vec{v}_{2f}$' },
      { label: 'تصادم عديم المرونة تماماً', eq: '$\\vec{v}_f = \\frac{m_1\\vec{v}_{1i} + m_2\\vec{v}_{2i}}{m_1 + m_2}$' },
      { label: 'تصادم مرن 2D (كتلتان متساويتان)', eq: '$\\theta_1 + \\theta_2 = 90^\\circ$' }
    ]
  },
  {
    num: 10,
    slideFile: '103-CH10.pdf',
    titleAr: 'الفصل 10: الحركة الدورانية والعزم',
    titleEn: 'CH 10: Rotation of a Rigid Object',
    formulas: [
      { label: 'السرعة والتسارع الزاويان', eq: '$\\omega = \\frac{d\\theta}{dt},\\quad \\alpha = \\frac{d\\omega}{dt},\\quad v = r\\omega$' },
      { label: 'معادلات الحركة الدورانية', eq: '$\\omega_f = \\omega_i + \\alpha t,\\quad \\Delta\\theta = \\frac{\\omega_i + \\omega_f}{2}t$' },
      { label: 'عزم الدوران', eq: '$\\tau = rF\\sin\\phi = I\\alpha$' },
      { label: 'عزم القصور الذاتي (شائع)', eq: '$I_{\\text{disk}} = \\frac{1}{2}MR^2,\\quad I_{\\text{rod,end}} = \\frac{1}{3}ML^2$' },
      { label: 'الزخم الزاوي والطاقة الدورانية', eq: '$L = I\\omega,\\quad K_R = \\frac{1}{2}I\\omega^2$' }
    ]
  }
];
