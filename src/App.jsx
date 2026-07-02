import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown, ArrowRight, BookOpenText, Buildings, Camera, CaretDown,
  CheckCircle, Factory, FileText, Funnel, HouseLine, Info, Lightning,
  MagnifyingGlassPlus, Printer, ShieldWarning, Storefront, X
} from '@phosphor-icons/react';

const A = `${import.meta.env.BASE_URL}assets/`;

const sections = [
  ['overview', '研究概览'], ['standards', '标准体系'], ['interviews', '访谈信号'],
  ['evidence', '零售证据'], ['implications', '产品含义'], ['limits', '边界与下一步']
];

const sockets = [
  { type: 'T12', phase: '单相', current: '10A', voltage: '250V', wire: 'L+N+PE', role: '老式存量接口', note: '有接地，但没有保护圈；不得新装。', group: 'home', img: 'IMG_6402.jpg' },
  { type: 'T13', phase: '单相', current: '10A', voltage: '250V', wire: 'L+N+PE', role: '家庭基础接口', note: '访谈与排插货架共同指向消费端主流。', group: 'home', img: 'IMG_6409.jpg' },
  { type: 'T15', phase: '三相', current: '10A', voltage: '250/400V', wire: '3L+N+PE', role: '较低电流三相', note: '五触点三相接口，多用于机器、工作间等专业场景。', group: 'three', img: 'IMG_6400.jpg' },
  { type: 'T23', phase: '单相', current: '16A', voltage: '250V', wire: 'L+N+PE', role: '单相重负载', note: '常与厨房、洗碗机、烤箱等固定电器关联。', group: 'home', img: 'IMG_6348.jpg' },
  { type: 'T25', phase: '三相', current: '16A', voltage: '250/400V', wire: '3L+N+PE', role: '三相设备接口', note: 'Haus（独立或联排住宅）样本中集中在工作间等功能空间。', group: 'three', img: 'IMG_6401.jpg' },
  { type: 'CEE 5P', phase: '三相', current: '16A+', voltage: '400V', wire: '3L+N+PE', role: '工业移动供电', note: '与瑞士 T 系列不兼容，需受保护的适配/配电。', group: 'industrial', img: 'IMG_6386.jpg' },
];

const interviews = [
  ['01','工服女性','Wohnung（公寓）','家中只有 T13，没有提到其他型号。','自报'],
  ['02','富裕男性','Haus（独立住宅）','家中有 T23 与 T25；同时直言三相插座总体比较少见。','自报'],
  ['03','公司采购女性','企业采购','公司采购了一台使用 T23 接口的显微镜，但现场只有 CEE 16A 插座。店员无法提供方案，只建议找电工；采购方此前已咨询电工，显微镜相关电路改造报价超过 CHF 1,000。店员未能给出方案后，笔者当场建议了 CHF 199 的 CEE→T23/T25 受保护配电箱，采购方最终照此购买。','需求'],
  ['04','俄罗斯电工','Wohnung（公寓）','称公寓日常使用 T13；自己家连 T23 都没有。T23 可能用于公寓地下室的公用大功率洗衣机。升级 T25 时，插座和从配电箱出线本身未必困难，但穿线、长距离拉线及安装 RCBO 会显著增加成本；其提到 RCBO 约 CHF 180。其一位住 Haus 的同事购买了 4.5kW 三相桑拿机，正面临同样的 T25 升级问题。','专业'],
  ['05','两位瑞士女生','Wohnung（公寓）','到店购买 T13 插线板；两人都没见过 T15/T25，只在地下室见过 T12。','认知'],
  ['06','瑞士青年','叠拼 Haus（联排住宅）','家中有 T13 与 T25；推测许多家庭可能有 T23，但插座被厨房电器挡住，住户自己未必知道。','自报'],
  ['07','建筑工人','Wohnung（公寓）','家中有 T13 与 T23；基于从业经验判断新建公寓通常会配置 T23。','专业'],
  ['08','瑞士白领女性','Wohnung（公寓）','认为 T13 最常见；T23 用于洗碗机、烤箱等设备；推测 T25 在 Haus 中更常见。','判断'],
  ['09','瑞士年长男性','Wohnung（公寓）','家中只有 T13；没见过 T15/T25，曾误认为是德国插座；认为 T12 因安全性较差已经很少见。','认知'],
  ['10','瑞士老夫妇','Wohnung（公寓）','称家中只有 T13，从未见过 T23；女方见过 T15/T25，理解为大型机器使用的接口。','认知'],
  ['11','富裕男性','Wohnung + Haus','公寓有 T13，厨房电器使用 T23；Haus 的 Werkstatt（工作间）有 T15/T25。','自报'],
];

const gallery = [
  { src:'IMG_6395.jpg', title:'CEE → T23/T25 混合配电箱', meta:'CHF 199 · 16A · IP44', cat:'bridge', text:'输入 1×CEE 16A 5P 400V；输出含 2×CEE、2×T25、2×T23，并带 FI/断路保护。' },
  { src:'IMG_6380.jpg', title:'CEE 工业卷线盘', meta:'CHF 259 · 25m · IP55', cat:'cee', text:'红色五针 CEE 三相产品，明确不是 T25。' },
  { src:'IMG_6389.jpg', title:'CEE 配件货架', meta:'工业移动与固定配电', cat:'cee', text:'CEE 插头、插座、卷盘和壁挂配电构成独立专业生态。' },
  { src:'IMG_6394.jpg', title:'红/蓝 CEE 接口', meta:'五针三相实物', cat:'cee', text:'红色五针三相与蓝色单相接口在零售端并列。' },
  { src:'IMG_6400.jpg', title:'T25 与 T15 实物对照', meta:'16A / 10A 三相', cat:'tseries', text:'两者都是五触点三相接口，包装标签可直接核验。' },
  { src:'IMG_6406.jpg', title:'瑞士 T 系列并排', meta:'T13 · T15 · T23 · T25', cat:'tseries', text:'孔型差异清楚，适合用于消费者接口识别。' },
  { src:'IMG_6415.jpg', title:'BAUHAUS 插座扫盲说明牌', meta:'型号 · 安装 · 材质 · 组合方式', cat:'tseries', text:'说明牌对比 T13/T23/T15/T25 的电压电流，展示暗装 UP、明装 AP、可更换设计边框及分离式双插座。' },
  { src:'IMG_6375.jpg', title:'消费级排插货架', meta:'本店观察以 T13 为主', cat:'consumer', text:'一次货架观察不能推出市场空白，但说明大众移动配电仍以 T13 为主。' },
  { src:'IMG_6410.jpg', title:'T13 排插生态', meta:'消费级移动配电', cat:'consumer', text:'数量、长度、USB 与开关组合丰富，和三相专业配电形成鲜明分层。' },
  { src:'IMG_6349.jpg', title:'T25 IP55 防水明装插座', meta:'现场价约 CHF 99.90', cat:'tseries', text:'零售端可直接购买的 16A/400V 三相防水墙插。' },
  { src:'IMG_6359.jpg', title:'T23 / T25 基础款并列', meta:'T23 CHF 19.95 · T25 CHF 52', cat:'tseries', text:'两种 16A 接口作为标准 SKU 并列陈列，分别服务单相与三相负载。' },
  { src:'IMG_6339.jpg', title:'阳台光伏 + 微逆套装货架全景', meta:'现场标价约 CHF 399', cat:'solar', text:'BAUHAUS 货架实拍：光伏板与微逆变器套装整机陈列，标价约 CHF 399，附带警示标签。' },
  { src:'IMG_6341.jpg', title:'微逆变器交流侧插头特写', meta:'家用圆插头 · 10A 250V', cat:'solar', text:'微逆变器交流输出线缆末端为标准瑞士家用圆插头，标注 10A 250V，并非三相或 CEE 接口。' },
  { src:'IMG_6381.jpg', title:'Kabeltrommel 卷线盘专区', meta:'CHF 82.95 – 259 · CEE 与消费级并列', cat:'cee', text:'同一卷线盘货架上层为 CEE 工业插头卷盘，下层为家用多位卷盘，专业与消费两条产品线在陈列上直接分层。' },
  { src:'IMG_6407.jpg', title:'T13 / T23 / T25 暗装插座平铺', meta:'UP Steckdose 系列', text:'三款暗装插座产品并排平铺，包装标签清楚标注 T13、T23、1×T25 型号，可直接核对铭牌文字。', cat:'tseries' },
  { src:'IMG_6416.jpg', title:'BAUHAUS 插座使用与设计边框说明', meta:'正确插拔示意 · 可更换设计边框', cat:'tseries', text:'与另一张说明牌同系列：左侧图示插座正确使用方式，右侧列出多种可更换设计边框颜色及自发光版本。' },
];

function App() {
  const [active, setActive] = useState('overview');
  const [socketFilter, setSocketFilter] = useState('all');
  const [galleryFilter, setGalleryFilter] = useState('all');
  const [lightbox, setLightbox] = useState(null);
  const [expanded, setExpanded] = useState(true);
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => entry.isIntersecting && setActive(entry.target.id));
    }, { rootMargin: '-30% 0px -60% 0px' });
    sections.forEach(([id]) => { const el = document.getElementById(id); if (el) observer.observe(el); });
    return () => observer.disconnect();
  }, []);

  const visibleSockets = useMemo(() => socketFilter === 'all' ? sockets : sockets.filter(s => s.group === socketFilter), [socketFilter]);
  const visibleGallery = useMemo(() => galleryFilter === 'all' ? gallery : gallery.filter(g => g.cat === galleryFilter), [galleryFilter]);

  const jump = id => { document.getElementById(id)?.scrollIntoView({ behavior:'smooth' }); setMenu(false); };

  return <div className="site-shell">
    <header className="mobile-head">
      <button className="brand-mark" onClick={() => jump('overview')} aria-label="回到顶部">+</button>
      <span>CH / 3Φ / FIELD STUDY</span>
      <button className="menu-btn" onClick={() => setMenu(!menu)} aria-label="打开目录">{menu ? <X/> : <BookOpenText/>}</button>
    </header>

    <aside className={`side-nav ${menu ? 'open' : ''}`}>
      <button className="brand-mark desktop" onClick={() => jump('overview')} aria-label="回到顶部">+</button>
      <div className="nav-kicker">SWISS SOCKET<br/>FIELD REPORT</div>
      <nav>
        {sections.map(([id, label], i) => <button key={id} className={active===id?'active':''} onClick={() => jump(id)}>
          <span>{String(i+1).padStart(2,'0')}</span>{label}
        </button>)}
      </nav>
      <div className="nav-foot">2026.07<br/>11 组访谈<br/>50 张静态照片</div>
    </aside>

    <main>
      <section id="overview" className="hero section">
        <div className="hero-copy">
          <div className="eyebrow"><span></span>实地调研 · 仅使用静态资料</div>
          <h1>瑞士<br/>三相插座<br/>市场调研</h1>
          <p className="dek">从 T13 家庭基线，到 T15/T25 三相接口，再到 CEE 专业配电：一份基于门店实拍与现场访谈的证据报告。</p>
          <div className="hero-actions">
            <button className="primary" onClick={() => jump('standards')}>开始阅读 <ArrowDown/></button>
            <button className="secondary" onClick={() => window.print()}><Printer/> 打印报告</button>
          </div>
        </div>
        <button className="hero-image image-button" onClick={() => setLightbox(gallery[0])} aria-label="放大核心证据图片">
          <img src={`${A}IMG_6395.jpg`} alt="Brennenstuhl CEE、T25 与 T23 混合配电箱"/>
          <span className="photo-index">EVIDENCE / 01</span>
          <span className="photo-caption">CEE 16A 输入 → CEE / T25 / T23 输出<br/>BAUHAUS 现场价 CHF 199</span>
          <MagnifyingGlassPlus className="zoom-icon"/>
        </button>
        <div className="metric-row">
          <div><strong>11</strong><span>组访谈<br/><small>至少 13 人</small></span></div>
          <div><strong>50</strong><span>张静态照片<br/><small>视频全部跳过</small></span></div>
          <div><strong>3/3</strong><span>Haus 样本自报 T25<br/><small>方向性信号，非渗透率</small></span></div>
        </div>
      </section>

      <section className="thesis-band">
        <div className="section-no">00 / 核心判断</div>
        <p>瑞士家里最常见的是 <b>T13</b>；洗碗机、烤箱这类大功率电器用的是 <b>T23</b>；真正的三相接口是 <b>T15 / T25</b>，大多藏在车库、地下室或工作间。想落地产品，应该先盯住 Haus（独立/联排住宅）的工作间，同时兼顾 CEE 和 T25 两种接口——但现在的样本还太小，说不出全瑞士到底有多少家庭真的装了三相插座。</p>
      </section>

      <div className="term-strip" aria-label="住宅类型术语解释">
        <div><HouseLine/><b>Haus</b><span>独立住宅或联排住宅；本报告主要指拥有车库、地下室或工作间等独立功能空间的住宅。</span></div>
        <div><Buildings/><b>Wohnung</b><span>公寓住宅；可能共享地下室洗衣房等公共设施。</span></div>
      </div>

      <section id="standards" className="section content-section">
        <SectionHead no="01" title="先把标准说清楚" subtitle="STANDARD SYSTEM"/>
        <div className="section-intro">
          <p>瑞士家用与类似用途插座采用 SN 441011 标准，家庭最常见的是 10A 单相 <b>T13</b>；<b>T12</b> 有保护接地但没有保护圈，已不允许新装；<b>T23</b> 是 16A 单相接口，常见于厨房洗碗机、烤箱等重负载电器；<b>T15</b> 是 10A 三相接口，<b>T25</b> 是 16A 三相接口。</p>
          <div className="filter-row" role="group" aria-label="筛选插座类型">
            {[['all','全部'],['home','单相/家庭'],['three','三相 T 系列'],['industrial','CEE 工业']].map(([k,v]) =>
              <button key={k} onClick={()=>setSocketFilter(k)} className={socketFilter===k?'selected':''}>{v}</button>)}
          </div>
        </div>
        <div className="socket-grid">
          {visibleSockets.map(s => <article className="socket-card" key={s.type}>
            <div className="socket-image"><img src={`${A}${s.img}`} alt={`${s.type} 实物照片`}/><span>{s.phase}</span></div>
            <div className="socket-title"><h3>{s.type}</h3><b>{s.current}</b></div>
            <dl><div><dt>电压</dt><dd>{s.voltage}</dd></div><div><dt>导体</dt><dd>{s.wire}</dd></div><div><dt>定位</dt><dd>{s.role}</dd></div></dl>
            <p>{s.note}</p>
          </article>)}
        </div>
        <div className="correction-grid facts-grid">
          <div><span className="status wrong">安全特征</span><h3>T12：有接地，无保护圈</h3><p>包含 L+N+PE；由于缺少保护圈，插拔时的防触碰能力较弱。</p></div>
          <ArrowRight/>
          <div><span className="status right">市场规则</span><h3>T12：存量可见，新装使用 T13</h3><p>2016 年底后不得投放市场、新装、替换或移位。</p></div>
          <div><span className="status wrong">10A 三相</span><h3>T15：3L+N+PE</h3><p>250/400V，适用于较低电流的三相设备。</p></div>
          <ArrowRight/>
          <div><span className="status right">16A 三相</span><h3>T25：3L+N+PE</h3><p>250/400V，是相同导体配置下的更高电流版本。</p></div>
        </div>
      </section>

      <section id="interviews" className="section content-section pale">
        <SectionHead no="02" title="访谈给出的是信号，不是比例" subtitle="INTERVIEW SIGNALS"/>
        <div className="signal-grid">
          <div className="big-signal"><HouseLine/><strong>3 / 3</strong><h3>Haus 受访组均自报有 T25</h3><p>样本仅 3 组，且多为富裕业主；另有一位 Haus 居民因 4.5kW 三相桑拿机产生 T25 升级需求。</p></div>
          <div><Buildings/><strong>3</strong><h3>组提及 T23 与厨房/新公寓</h3><p>一位建筑工人凭施工经验判断新公寓大多会装 T23，这只是他的个人推测，尚未对照法规或图纸验证；另一位受访者提到，家里其实可能有 T23，只是插座被厨房电器挡住，自己一直没注意到。</p></div>
          <div><Info/><strong>3</strong><h3>组对 T15/T25 陌生或误认</h3><p>多位受访者从没见过 T15/T25，甚至误认成德国插座或大型机器专用接口——这更可能是家里确实没装，而不是被遮挡看不见。</p></div>
        </div>
        <article className="electrician-feature">
          <div className="electrician-label"><Lightning/><span>专业访谈 / 电工</span></div>
          <div><h3>真正昂贵的可能不是插座，而是现场施工。</h3><p>电工认为，T25 插座本体安装以及从配电箱引出线路未必困难；实际报价主要受现场条件影响。如果需要穿管、长距离拉线，并新增 RCBO，成本会迅速提高。他提到 RCBO 单项约为 <b>CHF 180</b>。这意味着产品进入家庭前，应先判断配电箱位置、可用管路、线缆距离和保护器件，而不能只看墙上是否有插座。</p></div>
          <div className="electrician-points"><span><b>Wohnung</b>日常主要为 T13</span><span><b>T23</b>可能出现在地下室公用洗衣房</span><span><b>T25</b>较少见，但桑拿等三相设备会创造升级需求</span></div>
        </article>
        <article className="tester-feature">
          <div><span>测试招募结果</span><strong>0 / 4</strong><h3>所有受邀测试者均拒绝免费设备</h3></div>
          <div className="tester-copy"><p>研究中向 3 组拥有三相插座的 Haus 住户，以及俄罗斯电工提出免费提供测试设备并担任 tester，四次邀请全部被拒绝。主要阻力并非设备价格，而是对“阳台光伏 + 插座并网”的理解不足。</p>
            <div className="barrier-list"><span><b>认知有限</b> 能认出光伏板，但不了解阳台光伏系统如何工作</span><span><b>空间顾虑</b> 认为光伏板和设备占地方</span><span><b>安全顾虑</b> 家中有小孩，担心设备与用电安全</span><span><b>原理盲区</b> 不知道电力可以经插座反向送入住宅电路；电工也有同样认知缺口</span></div>
          </div>
        </article>
        <div className="interview-table-wrap">
          <div className="table-toolbar"><h3>11 组访谈记录</h3><button onClick={()=>setExpanded(!expanded)}>{expanded?'收起':'展开全部'} <CaretDown className={expanded?'rotate':''}/></button></div>
          <div className="interview-table">
            {(expanded ? interviews : interviews.slice(0,6)).map(r => <div className="interview-row" key={r[0]}>
              <span className="row-no">{r[0]}</span><b>{r[1]}</b><span>{r[2]}</span><p>{r[3]}</p><em className={`tag tag-${r[4]}`}>{r[4]}</em>
            </div>)}
          </div>
        </div>
      </section>

      <section id="evidence" className="section content-section dark">
        <SectionHead no="03" title="货架给出的是证据，不是巧合" subtitle="RETAIL EVIDENCE" light/>
        <div className="bridge-feature">
          <div className="bridge-copy"><span className="red-label">本批最关键新证据</span><h2>不是一个廉价转接头，<br/>而是一套受保护的配电。</h2><p>CHF 199 的壁挂配电箱将 CEE 16A 5P 400V 输入，转换为 CEE、T25 和 T23 多路输出，并集成 FI 与断路保护。它让“CEE 转 T23”从单个采购访谈，升级为可见的零售需求。</p>
            <ul><li><CheckCircle/>2× CEE 16A 5P 400V</li><li><CheckCircle/>2× T25 16A 5P 400V</li><li><CheckCircle/>2× T23 16A 3P 230V</li></ul></div>
          <button className="image-button bridge-image" onClick={()=>setLightbox(gallery[0])}><img src={`${A}IMG_6395.jpg`} alt="CEE 与瑞士插座混合配电箱"/><MagnifyingGlassPlus className="zoom-icon"/></button>
        </div>
        <article className="purchase-case">
          <div className="purchase-metric"><Storefront/><span>真实采购案例</span><strong>&gt; CHF 1,000</strong><small>电工给出的显微镜电路改造报价</small></div>
          <div className="purchase-story"><h2>一台 T23 显微镜，遇到只有 CEE 16A 的公司现场。</h2><p>采购人员在 BAUHAUS 寻找 CEE 转 T23 方案，但店员对接口和解决方案并不熟悉，只建议继续找电工。采购方已经询价，安装显微镜相关的电路改造费用超过 CHF 1,000。店员未能给出方案后，笔者当场建议了 CHF 199 的混合配电箱，采购方最终照此购买：以 CEE 16A 5P 400V 输入，提供 T23、T25 与 CEE 输出，并集成 FI 与断路保护。</p><div className="purchase-flow"><span>显微镜<br/><b>T23</b></span><ArrowRight/><span>公司现场<br/><b>CEE 16A</b></span><ArrowRight/><span>电工改造<br/><b>&gt; CHF 1,000</b></span><ArrowRight/><span>笔者建议<br/><b>CHF 199</b></span></div></div>
        </article>
        <div className="education-feature">
          <button className="image-button education-image" onClick={()=>setLightbox(gallery.find(g=>g.src==='IMG_6415.jpg'))}><img src={`${A}IMG_6415.jpg`} alt="BAUHAUS 插座扫盲说明牌"/><MagnifyingGlassPlus className="zoom-icon"/></button>
          <div className="education-copy"><span className="red-label">BAUHAUS 门店知识说明</span><h2>一张牌解释四种型号、两种安装方式。</h2>
            <dl>
              <div><dt>型号</dt><dd>T13 = 10A/230V；T23 = 16A/230V；T15 = 10A/400V；T25 = 16A/400V。</dd></div>
              <div><dt>安装</dt><dd>UP（Unterputz）为暗装；AP（Aufputz）为明装。暗装器件可配合明装外壳组成完整的 AP 产品。</dd></div>
              <div><dt>材质</dt><dd>聚碳酸酯、无卤、机械强度高、耐油脂、表面易清洁。</dd></div>
              <div><dt>组合</dt><dd>分离式双插座可并联连接，其中一路还能由独立开关控制，例如用于落地灯。</dd></div>
              <div><dt>外观</dt><dd>设计边框可更换，并有自发光版本，便于在黑暗环境中定位。</dd></div>
            </dl>
          </div>
        </div>
        <div className="gallery-toolbar"><h3>证据档案</h3><div className="filter-row dark-filter"><Funnel/>{[['all','全部'],['bridge','转换'],['cee','CEE'],['tseries','T 系列'],['consumer','消费排插'],['solar','光伏套装']].map(([k,v])=><button key={k} className={galleryFilter===k?'selected':''} onClick={()=>setGalleryFilter(k)}>{v}</button>)}</div></div>
        <div className="gallery-grid">
          {visibleGallery.map((g,i)=><button className="gallery-card" key={g.src} onClick={()=>setLightbox(g)}>
            <div><img src={`${A}${g.src}`} alt={g.title}/><span>{String(i+1).padStart(2,'0')}</span><MagnifyingGlassPlus/></div><h3>{g.title}</h3><b>{g.meta}</b><p>{g.text}</p>
          </button>)}
        </div>
        <div className="asset-audit"><div><strong>50 / 50</strong><span>静态图片已逐张复核</span></div><ul><li>插座、型号与说明 <b>21</b></li><li>开关与插座内芯 <b>8</b></li><li>消费级排插 <b>8</b></li><li>CEE 与专业配电 <b>11</b></li><li>阳台光伏套装 <b>2</b></li></ul></div>
      </section>

      <section id="implications" className="section content-section">
        <SectionHead no="04" title="产品机会在接口之后" subtitle="PRODUCT IMPLICATIONS"/>
        <div className="opportunity-grid">
          <article className="priority"><span>优先验证</span><HouseLine/><h3>Haus（独立/联排住宅）的工作间与车库</h3><p>比 Wohnung（公寓）更可能同时满足三相接口、可达空间和设备使用场景。</p><strong>目标场景 01</strong></article>
          <article><span>接口策略</span><Lightning/><h3>CEE 16A 5P + T15 + T25</h3><p>不只押注单一接口；优先评估双接口或经认证的受保护适配模块。</p><strong>目标场景 02</strong></article>
          <article><span>销售流程</span><Camera/><h3>用照片确认，而不是口头询问</h3><p>让用户拍摄厨房后方、车库、地下室和工作间，降低误认与遮挡偏差。</p><strong>目标场景 03</strong></article>
        </div>
        <div className="compliance-band">
          <ShieldWarning/><div><span>合规边界</span><h2>“有三相插座” ≠ “储能可以即插即用”</h2><p>物理接口只回答能否连接，不回答并网、双向功率流、防孤岛、RCD、过流保护和安装资质。ESTI 的公开说明对自由插接的 Plug-&-Play PV 设有 600W 等条件；三相家庭储能通常远高于这一量级，不能直接沿用“即插即用”承诺。</p></div>
        </div>
        <div className="solar-observation">
          <div><span>零售现场记录</span><h2>BAUHAUS 已销售约 CHF 399 的阳台光伏 + 微逆变器套装。</h2></div>
          <p>现场记录显示，该套装的交流侧采用普通瑞士家用 T12/T13 规格插头，而非三相接口。这说明当前大众化阳台光伏产品仍围绕 230V 家用插座设计；T25/CEE 更可能对应更高功率、专业安装或特定设备场景。</p>
        </div>
        <div className="solar-photos">
          <button className="image-button solar-photo" onClick={()=>setLightbox(gallery.find(g=>g.src==='IMG_6339.jpg'))} aria-label="放大阳台光伏套装货架全景">
            <img src={`${A}IMG_6339.jpg`} alt="BAUHAUS 阳台光伏套装货架全景"/>
            <MagnifyingGlassPlus className="zoom-icon"/>
          </button>
          <button className="image-button solar-photo" onClick={()=>setLightbox(gallery.find(g=>g.src==='IMG_6341.jpg'))} aria-label="放大微逆变器插头特写">
            <img src={`${A}IMG_6341.jpg`} alt="光伏微逆变器交流侧家用插头特写"/>
            <MagnifyingGlassPlus className="zoom-icon"/>
          </button>
        </div>
      </section>

      <section id="limits" className="section content-section limits">
        <SectionHead no="05" title="下一轮要把信号变成证据" subtitle="LIMITS & NEXT STEPS"/>
        <div className="limits-grid">
          <div><span>01</span><h3>照片核验</h3><p>拍摄厨房固定电器后方、洗衣房、地下室、车库与 Werkstatt，并记录住宅年代。</p></div>
          <div><span>02</span><h3>分层 Haus（独立/联排住宅）样本</h3><p>按独栋/联排、建成年代、是否有工作间或车库分层，再讨论比例。</p></div>
          <div><span>03</span><h3>专业渠道访谈</h3><p>访问电工、物业、厨房安装商，核验 T23/T25 的常见回路与改造成本。</p></div>
          <div><span>04</span><h3>转换需求</h3><p>围绕 CEE→T23/T25 设备验证负载、计量、相序、漏保与功率限制。</p></div>
          <div><span>05</span><h3>建立合规清单</h3><p>核对 NIV/NIN 2025、储能逆变器、防孤岛、申报和双向功率要求。</p></div>
          <div><span>06</span><h3>分开测量兴趣</h3><p>阳台光伏兴趣与插座拥有是两个变量，不应相互替代。</p></div>
        </div>
        <div className="sources">
          <h3>官方来源</h3>
          <a href="https://www.esti.admin.ch/inhalte/Info_SN_441011_de-fr-it-en.pdf" target="_blank" rel="noreferrer"><FileText/>ESTI · 瑞士插头系统 SN 441011 <ArrowRight/></a>
          <a href="https://www.electrosuisse.ch/de/neue-steckernorm-sn-441011/" target="_blank" rel="noreferrer"><FileText/>Electrosuisse · 新插头标准 <ArrowRight/></a>
          <a href="https://www.esti.admin.ch/inhalte/pdf/MUB/Deutsch/Mitteilungen/2014_2013/2014-07_plug-play_d.pdf" target="_blank" rel="noreferrer"><FileText/>ESTI · Plug-&-Play PV 说明 <ArrowRight/></a>
        </div>
      </section>

      <footer><div className="brand-mark">+</div><p>瑞士 T15 / T25 三相插座市场调研<br/><span>实地调研 · 2026 年 7 月 · 静态资料</span></p><button onClick={()=>jump('overview')}>返回顶部 <ArrowDown className="up"/></button></footer>
    </main>

    {lightbox && <div className="lightbox" role="dialog" aria-modal="true" aria-label="图片详情" onClick={()=>setLightbox(null)}>
      <button className="lightbox-close" onClick={()=>setLightbox(null)} aria-label="关闭"><X/></button>
      <div className="lightbox-inner" onClick={e=>e.stopPropagation()}><img src={`${A}${lightbox.src}`} alt={lightbox.title}/><div><span>FIELD EVIDENCE</span><h2>{lightbox.title}</h2><b>{lightbox.meta}</b><p>{lightbox.text}</p></div></div>
    </div>}
  </div>;
}

function SectionHead({no,title,subtitle,light=false}) {
  return <header className={`section-head ${light?'light':''}`}><div className="section-no">{no}</div><h2>{title}</h2><span>{subtitle}</span></header>
}

export { App };
