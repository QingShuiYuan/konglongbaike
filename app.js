(function(){
  const $ = (sel, ctx=document) => ctx.querySelector(sel);
  const $$ = (sel, ctx=document) => Array.from(ctx.querySelectorAll(sel));

  // Header favorite toggle
  const favBtn = $('#favBtn');
  if (favBtn) {
    const saved = localStorage.getItem('dino:fav') === '1';
    favBtn.setAttribute('aria-pressed', saved ? 'true' : 'false');
    favBtn.addEventListener('click', () => {
      const pressed = favBtn.getAttribute('aria-pressed') === 'true';
      favBtn.setAttribute('aria-pressed', pressed ? 'false' : 'true');
      localStorage.setItem('dino:fav', pressed ? '0' : '1');
    });
  }

  // Back to top
  const backBtn = $('#backToTop');
  if (backBtn) {
    backBtn.addEventListener('click', () => window.scrollTo({top:0, behavior:'smooth'}));
  }

  // Footer year
  const yearSpan = $('#year');
  if (yearSpan) yearSpan.textContent = new Date().getFullYear();

  // Carousel
  const carousel = $('.carousel');
  if (carousel) {
    const slidesWrap = $('.slides', carousel);
    // Rebuild slides from data.js if available
    if (window.DINOSAURS && slidesWrap && slidesWrap.children.length === 0) {
      const featured = window.DINOSAURS.filter(d=> ['trex','triceratops','stegosaurus','diplodocus','pteranodon'].includes(d.slug));
      slidesWrap.innerHTML = featured.map(d=> `<article class="slide" data-name="${d.cn}" data-sci="${d.sci}" style="--bg:url('${d.img}')"></article>`).join('');
    }

    // Update slides with base64 images if available
    if (window.BASE64_IMAGES) {
      const slides = $$('.slide', slidesWrap);
      slides.forEach(slide => {
        const dinoKey = slide.dataset.img;
        if (window.BASE64_IMAGES[dinoKey]) {
          slide.style.setProperty('--bg', `url('${window.BASE64_IMAGES[dinoKey]}')`);
        }
      });
    }
    const slides = $$('.slide', slidesWrap);
    const dots = $$('.dot', carousel);
    const prev = $('.arrow.left', carousel);
    const next = $('.arrow.right', carousel);
    const currentCn = $('.species-bar .current .cn', carousel);
    const currentEn = $('.species-bar .current .en', carousel);
    const siblings = $('.species-bar .siblings', carousel);
    let idx = 0;
    let timer;
    const interval = Number(carousel.dataset.interval || 8000); // 8秒切换，更慢

    function updateUI(target){
      idx = (target + slides.length) % slides.length;
      slidesWrap.style.transform = `translateX(-${idx * 100}%)`;
      dots.forEach((d,i)=> d.setAttribute('aria-selected', i===idx ? 'true':'false'));
      const slide = slides[idx];
      const name = slide.getAttribute('data-name') || '';
      const sci = slide.getAttribute('data-sci') || '';
      currentCn.textContent = `${name} ${sci}`;
      currentEn.textContent = '';
      // update siblings per spec mapping - 使用完整映射表
      const map = {
        '霸王龙':[{t:'异特龙（侏罗纪肉食）', q:'allosaurus'},{t:'南方巨兽龙（白垩纪肉食）', q:'giganotosaurus'},{t:'沧龙（白垩纪水生肉食）', q:'mosasaurus'}],
        '异特龙':[{t:'霸王龙（白垩纪肉食）', q:'trex'},{t:'南方巨兽龙（白垩纪肉食）', q:'giganotosaurus'},{t:'沧龙（白垩纪水生肉食）', q:'mosasaurus'}],
        '南方巨兽龙':[{t:'霸王龙（白垩纪肉食）', q:'trex'},{t:'异特龙（侏罗纪肉食）', q:'allosaurus'},{t:'沧龙（白垩纪水生肉食）', q:'mosasaurus'}],
        '沧龙':[{t:'霸王龙（白垩纪肉食）', q:'trex'},{t:'异特龙（侏罗纪肉食）', q:'allosaurus'},{t:'南方巨兽龙（白垩纪肉食）', q:'giganotosaurus'}],
        '三角龙':[{t:'埃德蒙顿龙（白垩纪植食）', q:'edmontosaurus'},{t:'甲龙（白垩纪植食）', q:'ankylosaurus'},{t:'尖角龙（白垩纪植食）', q:'styracosaurus'}],
        '甲龙':[{t:'三角龙（白垩纪植食）', q:'triceratops'},{t:'埃德蒙顿龙（白垩纪植食）', q:'edmontosaurus'},{t:'尖角龙（白垩纪植食）', q:'styracosaurus'}],
        '埃德蒙顿龙':[{t:'三角龙（白垩纪植食）', q:'triceratops'},{t:'甲龙（白垩纪植食）', q:'ankylosaurus'},{t:'尖角龙（白垩纪植食）', q:'styracosaurus'}],
        '尖角龙':[{t:'三角龙（白垩纪植食）', q:'triceratops'},{t:'甲龙（白垩纪植食）', q:'ankylosaurus'},{t:'埃德蒙顿龙（白垩纪植食）', q:'edmontosaurus'}],
        '腕龙':[{t:'马门溪龙（侏罗纪植食）', q:'mamenchisaurus'},{t:'梁龙（侏罗纪植食）', q:'diplodocus'},{t:'泰坦巨龙（白垩纪植食）', q:'titanosaurus'}],
        '马门溪龙':[{t:'腕龙（侏罗纪植食）', q:'brachiosaurus'},{t:'梁龙（侏罗纪植食）', q:'diplodocus'},{t:'泰坦巨龙（白垩纪植食）', q:'titanosaurus'}],
        '梁龙':[{t:'马门溪龙（侏罗纪植食）', q:'mamenchisaurus'},{t:'腕龙（侏罗纪植食）', q:'brachiosaurus'},{t:'泰坦巨龙（白垩纪植食）', q:'titanosaurus'}],
        '泰坦巨龙':[{t:'马门溪龙（侏罗纪植食）', q:'mamenchisaurus'},{t:'腕龙（侏罗纪植食）', q:'brachiosaurus'},{t:'梁龙（侏罗纪植食）', q:'diplodocus'}],
        '剑龙':[{t:'沱江龙（侏罗纪植食）', q:'tuojiangosaurus'},{t:'肯氏龙（侏罗纪植食）', q:'kentrosaurus'},{t:'华阳龙（侏罗纪植食）', q:'huayangosaurus'}],
        '沱江龙':[{t:'剑龙（侏罗纪植食）', q:'stegosaurus'},{t:'肯氏龙（侏罗纪植食）', q:'kentrosaurus'},{t:'华阳龙（侏罗纪植食）', q:'huayangosaurus'}],
        '肯氏龙':[{t:'剑龙（侏罗纪植食）', q:'stegosaurus'},{t:'沱江龙（侏罗纪植食）', q:'tuojiangosaurus'},{t:'华阳龙（侏罗纪植食）', q:'huayangosaurus'}],
        '华阳龙':[{t:'剑龙（侏罗纪植食）', q:'stegosaurus'},{t:'沱江龙（侏罗纪植食）', q:'tuojiangosaurus'},{t:'肯氏龙（侏罗纪植食）', q:'kentrosaurus'}],
        '翼龙':[{t:'无齿翼龙（白垩纪飞行）', q:'pteranodon'},{t:'喙嘴龙（侏罗纪飞行）', q:'rhamphorhynchus'},{t:'风神翼龙（白垩纪飞行）', q:'quetzalcoatlus'}],
        '无齿翼龙':[{t:'翼龙（侏罗纪飞行）', q:'pterodactylus'},{t:'喙嘴龙（侏罗纪飞行）', q:'rhamphorhynchus'},{t:'风神翼龙（白垩纪飞行）', q:'quetzalcoatlus'}],
        '喙嘴龙':[{t:'翼龙（侏罗纪飞行）', q:'pterodactylus'},{t:'无齿翼龙（白垩纪飞行）', q:'pteranodon'},{t:'风神翼龙（白垩纪飞行）', q:'quetzalcoatlus'}],
        '风神翼龙':[{t:'翼龙（侏罗纪飞行）', q:'pterodactylus'},{t:'无齿翼龙（白垩纪飞行）', q:'pteranodon'},{t:'喙嘴龙（侏罗纪飞行）', q:'rhamphorhynchus'}]
      };
      const list = map[name] || [];
      siblings.innerHTML = list.map(s=>`<button class="sibling-btn" data-slug="${s.q}">${s.t}</button>`).join('');
    }

    function play(){ timer = setInterval(()=> updateUI(idx+1), interval); }
    function stop(){ clearInterval(timer); }

    // 鼠标悬停暂停轮播 - 已禁用自动轮播
    // carousel.addEventListener('mouseenter', stop);
    // carousel.addEventListener('mouseleave', play);

    dots.forEach((d,i)=> d.addEventListener('click', ()=>{ stop(); updateUI(i); /* play(); */ }));
    if (prev) prev.addEventListener('click', ()=>{ stop(); updateUI(idx-1); /* play(); */ });
    if (next) next.addEventListener('click', ()=>{ stop(); updateUI(idx+1); /* play(); */ });
    // 点击关联种类按钮切换轮播 - 使用事件委托
    carousel.addEventListener('click', (e)=>{
      const btn = e.target.closest('.sibling-btn');
      if (!btn) return;
      const slug = btn.dataset.slug;
      // 查找对应的恐龙数据
      const dino = window.DINOSAURS ? window.DINOSAURS.find(d=>d.slug===slug) : null;
      if (dino) {
        // 更新当前显示的信息
        currentCn.textContent = `${dino.cn} ${dino.sci}`;
        currentEn.textContent = '';
        // 更新图片
        const currentSlide = slides[idx];
        currentSlide.style.setProperty('--bg', `url('${dino.img}')`);
        currentSlide.setAttribute('data-name', dino.cn);
        currentSlide.setAttribute('data-sci', dino.sci);
        // 更新关联种类 - 使用完整映射表
        const map = {
          '霸王龙':[{t:'异特龙（侏罗纪肉食）', q:'allosaurus'},{t:'南方巨兽龙（白垩纪肉食）', q:'giganotosaurus'},{t:'沧龙（白垩纪水生肉食）', q:'mosasaurus'}],
          '异特龙':[{t:'霸王龙（白垩纪肉食）', q:'trex'},{t:'南方巨兽龙（白垩纪肉食）', q:'giganotosaurus'},{t:'沧龙（白垩纪水生肉食）', q:'mosasaurus'}],
          '南方巨兽龙':[{t:'霸王龙（白垩纪肉食）', q:'trex'},{t:'异特龙（侏罗纪肉食）', q:'allosaurus'},{t:'沧龙（白垩纪水生肉食）', q:'mosasaurus'}],
          '沧龙':[{t:'霸王龙（白垩纪肉食）', q:'trex'},{t:'异特龙（侏罗纪肉食）', q:'allosaurus'},{t:'南方巨兽龙（白垩纪肉食）', q:'giganotosaurus'}],
          '三角龙':[{t:'埃德蒙顿龙（白垩纪植食）', q:'edmontosaurus'},{t:'甲龙（白垩纪植食）', q:'ankylosaurus'},{t:'尖角龙（白垩纪植食）', q:'styracosaurus'}],
          '甲龙':[{t:'三角龙（白垩纪植食）', q:'triceratops'},{t:'埃德蒙顿龙（白垩纪植食）', q:'edmontosaurus'},{t:'尖角龙（白垩纪植食）', q:'styracosaurus'}],
          '埃德蒙顿龙':[{t:'三角龙（白垩纪植食）', q:'triceratops'},{t:'甲龙（白垩纪植食）', q:'ankylosaurus'},{t:'尖角龙（白垩纪植食）', q:'styracosaurus'}],
          '尖角龙':[{t:'三角龙（白垩纪植食）', q:'triceratops'},{t:'甲龙（白垩纪植食）', q:'ankylosaurus'},{t:'埃德蒙顿龙（白垩纪植食）', q:'edmontosaurus'}],
          '腕龙':[{t:'马门溪龙（侏罗纪植食）', q:'mamenchisaurus'},{t:'梁龙（侏罗纪植食）', q:'diplodocus'},{t:'泰坦巨龙（白垩纪植食）', q:'titanosaurus'}],
          '马门溪龙':[{t:'腕龙（侏罗纪植食）', q:'brachiosaurus'},{t:'梁龙（侏罗纪植食）', q:'diplodocus'},{t:'泰坦巨龙（白垩纪植食）', q:'titanosaurus'}],
          '梁龙':[{t:'马门溪龙（侏罗纪植食）', q:'mamenchisaurus'},{t:'腕龙（侏罗纪植食）', q:'brachiosaurus'},{t:'泰坦巨龙（白垩纪植食）', q:'titanosaurus'}],
          '泰坦巨龙':[{t:'马门溪龙（侏罗纪植食）', q:'mamenchisaurus'},{t:'腕龙（侏罗纪植食）', q:'brachiosaurus'},{t:'梁龙（侏罗纪植食）', q:'diplodocus'}],
          '剑龙':[{t:'沱江龙（侏罗纪植食）', q:'tuojiangosaurus'},{t:'肯氏龙（侏罗纪植食）', q:'kentrosaurus'},{t:'华阳龙（侏罗纪植食）', q:'huayangosaurus'}],
          '沱江龙':[{t:'剑龙（侏罗纪植食）', q:'stegosaurus'},{t:'肯氏龙（侏罗纪植食）', q:'kentrosaurus'},{t:'华阳龙（侏罗纪植食）', q:'huayangosaurus'}],
          '肯氏龙':[{t:'剑龙（侏罗纪植食）', q:'stegosaurus'},{t:'沱江龙（侏罗纪植食）', q:'tuojiangosaurus'},{t:'华阳龙（侏罗纪植食）', q:'huayangosaurus'}],
          '华阳龙':[{t:'剑龙（侏罗纪植食）', q:'stegosaurus'},{t:'沱江龙（侏罗纪植食）', q:'tuojiangosaurus'},{t:'肯氏龙（侏罗纪植食）', q:'kentrosaurus'}],
          '翼龙':[{t:'无齿翼龙（白垩纪飞行）', q:'pteranodon'},{t:'喙嘴龙（侏罗纪飞行）', q:'rhamphorhynchus'},{t:'风神翼龙（白垩纪飞行）', q:'quetzalcoatlus'}],
          '无齿翼龙':[{t:'翼龙（侏罗纪飞行）', q:'pterodactylus'},{t:'喙嘴龙（侏罗纪飞行）', q:'rhamphorhynchus'},{t:'风神翼龙（白垩纪飞行）', q:'quetzalcoatlus'}],
          '喙嘴龙':[{t:'翼龙（侏罗纪飞行）', q:'pterodactylus'},{t:'无齿翼龙（白垩纪飞行）', q:'pteranodon'},{t:'风神翼龙（白垩纪飞行）', q:'quetzalcoatlus'}],
          '风神翼龙':[{t:'翼龙（侏罗纪飞行）', q:'pterodactylus'},{t:'无齿翼龙（白垩纪飞行）', q:'pteranodon'},{t:'喙嘴龙（侏罗纪飞行）', q:'rhamphorhynchus'}]
        };
        const list = map[dino.cn] || [];
        siblings.innerHTML = list.map(s=>`<button class="sibling-btn" data-slug="${s.q}">${s.t}</button>`).join('');
        stop(); // play(); // 停止自动轮播
      }
    });

    // 确保每次页面加载都正确初始化
    updateUI(0);
    // play(); // 停止自动轮播
    
    // 监听页面可见性变化，确保从其他页面返回时重新初始化
    document.addEventListener('visibilitychange', ()=>{
      if (!document.hidden) {
        updateUI(idx);
        // play(); // 停止自动轮播
      }
    });
  }

  // Atlas tabs on homepage
  (function(){
    const tabs = $$('.tabs .tab', $('#atlas'));
    const panels = $$('.panel-grid', $('#atlas'));
    if (!tabs.length || !panels.length) return;
    const params = new URLSearchParams(location.search);
    let current = params.get('cat') || 'carnivore';
    function activate(cat){
      current = cat;
      tabs.forEach(t=> t.setAttribute('aria-selected', t.dataset.cat===cat ? 'true':'false'));
      panels.forEach(p=> p.hidden = p.dataset.cat !== cat);
      const url = new URL(location.href);
      url.searchParams.set('cat', cat);
      history.replaceState(null,'', url);
    }
    tabs.forEach(t=> t.addEventListener('click', ()=> activate(t.dataset.cat)));
    activate(current);
  })();

  // Search UX & AI Assistant
  const searchInput = $('#searchInput');
  const aiChat = $('#aiChat');
  const aiInput = $('#aiInput');
  const aiMessages = $('#aiMessages');
  const sendAiMessage = $('#sendAiMessage');
  const closeAiChat = $('#closeAiChat');
  const searchMode = $('#searchMode');
  const aiMode = $('#aiMode');
  const aiSendBtn = $('#aiSend');
  let currentMode = 'search';

  // 模式切换
  function switchMode(mode) {
    currentMode = mode;
    if (mode === 'ai') {
      searchMode.classList.remove('active');
      aiMode.classList.add('active');
      searchInput.style.display = 'none';
      aiSendBtn.style.display = 'flex';
      aiInput.placeholder = '问我关于恐龙的问题...';
      aiChat.style.display = 'flex';
    } else {
      searchMode.classList.add('active');
      aiMode.classList.remove('active');
      searchInput.style.display = 'block';
      aiSendBtn.style.display = 'none';
      aiInput.placeholder = '搜索恐龙学名/特征/发现地';
      aiChat.style.display = 'none';
    }
  }

  searchMode?.addEventListener('click', () => switchMode('search'));
  aiMode?.addEventListener('click', () => switchMode('ai'));
  closeAiChat?.addEventListener('click', () => switchMode('search'));

  // AI回答逻辑
  function getAiResponse(question) {
    const q = question.toLowerCase().trim();

    // 检查常见问题 - 直接匹配
    if (window.DINO_QA && window.DINO_QA[q]) {
      return window.DINO_QA[q];
    }

    // 检查恐龙基础知识 - 直接匹配
    if (window.DINO_KNOWLEDGE?.basics && window.DINO_KNOWLEDGE.basics[q]) {
      return window.DINO_KNOWLEDGE.basics[q];
    }

    // 检查肉食恐龙 - 直接匹配
    if (window.DINO_KNOWLEDGE?.carnivores && window.DINO_KNOWLEDGE.carnivores[q]) {
      return window.DINO_KNOWLEDGE.carnivores[q];
    }

    // 检查植食恐龙 - 直接匹配
    if (window.DINO_KNOWLEDGE?.herbivores && window.DINO_KNOWLEDGE.herbivores[q]) {
      return window.DINO_KNOWLEDGE.herbivores[q];
    }

    // 检查飞行类恐龙 - 直接匹配
    if (window.DINO_KNOWLEDGE?.flyers && window.DINO_KNOWLEDGE.flyers[q]) {
      return window.DINO_KNOWLEDGE.flyers[q];
    }

    // 检查其他恐龙 - 直接匹配
    if (window.DINO_KNOWLEDGE?.others && window.DINO_KNOWLEDGE.others[q]) {
      return window.DINO_KNOWLEDGE.others[q];
    }

    // 模糊匹配 - 检查是否包含恐龙名称或关键词
    const allDinos = window.DINOSAURS || [];
    const matchingDino = allDinos.find(d =>
      d.cn.toLowerCase().includes(q) ||
      d.sci.toLowerCase().includes(q) ||
      q.includes(d.cn.toLowerCase()) ||
      q.includes(d.sci.toLowerCase())
    );

    if (matchingDino && matchingDino.description) {
      return `${matchingDino.cn}（${matchingDino.sci}）是${matchingDino.era}的${matchingDino.niche}恐龙。${matchingDino.description}`;
    }

    // 关键词搜索 - 在所有知识库中搜索包含关键词的内容
    const allKnowledge = {
      ...window.DINO_KNOWLEDGE?.basics,
      ...window.DINO_KNOWLEDGE?.carnivores,
      ...window.DINO_KNOWLEDGE?.herbivores,
      ...window.DINO_KNOWLEDGE?.flyers,
      ...window.DINO_KNOWLEDGE?.others,
      ...window.DINO_QA
    };

    const keywordMatches = Object.entries(allKnowledge).filter(([key, value]) =>
      key.includes(q) || value.toLowerCase().includes(q)
    );

    if (keywordMatches.length > 0) {
      const [key, value] = keywordMatches[0];
      return `关于"${question}"，我找到了相关信息：${value}`;
    }

    // 检查是否是恐龙名称的变体或昵称
    const dinoAliases = {
      "tyrannosaurus": "霸王龙",
      "t-rex": "霸王龙",
      "rex": "霸王龙",
      "triceratops": "三角龙",
      "tricera": "三角龙",
      "stego": "剑龙",
      "stegosaurus": "剑龙",
      "brachio": "腕龙",
      "brachiosaurus": "腕龙",
      "diplodocus": "梁龙",
      "diplo": "梁龙",
      "pterodactyl": "翼龙",
      "pteranodon": "无齿翼龙",
      "ptero": "翼龙"
    };

    if (dinoAliases[q]) {
      const alias = dinoAliases[q];
      if (window.DINO_KNOWLEDGE?.carnivores?.[alias]) {
        return `${alias}：${window.DINO_KNOWLEDGE.carnivores[alias]}`;
      } else if (window.DINO_KNOWLEDGE?.herbivores?.[alias]) {
        return `${alias}：${window.DINO_KNOWLEDGE.herbivores[alias]}`;
      } else if (window.DINO_KNOWLEDGE?.flyers?.[alias]) {
        return `${alias}：${window.DINO_KNOWLEDGE.flyers[alias]}`;
      }
    }

    // 检查是否是分类相关问题
    const categoryQuestions = {
      "肉食": "肉食恐龙包括霸王龙、异特龙、南方巨兽龙、棘龙、食肉牛龙、虚骨龙、伶盗龙、恐爪龙、驰龙、伤齿龙、窃蛋龙、始祖鸟、秀颌龙、马拉龙、鲨齿龙等。",
      "植食": "植食恐龙包括三角龙、甲龙、腕龙、梁龙、剑龙、副栉龙、鸭嘴龙、肿头龙、原角龙、戟龙、盘龙、雷龙、马门溪龙、迷惑龙、丰神龙、华阳龙、开角龙、狼鳍鱼龙、圆顶龙等。",
      "飞行": "飞行类恐龙包括翼龙、无齿翼龙、风神翼龙、喙嘴龙、滑翔龙、盘古翼龙、夜翼龙、朝阳翼龙、鹦鹉嘴龙、神龙翼龙、古神翼龙、巨型翼龙、北方翼龙、欧洲翼龙、东方翼龙等。",
      "海洋": "海洋爬行动物包括鱼龙、蛇颈龙、沧龙、狼鳍鱼龙等。",
      "小型": "小型恐龙包括虚骨龙、伶盗龙、伤齿龙、窃蛋龙、开角龙、盘古翼龙、鹦鹉嘴龙、薄板龙、异齿龙、始盗龙、瓜巴龙等。",
      "大型": "大型恐龙包括霸王龙、南方巨兽龙、棘龙、腕龙、梁龙、马门溪龙、迷惑龙、鲨齿龙、雷龙、阿根廷龙等。",
      "中国": "中国恐龙包括华阳龙、中国龙、黄河巨龙、永川龙、和平永川龙、巨型永川龙、彩虹龙、马门溪龙、丰神龙等。",
      "快速": "最快的恐龙包括秀颌龙（Gallimimus，60-70km/h）、伤齿龙（Troodon）和虚骨龙（Coelophysis）。",
      "聪明": "最聪明的恐龙包括伤齿龙（Troodon，脑容量最大）、伶盗龙（Velociraptor）和恐爪龙（Deinonychus）。",
      "有角": "有角的恐龙包括三角龙、原角龙、开角龙、角鼻龙等角龙类恐龙。",
      "有甲": "有甲的恐龙包括甲龙、多棘龙、剑龙类、华阳龙等。",
      "有刺": "有刺的恐龙包括剑龙、戟龙、巨型永川龙等。",
      "有帆": "有帆的恐龙包括棘龙（Spinosaurus）和秀颌龙（Ouranosaurus）。",
      "有冠": "有冠的恐龙包括副栉龙、窃蛋龙、夜翼龙、朝阳翼龙、神龙翼龙等。"
    };

    for (const [keyword, answer] of Object.entries(categoryQuestions)) {
      if (q.includes(keyword)) {
        return answer;
      }
    }

    // 默认回答 - 提供更多帮助
    return `关于"${question}"，我需要更多信息才能给出准确回答。建议您：

1. **询问具体恐龙名称**：如"霸王龙"、"三角龙"、"翼龙"、"棘龙"等
2. **询问恐龙特征**：如"有角的恐龙"、"最快的恐龙"、"最大的恐龙"
3. **询问恐龙分类**：如"肉食恐龙"、"植食恐龙"、"飞行恐龙"
4. **询问恐龙知识**：如"恐龙为什么灭绝"、"恐龙有多大"、"恐龙有羽毛吗"
5. **询问恐龙行为**：如"恐龙的智商"、"恐龙的奔跑速度"、"恐龙的群居性"

我已经掌握了超过80种恐龙的详细信息，以及数百个恐龙相关问题的答案。您可以尝试用更具体的关键词来提问！`;
  }

  // 发送AI消息
  function sendAiMsg() {
    const question = aiInput.value.trim();
    if (!question) return;

    // 添加用户消息
    const userMsg = document.createElement('div');
    userMsg.className = 'ai-message';
    userMsg.innerHTML = `
      <div class="ai-avatar">👤</div>
      <div class="ai-content">
        <p>${question}</p>
      </div>
    `;
    aiMessages.appendChild(userMsg);

    // 清空输入框
    aiInput.value = '';

    // 获取AI回答
    const answer = getAiResponse(question);

    // 添加AI回答
    setTimeout(() => {
      const aiMsg = document.createElement('div');
      aiMsg.className = 'ai-message';
      aiMsg.innerHTML = `
        <div class="ai-avatar">🤖</div>
        <div class="ai-content">
          <p>${answer}</p>
        </div>
      `;
      aiMessages.appendChild(aiMsg);

      // 滚动到底部
      aiMessages.scrollTop = aiMessages.scrollHeight;
    }, 500);
  }

  // 事件监听
  sendAiMessage?.addEventListener('click', sendAiMsg);
  aiInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      sendAiMsg();
    }
  });

  if (searchInput){
    searchInput.addEventListener('focus', ()=> searchInput.parentElement.classList.add('focus'));
    searchInput.addEventListener('blur', ()=> searchInput.parentElement.classList.remove('focus'));
    searchInput.addEventListener('keydown', (e)=>{
      if (e.key === 'Enter') {
        const q = searchInput.value.trim();
        if (q) {
          window.location.href = `detail.html?query=${encodeURIComponent(q)}`;
        }
      }
    });
  }

  // Index: render NEWS lists and filters if present
  if (window.NEWS) {
    const fossilBody = document.getElementById('fossilBody');
    const regionSel = document.getElementById('filterRegion');
    const eraSel = document.getElementById('filterEra');
    const newsBody = document.getElementById('newsBody');

    // 分离化石发现和科研动态
    const fossils = window.NEWS.filter(n => n.title.includes('发现') || n.title.includes('化石'));
    const research = window.NEWS.filter(n => !n.title.includes('发现') && !n.title.includes('化石'));

    function renderFossils(){
      if (!fossilBody) return;
      const region = regionSel ? regionSel.value : '';
      const era = eraSel ? eraSel.value : '';
      const list = fossils.filter(n=> (!region||n.region===region) && (!era||n.era===era));
      fossilBody.innerHTML = list.map(n=> `
        <div class="news-item">
          <time>${n.date}</time>
          <h4>${n.title}</h4>
          <p>${n.summary}</p>
        </div>
      `).join('');
    }
    function renderNews(){
      if (!newsBody) return;
      newsBody.innerHTML = research.map(n=> `
        <div class="news-item">
          <time>${n.date}</time>
          <h4>${n.title}</h4>
          <p>${n.summary}</p>
        </div>
      `).join('');
    }
    if (regionSel) regionSel.addEventListener('change', renderFossils);
    if (eraSel) eraSel.addEventListener('change', renderFossils);
    renderFossils();
    renderNews();
  }

  // 强制重新生成关联按钮的函数
  function regenerateSiblingButtons() {
    const carousel = $('.carousel');
    if (!carousel) return;
    
    const currentCn = $('.species-bar .current .cn', carousel);
    const siblings = $('.species-bar .siblings', carousel);
    
    if (currentCn && siblings) {
      const currentText = currentCn.textContent || '';
      let currentDino = '霸王龙'; // 默认
      
      // 从显示文本中提取恐龙名称 - 支持所有恐龙
      if (currentText.includes('异特龙')) currentDino = '异特龙';
      else if (currentText.includes('南方巨兽龙')) currentDino = '南方巨兽龙';
      else if (currentText.includes('沧龙')) currentDino = '沧龙';
      else if (currentText.includes('三角龙')) currentDino = '三角龙';
      else if (currentText.includes('甲龙')) currentDino = '甲龙';
      else if (currentText.includes('腕龙')) currentDino = '腕龙';
      else if (currentText.includes('剑龙')) currentDino = '剑龙';
      else if (currentText.includes('翼龙')) currentDino = '翼龙';
      else if (currentText.includes('埃德蒙顿龙')) currentDino = '埃德蒙顿龙';
      else if (currentText.includes('尖角龙')) currentDino = '尖角龙';
      else if (currentText.includes('马门溪龙')) currentDino = '马门溪龙';
      else if (currentText.includes('梁龙')) currentDino = '梁龙';
      else if (currentText.includes('泰坦巨龙')) currentDino = '泰坦巨龙';
      else if (currentText.includes('沱江龙')) currentDino = '沱江龙';
      else if (currentText.includes('肯氏龙')) currentDino = '肯氏龙';
      else if (currentText.includes('华阳龙')) currentDino = '华阳龙';
      else if (currentText.includes('无齿翼龙')) currentDino = '无齿翼龙';
      else if (currentText.includes('喙嘴龙')) currentDino = '喙嘴龙';
      else if (currentText.includes('风神翼龙')) currentDino = '风神翼龙';
      
      // 重新生成按钮 - 完整映射
      const map = {
        '霸王龙':[{t:'异特龙（侏罗纪肉食）', q:'allosaurus'},{t:'南方巨兽龙（白垩纪肉食）', q:'giganotosaurus'},{t:'沧龙（白垩纪水生肉食）', q:'mosasaurus'}],
        '异特龙':[{t:'霸王龙（白垩纪肉食）', q:'trex'},{t:'南方巨兽龙（白垩纪肉食）', q:'giganotosaurus'},{t:'沧龙（白垩纪水生肉食）', q:'mosasaurus'}],
        '南方巨兽龙':[{t:'霸王龙（白垩纪肉食）', q:'trex'},{t:'异特龙（侏罗纪肉食）', q:'allosaurus'},{t:'沧龙（白垩纪水生肉食）', q:'mosasaurus'}],
        '沧龙':[{t:'霸王龙（白垩纪肉食）', q:'trex'},{t:'异特龙（侏罗纪肉食）', q:'allosaurus'},{t:'南方巨兽龙（白垩纪肉食）', q:'giganotosaurus'}],
        '三角龙':[{t:'埃德蒙顿龙（白垩纪植食）', q:'edmontosaurus'},{t:'甲龙（白垩纪植食）', q:'ankylosaurus'},{t:'尖角龙（白垩纪植食）', q:'styracosaurus'}],
        '甲龙':[{t:'三角龙（白垩纪植食）', q:'triceratops'},{t:'埃德蒙顿龙（白垩纪植食）', q:'edmontosaurus'},{t:'尖角龙（白垩纪植食）', q:'styracosaurus'}],
        '埃德蒙顿龙':[{t:'三角龙（白垩纪植食）', q:'triceratops'},{t:'甲龙（白垩纪植食）', q:'ankylosaurus'},{t:'尖角龙（白垩纪植食）', q:'styracosaurus'}],
        '尖角龙':[{t:'三角龙（白垩纪植食）', q:'triceratops'},{t:'甲龙（白垩纪植食）', q:'ankylosaurus'},{t:'埃德蒙顿龙（白垩纪植食）', q:'edmontosaurus'}],
        '腕龙':[{t:'马门溪龙（侏罗纪植食）', q:'mamenchisaurus'},{t:'梁龙（侏罗纪植食）', q:'diplodocus'},{t:'泰坦巨龙（白垩纪植食）', q:'titanosaurus'}],
        '马门溪龙':[{t:'腕龙（侏罗纪植食）', q:'brachiosaurus'},{t:'梁龙（侏罗纪植食）', q:'diplodocus'},{t:'泰坦巨龙（白垩纪植食）', q:'titanosaurus'}],
        '梁龙':[{t:'马门溪龙（侏罗纪植食）', q:'mamenchisaurus'},{t:'腕龙（侏罗纪植食）', q:'brachiosaurus'},{t:'泰坦巨龙（白垩纪植食）', q:'titanosaurus'}],
        '泰坦巨龙':[{t:'马门溪龙（侏罗纪植食）', q:'mamenchisaurus'},{t:'腕龙（侏罗纪植食）', q:'brachiosaurus'},{t:'梁龙（侏罗纪植食）', q:'diplodocus'}],
        '剑龙':[{t:'沱江龙（侏罗纪植食）', q:'tuojiangosaurus'},{t:'肯氏龙（侏罗纪植食）', q:'kentrosaurus'},{t:'华阳龙（侏罗纪植食）', q:'huayangosaurus'}],
        '沱江龙':[{t:'剑龙（侏罗纪植食）', q:'stegosaurus'},{t:'肯氏龙（侏罗纪植食）', q:'kentrosaurus'},{t:'华阳龙（侏罗纪植食）', q:'huayangosaurus'}],
        '肯氏龙':[{t:'剑龙（侏罗纪植食）', q:'stegosaurus'},{t:'沱江龙（侏罗纪植食）', q:'tuojiangosaurus'},{t:'华阳龙（侏罗纪植食）', q:'huayangosaurus'}],
        '华阳龙':[{t:'剑龙（侏罗纪植食）', q:'stegosaurus'},{t:'沱江龙（侏罗纪植食）', q:'tuojiangosaurus'},{t:'肯氏龙（侏罗纪植食）', q:'kentrosaurus'}],
        '翼龙':[{t:'无齿翼龙（白垩纪飞行）', q:'pteranodon'},{t:'喙嘴龙（侏罗纪飞行）', q:'rhamphorhynchus'},{t:'风神翼龙（白垩纪飞行）', q:'quetzalcoatlus'}],
        '无齿翼龙':[{t:'翼龙（侏罗纪飞行）', q:'pterodactylus'},{t:'喙嘴龙（侏罗纪飞行）', q:'rhamphorhynchus'},{t:'风神翼龙（白垩纪飞行）', q:'quetzalcoatlus'}],
        '喙嘴龙':[{t:'翼龙（侏罗纪飞行）', q:'pterodactylus'},{t:'无齿翼龙（白垩纪飞行）', q:'pteranodon'},{t:'风神翼龙（白垩纪飞行）', q:'quetzalcoatlus'}],
        '风神翼龙':[{t:'翼龙（侏罗纪飞行）', q:'pterodactylus'},{t:'无齿翼龙（白垩纪飞行）', q:'pteranodon'},{t:'喙嘴龙（侏罗纪飞行）', q:'rhamphorhynchus'}]
      };
      const list = map[currentDino] || [];
      siblings.innerHTML = list.map(s=>`<button class="sibling-btn" data-slug="${s.q}">${s.t}</button>`).join('');
    }
  }

  // 页面加载完成后的额外初始化
  window.addEventListener('load', regenerateSiblingButtons);

  // 强制重新绑定事件监听器
  function rebindCarouselEvents() {
    const carousel = $('.carousel');
    if (!carousel) return;
    
    // 移除旧的事件监听器
    carousel.removeEventListener('click', handleCarouselClick);
    
    // 重新绑定
    carousel.addEventListener('click', handleCarouselClick);
  }

  function handleCarouselClick(e) {
    const btn = e.target.closest('.sibling-btn');
    if (!btn) return;
    const slug = btn.dataset.slug;
    const dino = window.DINOSAURS ? window.DINOSAURS.find(d=>d.slug===slug) : null;
    if (dino) {
      const currentCn = $('.species-bar .current .cn', $('.carousel'));
      const currentEn = $('.species-bar .current .en', $('.carousel'));
      const siblings = $('.species-bar .siblings', $('.carousel'));
      const slides = $$('.slide', $('.carousel .slides'));
      
      if (currentCn && siblings && slides.length > 0) {
        currentCn.textContent = `${dino.cn} ${dino.sci}`;
        currentEn.textContent = '';
        
        const currentSlide = slides[0];
        currentSlide.style.setProperty('--bg', `url('${dino.img}')`);
        currentSlide.setAttribute('data-name', dino.cn);
        currentSlide.setAttribute('data-sci', dino.sci);
        
        // 更新关联种类 - 完整映射
        const map = {
          '霸王龙':[{t:'异特龙（侏罗纪肉食）', q:'allosaurus'},{t:'南方巨兽龙（白垩纪肉食）', q:'giganotosaurus'},{t:'沧龙（白垩纪水生肉食）', q:'mosasaurus'}],
          '异特龙':[{t:'霸王龙（白垩纪肉食）', q:'trex'},{t:'南方巨兽龙（白垩纪肉食）', q:'giganotosaurus'},{t:'沧龙（白垩纪水生肉食）', q:'mosasaurus'}],
          '南方巨兽龙':[{t:'霸王龙（白垩纪肉食）', q:'trex'},{t:'异特龙（侏罗纪肉食）', q:'allosaurus'},{t:'沧龙（白垩纪水生肉食）', q:'mosasaurus'}],
          '沧龙':[{t:'霸王龙（白垩纪肉食）', q:'trex'},{t:'异特龙（侏罗纪肉食）', q:'allosaurus'},{t:'南方巨兽龙（白垩纪肉食）', q:'giganotosaurus'}],
          '三角龙':[{t:'埃德蒙顿龙（白垩纪植食）', q:'edmontosaurus'},{t:'甲龙（白垩纪植食）', q:'ankylosaurus'},{t:'尖角龙（白垩纪植食）', q:'styracosaurus'}],
          '甲龙':[{t:'三角龙（白垩纪植食）', q:'triceratops'},{t:'埃德蒙顿龙（白垩纪植食）', q:'edmontosaurus'},{t:'尖角龙（白垩纪植食）', q:'styracosaurus'}],
          '埃德蒙顿龙':[{t:'三角龙（白垩纪植食）', q:'triceratops'},{t:'甲龙（白垩纪植食）', q:'ankylosaurus'},{t:'尖角龙（白垩纪植食）', q:'styracosaurus'}],
          '尖角龙':[{t:'三角龙（白垩纪植食）', q:'triceratops'},{t:'甲龙（白垩纪植食）', q:'ankylosaurus'},{t:'埃德蒙顿龙（白垩纪植食）', q:'edmontosaurus'}],
          '腕龙':[{t:'马门溪龙（侏罗纪植食）', q:'mamenchisaurus'},{t:'梁龙（侏罗纪植食）', q:'diplodocus'},{t:'泰坦巨龙（白垩纪植食）', q:'titanosaurus'}],
          '马门溪龙':[{t:'腕龙（侏罗纪植食）', q:'brachiosaurus'},{t:'梁龙（侏罗纪植食）', q:'diplodocus'},{t:'泰坦巨龙（白垩纪植食）', q:'titanosaurus'}],
          '梁龙':[{t:'马门溪龙（侏罗纪植食）', q:'mamenchisaurus'},{t:'腕龙（侏罗纪植食）', q:'brachiosaurus'},{t:'泰坦巨龙（白垩纪植食）', q:'titanosaurus'}],
          '泰坦巨龙':[{t:'马门溪龙（侏罗纪植食）', q:'mamenchisaurus'},{t:'腕龙（侏罗纪植食）', q:'brachiosaurus'},{t:'梁龙（侏罗纪植食）', q:'diplodocus'}],
          '剑龙':[{t:'沱江龙（侏罗纪植食）', q:'tuojiangosaurus'},{t:'肯氏龙（侏罗纪植食）', q:'kentrosaurus'},{t:'华阳龙（侏罗纪植食）', q:'huayangosaurus'}],
          '沱江龙':[{t:'剑龙（侏罗纪植食）', q:'stegosaurus'},{t:'肯氏龙（侏罗纪植食）', q:'kentrosaurus'},{t:'华阳龙（侏罗纪植食）', q:'huayangosaurus'}],
          '肯氏龙':[{t:'剑龙（侏罗纪植食）', q:'stegosaurus'},{t:'沱江龙（侏罗纪植食）', q:'tuojiangosaurus'},{t:'华阳龙（侏罗纪植食）', q:'huayangosaurus'}],
          '华阳龙':[{t:'剑龙（侏罗纪植食）', q:'stegosaurus'},{t:'沱江龙（侏罗纪植食）', q:'tuojiangosaurus'},{t:'肯氏龙（侏罗纪植食）', q:'kentrosaurus'}],
          '翼龙':[{t:'无齿翼龙（白垩纪飞行）', q:'pteranodon'},{t:'喙嘴龙（侏罗纪飞行）', q:'rhamphorhynchus'},{t:'风神翼龙（白垩纪飞行）', q:'quetzalcoatlus'}],
          '无齿翼龙':[{t:'翼龙（侏罗纪飞行）', q:'pterodactylus'},{t:'喙嘴龙（侏罗纪飞行）', q:'rhamphorhynchus'},{t:'风神翼龙（白垩纪飞行）', q:'quetzalcoatlus'}],
          '喙嘴龙':[{t:'翼龙（侏罗纪飞行）', q:'pterodactylus'},{t:'无齿翼龙（白垩纪飞行）', q:'pteranodon'},{t:'风神翼龙（白垩纪飞行）', q:'quetzalcoatlus'}],
          '风神翼龙':[{t:'翼龙（侏罗纪飞行）', q:'pterodactylus'},{t:'无齿翼龙（白垩纪飞行）', q:'pteranodon'},{t:'喙嘴龙（侏罗纪飞行）', q:'rhamphorhynchus'}]
        };
        const list = map[dino.cn] || [];
        siblings.innerHTML = list.map(s=>`<button class="sibling-btn" data-slug="${s.q}">${s.t}</button>`).join('');
      }
    }
  }

  // 页面可见性变化时重新绑定
  document.addEventListener('visibilitychange', ()=>{
    if (!document.hidden) {
      setTimeout(()=>{
        rebindCarouselEvents();
        regenerateSiblingButtons();
      }, 100);
    }
  });
})();


