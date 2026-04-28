let imgBg, imgTopBottom, imgLeft, imgRight, imgFloor;
let successSound, bgm; 
let isShaking = false;
let shakeTimer = 0;

let frozenAngle = 0; 
let frozenTopBottomAngle = 0;
let frozenFloorScale = 0.8;

new p5((p) => {
  p.preload = () => {
    // 이미지 로딩
    imgBg = p.loadImage('wall_background.png'); 
    imgTopBottom = p.loadImage('wall_topbottom.png');
    imgLeft = p.loadImage('wall_left.png');
    imgRight = p.loadImage('wall_right.png');
    imgFloor = p.loadImage('wall_center.png'); 

    // 사운드 로딩 (파일명 확인: fail.mp3, water.mp3)
    successSound = p.loadSound('fail.mp3'); 
    bgm = p.loadSound('water.mp3'); 
  };

  p.setup = () => {
    p.createCanvas(window.innerWidth, window.innerHeight);
    p.imageMode(p.CENTER);
    p.rectMode(p.CENTER);
  };

  p.draw = () => {
    p.background(220);

    let shakeX = 0;
    if (isShaking) {
      shakeX = p.random(-15, 15);
      shakeTimer--;
      
      // 흔들림이 끝나는 순간 배경음악 다시 재생
      if (shakeTimer <= 0) {
        isShaking = false;
        if (bgm && bgm.isLoaded() && !bgm.isPlaying()) {
          bgm.loop();
        }
      }
    }

    p.translate(p.width / 2 + shakeX, p.height / 2);

    let time = p.frameCount; 
    let slowTime = time * 0.015; 
    let wallSpeed = time * 0.03; 

    let leftAngle, rightAngle, topBottomAngle, floorScale;

    if (isShaking) {
      leftAngle = frozenAngle;
      rightAngle = -frozenAngle;
      topBottomAngle = frozenTopBottomAngle;
      floorScale = frozenFloorScale;
    } else {
      let sharedAngle = p.cos(wallSpeed) * 0.4; 
      leftAngle = sharedAngle;
      rightAngle = -sharedAngle;
      topBottomAngle = p.sin(wallSpeed * 0.8) * 0.1;
      floorScale = 0.8 + p.sin(slowTime) * 0.2;
    }

    // 그리기 레이어
    p.image(imgBg, 0, 0, p.width, p.height);
    
    p.push();
    p.rotate(topBottomAngle);
    p.image(imgTopBottom, 0, 0, p.width, p.height);
    p.pop();

    p.push();
    p.rotate(leftAngle);
    p.image(imgLeft, 0, 0, p.width, p.height);
    p.pop();

    p.push();
    p.rotate(rightAngle);
    p.image(imgRight, 0, 0, p.width, p.height);
    p.pop();

    p.push();
    p.scale(floorScale);
    p.image(imgFloor, 0, 0, p.width, p.height);
    p.pop();

    // 빨간 가이드 조준선
    p.push();
    p.noFill();
    p.stroke(255, 0, 0);
    p.strokeWeight(2);
    p.rect(0, 0, p.width * 0.8, p.height * 0.8);
    p.pop();
  };

  p.mousePressed = () => {
    // 🔊 오디오 컨텍스트 재개 (브라우저 차단 해제)
    if (p.getAudioContext().state !== 'running') {
      p.getAudioContext().resume();
    }

    // 첫 클릭 시 배경음악(물소리) 시작
    if (!isShaking && bgm && bgm.isLoaded() && !bgm.isPlaying()) {
      bgm.loop();
      bgm.setVolume(0.5);
    }

    if (isShaking) return;

    let currentCos = p.abs(p.cos(p.frameCount * 0.03)); 
    
    if (currentCos < 0.15) { 
      isShaking = true;
      shakeTimer = 90; // 1.5초 흔들림

      // 배경음악 일시정지 및 효과음 재생
      if (bgm && bgm.isPlaying()) {
        bgm.pause();
      }
      if (successSound && successSound.isLoaded()) {
        successSound.play();
      }

      // 상태 고정(박제)
      frozenAngle = p.cos(p.frameCount * 0.03) * 0.4;
      frozenTopBottomAngle = p.sin(p.frameCount * 0.03 * 0.8) * 0.1;
      frozenFloorScale = 0.8 + p.sin(p.frameCount * 0.015) * 0.2;
    }
  };

  p.windowResized = () => {
    p.resizeCanvas(window.innerWidth, window.innerHeight);
  };
});