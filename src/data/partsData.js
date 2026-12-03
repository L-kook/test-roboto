export const SUBSYSTEMS = {
  shell: {
    id: 'shell',
    name: '复合防护外壳',
    en: 'Composite Armor Shell',
    color: '#cbd5e1',
    description: '航空级碳纤维增强陶瓷复合面板，具备轻量化、防尘防水（IP54）与碰撞吸能结构。'
  },
  skeleton: {
    id: 'skeleton',
    name: '钛合金骨架与执行器',
    en: 'Titanium Endoskeleton & Actuators',
    color: '#94a3b8',
    description: 'CNC 一体成型钛铝合金承力骨架，集成准直驱（QDD）行星关节模组与滚珠丝杠直线执行器。'
  },
  compute: {
    id: 'compute',
    name: 'AI 算力中枢与感知',
    en: 'Neural Compute & Perception',
    color: '#38bdf8',
    description: '双核端侧多模态大模型推理平台，融合双目立体视觉、固态激光雷达与六轴高精度 IMU。'
  },
  power: {
    id: 'power',
    name: '固态能源与配电核心',
    en: 'Solid-State Power Core & PDU',
    color: '#f59e0b',
    description: '4680 蜂窝高倍率固态锂电阵列与骨盆超级电容模组，支持峰值爆发扭矩瞬间供能。'
  },
  thermal: {
    id: 'thermal',
    name: '液冷散热与神经线束',
    en: 'Liquid Cooling & Neural Harness',
    color: '#2dd4bf',
    description: '闭环微通道液冷散热回路与高压母排/光纤神经总线，实现低延迟控制与高负载温控。'
  }
};

export const PARTS_CATALOG = {
  lidar_unit: {
    id: 'lidar_unit',
    code: 'SNS-01',
    name: '额部 3D 固态激光雷达',
    en: 'Solid-State 3D LiDAR Scanner',
    subsystem: 'compute',
    pinAnchor: [0, 1.69, 0.085],
    cameraPos: [0.34, 1.72, 0.56],
    cameraTarget: [0, 1.65, 0.02],
    summary: '布置于颅腔额部的微型 MEMS 固态激光雷达，实时输出稠密三维点云与环境 SLAM 建图数据。',
    specs: [
      { label: '探测视场', value: '120° × 70°' },
      { label: '测距精度', value: '±8 mm @ 30 m' },
      { label: '点云帧率', value: '30 Hz / 480k pts/s' },
      { label: '通信接口', value: '10G 光纤直连主控' }
    ],
    principle: '通过微振镜高速扫描发射 905nm 脉冲激光并测量飞行时间（ToF），在弱光或无纹理环境下仍能为双足步态规划提供精确地面高程。'
  },
  stereo_vision: {
    id: 'stereo_vision',
    code: 'SNS-02',
    name: '双目立体视觉相机阵列',
    en: 'Stereo RGB-D Optical Cameras',
    subsystem: 'compute',
    pinAnchor: [0.05, 1.635, 0.095],
    cameraPos: [0.32, 1.66, 0.50],
    cameraTarget: [0, 1.635, 0.04],
    summary: '模仿人眼基线设计的全局快门双目光学模组，负责语义识别、手眼伺服及精细物体抓取定位。',
    specs: [
      { label: '单目分辨率', value: '4K @ 90 FPS' },
      { label: '双目基线', value: '76 mm 光学标定' },
      { label: '动态范围', value: '120 dB HDR' },
      { label: '视差深度延迟', value: '< 4.2 ms' }
    ],
    principle: '多层镀膜消色差玻璃镜组配合硬件级视差加速引擎，直接向胸腔 AI 中枢输出带语义标签的三维位姿张量。'
  },
  neck_gimbal: {
    id: 'neck_gimbal',
    code: 'ACT-01',
    name: '颈部三自由度云台机构',
    en: '3-DOF Cervical Gimbal',
    subsystem: 'skeleton',
    pinAnchor: [0, 1.505, 0.03],
    cameraPos: [0.42, 1.56, 0.45],
    cameraTarget: [0, 1.51, 0],
    summary: '采用并联推杆与中空谐波旋转底座复合结构，在承受头部惯量的同时内置视觉光纤穿线孔道。',
    specs: [
      { label: '自由度', value: 'Pitch / Roll / Yaw (3-DOF)' },
      { label: '俯仰角范围', value: '-35° ~ +45°' },
      { label: '偏航角速度', value: '240° / s' },
      { label: '走线方式', value: '中空滑环防缠绕' }
    ],
    principle: '双侧微型线性舵机协同伸缩驱动头部俯仰与侧倾，底部空心轴无刷电机实现平滑水平追踪与运动防抖补偿。'
  },
  ai_compute_core: {
    id: 'ai_compute_core',
    code: 'CPU-01',
    name: '双核 AI 神经算力主控板',
    en: 'Dual-SoC Neural Compute Core',
    subsystem: 'compute',
    pinAnchor: [0, 1.385, 0.075],
    cameraPos: [0.42, 1.42, 0.62],
    cameraTarget: [0, 1.36, 0.02],
    summary: '位于胸腔上部的机器人“大脑”，集成双颗端侧张量推理 SoC、高速低延迟实时运动控制 MCU 与微鳍片冷头。',
    specs: [
      { label: '峰值 AI 算力', value: '512 TOPS (INT8)' },
      { label: '运控闭环频率', value: '1,000 Hz EtherCAT' },
      { label: '统一内存带宽', value: '64 GB LPDDR5X' },
      { label: '热设计功耗', value: '120 W 液冷直触' }
    ],
    principle: '高层大脑运行视觉-语言-动作（VLA）端到端模型生成任务轨迹，底层实时协处理器以 1kHz 频率进行全身动力学（WBC）力矩解算。'
  },
  battery_pack: {
    id: 'battery_pack',
    code: 'PWR-01',
    name: '4680 固态高密度电池阵列',
    en: 'Solid-State 4680 Battery Core',
    subsystem: 'power',
    pinAnchor: [0, 1.24, 0.075],
    cameraPos: [-0.46, 1.28, 0.62],
    cameraTarget: [0, 1.24, 0.02],
    summary: '置于质心附近的快拆式蜂窝电池模组，内置 32 颗全极耳 4680 固态电芯及独立 BMS 热失控监测板。',
    specs: [
      { label: '标称容量', value: '2.4 kWh (72V 架构)' },
      { label: '能量密度', value: '385 Wh / kg' },
      { label: '持续放电倍率', value: '5C / 峰值 12C' },
      { label: '满载续航', value: '4.5 ~ 6.0 小时' }
    ],
    principle: '将最重的储能单元精确布置于躯干质心，降低迈步转动惯量；顶部 BMS 板实时均衡每串电芯电压并控制液冷阀开度。'
  },
  radiator_cooling: {
    id: 'radiator_cooling',
    code: 'THM-01',
    name: '背部微通道液冷散热模块',
    en: 'Dorsal Micro-Channel Radiator',
    subsystem: 'thermal',
    pinAnchor: [0, 1.35, -0.125],
    cameraPos: [-0.52, 1.40, -0.68],
    cameraTarget: [0, 1.32, -0.05],
    summary: '紧凑型全铝钎焊微通道热交换器，配双高静压无刷涡轮风扇与闭环微泵储液罐。',
    specs: [
      { label: '最大散热量', value: '350 W 持续热耗' },
      { label: '循环工质', value: '绝缘氟化冷却液' },
      { label: '微泵流量', value: '1.8 L / min' },
      { label: '满载声噪', value: '< 38 dBA @ 1 m' }
    ],
    principle: '低粘度绝缘冷却液流经 AI 芯片冷头与肩部高热执行器后，经编织软管回流至背部散热排，由双风扇排出余热。'
  },
  lumbar_spine: {
    id: 'lumbar_spine',
    code: 'SKL-02',
    name: '仿生多节腰椎与液压推杆',
    en: 'Articulated Lumbar Spine & Linear Actuators',
    subsystem: 'skeleton',
    pinAnchor: [0.06, 1.075, 0.04],
    cameraPos: [0.55, 1.12, 0.56],
    cameraTarget: [0, 1.08, 0],
    summary: '三节钛合金弹性缓冲椎骨搭配左右并联行星滚珠丝杠推杆，赋予躯干前倾、侧弯与高负载抗冲击能力。',
    specs: [
      { label: '峰值俯仰力矩', value: '240 N·m' },
      { label: '椎间缓冲', value: '聚氨酯阻尼弹性体' },
      { label: '推杆精度', value: '±0.02 mm 重复定位' },
      { label: '结构材质', value: 'Ti-6Al-4V 钛合金' }
    ],
    principle: '双侧丝杠推杆同向伸长实现腰部后仰、反向差动实现躯干侧倾，大幅降低单点电机体积并提升弯腰搬运刚度。'
  },
  pelvis_pdu: {
    id: 'pelvis_pdu',
    code: 'PWR-02',
    name: '骨盆高压配电与超级电容组',
    en: 'Pelvic PDU & Supercapacitor Bank',
    subsystem: 'power',
    pinAnchor: [0, 0.96, 0.065],
    cameraPos: [-0.48, 1.00, 0.58],
    cameraTarget: [0, 0.95, 0],
    summary: '集中式高压直流母排（PDU）与双柱状超级电容储能单元，就近为高功耗下肢髋膝关节提供瞬态大电流。',
    specs: [
      { label: '母线电压', value: '72V DC / 150A 瞬态' },
      { label: '电容再生回收', value: '支持制动能量回馈' },
      { label: '保护机制', value: '固态熔断 + 毫秒级隔离' },
      { label: '母排导体', value: '镀银无氧铜排' }
    ],
    principle: '当机器人起跳或单腿急停时，超级电容在毫秒内释放大电流缓冲电池冲击，并在下蹲减速阶段回收再生电能。'
  },
  shoulder_actuator: {
    id: 'shoulder_actuator',
    code: 'ACT-02',
    name: '肩部准直驱（QDD）行星关节',
    en: 'Shoulder QDD Planetary Actuator',
    subsystem: 'skeleton',
    pinAnchor: [0.24, 1.415, 0.03],
    cameraPos: [0.68, 1.48, 0.44],
    cameraTarget: [0.22, 1.40, 0],
    summary: '高扭矩密度外转子无刷电机与低减速比行星齿轮一体化模组，兼具高反向驱动透明性与柔和力控。',
    specs: [
      { label: '峰值输出扭矩', value: '145 N·m' },
      { label: '行星减速比', value: '9 : 1 准直驱' },
      { label: '编码器精度', value: '双 19-bit 磁编码' },
      { label: '单模组重量', value: '1.15 kg' }
    ],
    principle: '无框力矩电机内部绕组通入三相正弦电流驱动太阳轮，低摩擦行星架输出平滑力矩，无需昂贵六维力传感器即可感知外力碰撞。'
  },
  dexterous_hand: {
    id: 'dexterous_hand',
    code: 'ACT-05',
    name: '12 自由度仿生灵巧机械手',
    en: '12-DOF Dexterous Robotic Hand',
    subsystem: 'skeleton',
    pinAnchor: [0.275, 0.785, 0.04],
    cameraPos: [0.62, 0.86, 0.44],
    cameraTarget: [0.27, 0.78, 0.02],
    summary: '五指独立驱动的肌腱-连杆复合灵巧手，掌心集成微型空心杯舵机阵，指尖装配压阻触觉阵列。',
    specs: [
      { label: '主动自由度', value: '12-DOF（单手）' },
      { label: '指尖捏持力', value: '18 N 精准力控' },
      { label: '触觉分辨率', value: '0.05 N 滑动检测' },
      { label: '单指闭合时间', value: '0.28 s' }
    ],
    principle: '微型丝杠与高强钨丝腱绳将掌内微电机动力传递至远端指节，可自适应抓取鸡蛋、工具或精密电子元器件。'
  },
  knee_actuator: {
    id: 'knee_actuator',
    code: 'ACT-03',
    name: '下肢大扭矩谐波膝关节与直线丝杠',
    en: 'High-Torque Knee Actuator & Ball-Screw',
    subsystem: 'skeleton',
    pinAnchor: [-0.135, 0.495, 0.045],
    cameraPos: [-0.62, 0.56, 0.56],
    cameraTarget: [-0.11, 0.50, 0],
    summary: '承担全身重量与奔跑冲击力的核心承重关节，结合大腿侧置直线滚珠丝杠提供超高爆发屈伸扭矩。',
    specs: [
      { label: '峰值输出扭矩', value: '320 N·m' },
      { label: '屈曲活动角度', value: '0° ~ 138°' },
      { label: '轴向冲击承载', value: '4,500 N' },
      { label: '散热通道', value: '外壳翅片 + 导热硅脂' }
    ],
    principle: '将重型直线推杆上移至大腿骨骼中段以减小远端小腿惯量，通过四连杆曲柄结构高效放大膝关节屈伸力矩。'
  },
  ankle_foot: {
    id: 'ankle_foot',
    code: 'ACT-04',
    name: '并联双缸踝关节与足底力控平台',
    en: 'Parallel Ankle & Force-Sensing Foot',
    subsystem: 'skeleton',
    pinAnchor: [0.12, 0.09, 0.05],
    cameraPos: [0.56, 0.24, 0.58],
    cameraTarget: [0.11, 0.12, 0.02],
    summary: '小腿后侧双直线推杆并联驱动踝部俯仰与内外翻，足底集成四点应变片零力矩点（ZMP）检测模块。',
    specs: [
      { label: '踝部自由度', value: 'Pitch + Roll 并联 2-DOF' },
      { label: '足底力感知', value: '4 通道 2kHz 采样' },
      { label: '防滑减震底', value: '高阻尼微孔橡胶' },
      { label: '坡面适应角', value: '±22° 动态平衡' }
    ],
    principle: '双推杆并联方案使踝部纤细轻巧，足底实时回传压力中心坐标至全身运控算法，确保在不平整路面稳定行走。'
  },
  armor_shell: {
    id: 'armor_shell',
    code: 'SHL-01',
    name: '航空级复合防护外甲',
    en: 'Composite Ceramic-Polymer Outer Armor',
    subsystem: 'shell',
    pinAnchor: [-0.16, 1.32, 0.125],
    cameraPos: [-0.85, 1.35, 1.15],
    cameraTarget: [0, 1.25, 0],
    summary: '采用模块化磁吸快拆卡扣设计的流线型防护外壳，兼顾电磁屏蔽、散热导流格栅与人机交互安全圆角。',
    specs: [
      { label: '壳体材质', value: 'PEEK + 碳纤复材' },
      { label: '防护等级', value: 'IP54 防尘防溅' },
      { label: '外壳总重', value: '3.6 kg (仅占整机 6.2%)' },
      { label: '拆装耗时', value: '< 90 s 免工具维护' }
    ],
    principle: '双层夹芯结构外层耐磨抗划、内层衬覆吸能蜂窝与 EMI 导电涂层，有效保护精密电路免受静电和外部撞击。'
  },
  neural_harness: {
    id: 'neural_harness',
    code: 'THM-02',
    name: '高压动力母排与光纤神经总线',
    en: 'HV Power Bus & Optical Neural Harness',
    subsystem: 'thermal',
    pinAnchor: [0.11, 1.18, -0.02],
    cameraPos: [0.58, 1.24, 0.52],
    cameraTarget: [0.05, 1.18, 0],
    summary: '高柔性屏蔽橙色高压供电线束与青色高速工业光纤环网并行排布，贯穿躯干与全机身关节。',
    specs: [
      { label: '总线协议', value: 'EtherCAT 1Gbps 双环冗余' },
      { label: '耐弯折寿命', value: '> 1,500 万次动态弯曲' },
      { label: '屏蔽效能', value: '> 75 dB 抗电机 EMI' },
      { label: '线束色标', value: '高压橙 / 光纤青 / 液冷蓝' }
    ],
    principle: '采用双环形光纤拓扑连接 28 个关节驱动器，单点链路中断仍可毫秒级切换反向通道维持平衡控制。'
  }
};

export const CAMERA_PRESETS = [
  {
    id: 'overview',
    label: '全身总览',
    pos: [1.55, 1.32, 2.38],
    target: [0, 0.94, 0]
  },
  {
    id: 'head',
    label: '头部感知',
    pos: [0.42, 1.68, 0.62],
    target: [0, 1.62, 0.02]
  },
  {
    id: 'torso',
    label: '胸腔核心',
    pos: [0.56, 1.32, 0.88],
    target: [0, 1.24, 0.02]
  },
  {
    id: 'actuator',
    label: '关节执行器',
    pos: [0.78, 1.36, 0.62],
    target: [0.22, 1.32, 0]
  },
  {
    id: 'rear',
    label: '背部液冷',
    pos: [-0.72, 1.36, -0.96],
    target: [0, 1.24, -0.02]
  },
  {
    id: 'legs',
    label: '下肢机械',
    pos: [-0.95, 0.56, 1.02],
    target: [0, 0.46, 0]
  }
];
