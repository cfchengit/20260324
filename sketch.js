let seagrasses = []; // 宣告一個全域陣列，用來儲存所有水草的屬性
let bubbles = []; // 用來儲存所有水泡的陣列

function setup() {
  // 產生 iframe 並設定屬性
  let iframe = createElement('iframe');
  iframe.attribute('src', 'https://www.et.tku.edu.tw');
  iframe.style('position', 'absolute');
  iframe.style('top', '0');
  iframe.style('left', '0');
  iframe.style('width', '100%');
  iframe.style('height', '100%');
  iframe.style('z-index', '-1'); // 置於畫布後方
  iframe.style('border', 'none');
  
  // 改用全螢幕畫布，並固定於左上角
  let cnv = createCanvas(windowWidth, windowHeight);
  cnv.position(0, 0);
  cnv.style('pointer-events', 'none'); // 讓滑鼠事件穿透畫布，才能操作 iframe 內的網頁

  // 宣告指定的顏色陣列
  let colors = ['#9b5de5', '#f15bb5', '#fee440', '#00bbf9', '#00f5d4'];

  // 初始化 80 條水草的屬性並存入陣列
  for (let i = 0; i < 80; i++) {
    seagrasses.push({
      xRatio: random(1), // 記錄 X 座標的比例 (0~1)，確保視窗縮放時能跟著調整位置
      c: random(colors), // 隨機顏色
      thickness: random(10, 30), // 隨機粗細
      heightRatio: random(0.20, 0.45), // 記錄高度比例 (20% ~ 45%)
      speed: random(0.001, 0.005), // 搖晃頻率（速度）
      offset: random(1000) // noise 的空間位移，讓每條搖晃不一致
    });
  }
}

function draw() {
  // 因為背景有透明度，每畫新的一影格前需先清除舊畫布，避免顏色不斷疊加變深
  clear();

  // 設定背景顏色：將原來的 #e3f2fd (227, 242, 253) 轉為 rgba 格式並加入 0.3 透明度
  background('rgba(227, 242, 253, 0.3)');

  blendMode(BLEND); // 使用 BLEND 模式來處理顏色的混合

  noFill();

  // 讀取陣列中的水草屬性來繪製
  for (let i = 0; i < seagrasses.length; i++) {
    let grass = seagrasses[i]; // 取出當前的水草物件
    
    // 根據畫布目前的寬高，換算出實際的 X 座標與高度
    let x = width * grass.xRatio; 
    let grassHeight = height * grass.heightRatio; 
    let topY = height - grassHeight; // 計算頂部的 y 座標

    let col = color(grass.c); // 將色碼轉換為 p5.Color 物件
    col.setAlpha(150);  // 設定透明度 (範圍 0~255，150 約為 60% 不透明)，產生半透明重疊效果
    
    stroke(col);
    strokeWeight(grass.thickness);

    beginShape();
    curveVertex(x, height); // 底部的控制點
    
    for (let y = height; y > topY; y -= 60) {
      let amplitude = map(y, height, topY, 10, 100); // 搖晃幅度，越高越大（距離加大）
      let n = noise(y * 0.005, frameCount * grass.speed + grass.offset);
      let xOffset = map(n, 0, 1, -amplitude, amplitude);
      curveVertex(x + xOffset, y);
    }
    // 增加頂部的實際點與控制點，避免水草頂部被生硬截斷
    let tipAmp = map(topY, height, topY, 10, 100); // 頂部的搖晃幅度，越高越大（距離加大）
    let tipN = noise(topY * 0.005, frameCount * grass.speed + grass.offset);
    let tipXOffset = map(tipN, 0, 1, -tipAmp, tipAmp);
    curveVertex(x + tipXOffset, topY);
    curveVertex(x + tipXOffset, topY);
    endShape();
  }

  // 隨機產生水泡（控制產生的頻率）
  if (frameCount % 8 === 0) {
    bubbles.push(new Bubble());
  }

  // 更新與繪製水泡（從後面往前迴圈，方便刪除已陣亡的水泡）
  for (let i = bubbles.length - 1; i >= 0; i--) {
    bubbles[i].update();
    bubbles[i].display();
    
    // 如果水泡已經破裂且動畫結束，就從陣列中移除
    if (bubbles[i].isDead()) {
      bubbles.splice(i, 1);
    }
  }
}

// 當視窗大小改變時，重新調整畫布大小以維持全螢幕
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

// 建立水泡的類別
class Bubble {
  constructor() {
    this.xRatio = random(1); // 記錄 X 軸比例，讓視窗縮放時水泡相對位置不變
    this.y = height + random(20, 50); // 從畫面底部以下一點點開始
    this.r = random(10, 25); // 水泡半徑
    this.speed = random(2, 5); // 上升速度
    this.popY = height * random(0.1, 0.6); // 決定這顆水泡會在哪個高度破掉
    this.xOffset = random(1000); // noise 的空間位移，讓左右搖晃自然
    
    this.popped = false; // 是否已經破掉
    this.popTimer = 0; // 破裂動畫的計時器
    this.maxPopTime = 15; // 破裂動畫持續的幀數
  }

  update() {
    if (!this.popped) {
      this.y -= this.speed; // 往上升
      // 加入一點水平飄動的感覺
      this.x = (width * this.xRatio) + map(noise(this.y * 0.01, this.xOffset), 0, 1, -20, 20);
      
      if (this.y < this.popY) {
        this.popped = true; // 到達指定高度，設定為破裂
      }
    } else {
      this.popTimer++; // 破裂後，增加動畫計時
    }
  }

  display() {
    if (!this.popped) {
      noStroke();
      fill(255, 127); // 白色，透明度 0.5 (127 / 255)
      circle(this.x, this.y, this.r * 2);

      // 左上角的反光白圈
      fill(255, 204); // 白色，透明度 0.8 (204 / 255)
      circle(this.x - this.r * 0.35, this.y - this.r * 0.35, this.r * 0.6);
    } else {
      // 破掉的效果：畫出向外擴散的細線圈
      noFill();
      stroke(255, map(this.popTimer, 0, this.maxPopTime, 150, 0)); // 透明度隨時間遞減
      strokeWeight(2);
      circle(this.x, this.y, this.r * 2 + this.popTimer * 2);
      
      // 破掉的效果：四散的小水花
      noStroke();
      fill(255, map(this.popTimer, 0, this.maxPopTime, 200, 0));
      for (let i = 0; i < 5; i++) {
        let angle = (TWO_PI / 5) * i;
        let d = this.r + this.popTimer * 1.5; // 擴散距離
        circle(this.x + cos(angle) * d, this.y + sin(angle) * d, 4);
      }
    }
  }

  isDead() {
    return this.popped && this.popTimer > this.maxPopTime;
  }
}
