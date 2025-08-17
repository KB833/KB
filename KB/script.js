// KB网站 - 校园新闻及趣事分享平台
// 主要功能：页面导航、3D翻转动画、粒子效果、视频播放、文章管理、俄罗斯方块游戏、贪吃蛇游戏

// 贪吃蛇游戏类
class SnakeGame {
    constructor() {
        this.canvas = document.getElementById('snakeCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.scoreElement = document.getElementById('snakeScore');
        this.pauseBtn = document.getElementById('pauseBtn');
        this.restartBtn = document.getElementById('restartBtn');
        
        // 游戏设置
        this.gridSize = 20;
        this.tileCount = this.canvas.width / this.gridSize;
        
        // 游戏状态
        this.snake = [
            {x: 10, y: 10}
        ];
        this.food = this.generateFood();
        this.dx = 0;
        this.dy = 0;
        this.score = 0;
        this.gameRunning = false;
        this.gamePaused = false;
        
        // 自动移动相关
        this.autoMove = true;
        this.moveInterval = null;
        this.moveSpeed = 150; // 毫秒
        
        this.init();
    }
    
    init() {
        // 绑定事件
        this.pauseBtn.addEventListener('click', () => this.togglePause());
        this.restartBtn.addEventListener('click', () => this.restart());
        
        // 键盘控制
        document.addEventListener('keydown', (e) => {
            if (!this.autoMove) {
                this.handleKeyPress(e);
            }
        });
        
        // 自动开始游戏
        this.start();
    }
    
    start() {
        if (!this.gameRunning) {
            this.gameRunning = true;
            this.gamePaused = false;
            this.pauseBtn.textContent = '暂停';
            this.gameLoop();
        }
    }
    
    gameLoop() {
        if (!this.gameRunning || this.gamePaused) return;
        
        this.update();
        this.draw();
        
        setTimeout(() => this.gameLoop(), this.moveSpeed);
    }
    
    update() {
        if (this.autoMove) {
            this.autoMoveSnake();
        }
        
        // 移动蛇头
        const head = {x: this.snake[0].x + this.dx, y: this.snake[0].y + this.dy};
        
        // 检查碰撞
        if (this.checkCollision(head)) {
            this.gameOver();
            return;
        }
        
        this.snake.unshift(head);
        
        // 检查是否吃到食物
        if (head.x === this.food.x && head.y === this.food.y) {
            this.score += 10;
            this.scoreElement.textContent = this.score;
            this.food = this.generateFood();
        } else {
            this.snake.pop();
        }
    }
    
    autoMoveSnake() {
        const head = this.snake[0];
        const food = this.food;
        
        // 简单的AI：向食物方向移动
        let newDx = this.dx;
        let newDy = this.dy;
        
        // 计算到食物的距离
        const distanceX = food.x - head.x;
        const distanceY = food.y - head.y;
        
        // 优先移动距离更大的方向
        if (Math.abs(distanceX) > Math.abs(distanceY)) {
            if (distanceX > 0 && this.dx !== -1) {
                newDx = 1;
                newDy = 0;
            } else if (distanceX < 0 && this.dx !== 1) {
                newDx = -1;
                newDy = 0;
            }
        } else {
            if (distanceY > 0 && this.dy !== -1) {
                newDx = 0;
                newDy = 1;
            } else if (distanceY < 0 && this.dy !== 1) {
                newDx = 0;
                newDy = -1;
            }
        }
        
        // 如果新方向会导致碰撞，尝试其他方向
        const testHead = {x: head.x + newDx, y: head.y + newDy};
        if (this.checkCollision(testHead)) {
            // 尝试其他方向
            const directions = [
                {dx: 1, dy: 0},
                {dx: -1, dy: 0},
                {dx: 0, dy: 1},
                {dx: 0, dy: -1}
            ];
            
            for (const dir of directions) {
                if (dir.dx !== -this.dx || dir.dy !== -this.dy) {
                    const testHead2 = {x: head.x + dir.dx, y: head.y + dir.dy};
                    if (!this.checkCollision(testHead2)) {
                        newDx = dir.dx;
                        newDy = dir.dy;
                        break;
                    }
                }
            }
        }
        
        this.dx = newDx;
        this.dy = newDy;
        
        // 如果蛇还没有开始移动，给它一个初始方向
        if (this.dx === 0 && this.dy === 0) {
            this.dx = 1;
            this.dy = 0;
        }
    }
    
    checkCollision(head) {
        // 检查墙壁碰撞
        if (head.x < 0 || head.x >= this.tileCount || head.y < 0 || head.y >= this.tileCount) {
            return true;
        }
        
        // 检查自身碰撞
        for (const segment of this.snake) {
            if (head.x === segment.x && head.y === segment.y) {
                return true;
            }
        }
        
        return false;
    }
    
    generateFood() {
        let food;
        do {
            food = {
                x: Math.floor(Math.random() * this.tileCount),
                y: Math.floor(Math.random() * this.tileCount)
            };
        } while (this.snake.some(segment => segment.x === food.x && segment.y === food.y));
        
        return food;
    }
    
    draw() {
        // 清空画布
        this.ctx.fillStyle = '#0a0a0a';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 绘制网格
        this.ctx.strokeStyle = '#1a1a1a';
        this.ctx.lineWidth = 1;
        for (let i = 0; i <= this.tileCount; i++) {
            this.ctx.beginPath();
            this.ctx.moveTo(i * this.gridSize, 0);
            this.ctx.lineTo(i * this.gridSize, this.canvas.height);
            this.ctx.stroke();
            
            this.ctx.beginPath();
            this.ctx.moveTo(0, i * this.gridSize);
            this.ctx.lineTo(this.canvas.width, i * this.gridSize);
            this.ctx.stroke();
        }
        
        // 绘制蛇
        this.snake.forEach((segment, index) => {
            if (index === 0) {
                // 蛇头
                this.ctx.fillStyle = '#00ff00';
                this.ctx.shadowColor = '#00ff00';
                this.ctx.shadowBlur = 10;
            } else {
                // 蛇身
                this.ctx.fillStyle = '#00cc00';
                this.ctx.shadowColor = '#00cc00';
                this.ctx.shadowBlur = 5;
            }
            
            this.ctx.fillRect(
                segment.x * this.gridSize + 1,
                segment.y * this.gridSize + 1,
                this.gridSize - 2,
                this.gridSize - 2
            );
        });
        
        // 重置阴影
        this.ctx.shadowBlur = 0;
        
        // 绘制食物
        this.ctx.fillStyle = '#ff0000';
        this.ctx.shadowColor = '#ff0000';
        this.ctx.shadowBlur = 15;
        this.ctx.fillRect(
            this.food.x * this.gridSize + 1,
            this.food.y * this.gridSize + 1,
            this.gridSize - 2,
            this.gridSize - 2
        );
        
        // 重置阴影
        this.ctx.shadowBlur = 0;
    }
    
    handleKeyPress(e) {
        if (!this.gameRunning || this.gamePaused) return;
        
        switch(e.key) {
            case 'ArrowUp':
                if (this.dy !== 1) {
                    this.dx = 0;
                    this.dy = -1;
                }
                break;
            case 'ArrowDown':
                if (this.dy !== -1) {
                    this.dx = 0;
                    this.dy = 1;
                }
                break;
            case 'ArrowLeft':
                if (this.dx !== 1) {
                    this.dx = -1;
                    this.dy = 0;
                }
                break;
            case 'ArrowRight':
                if (this.dx !== -1) {
                    this.dx = 1;
                    this.dy = 0;
                }
                break;
        }
    }
    
    togglePause() {
        if (!this.gameRunning) return;
        
        this.gamePaused = !this.gamePaused;
        this.pauseBtn.textContent = this.gamePaused ? '继续' : '暂停';
        
        if (!this.gamePaused) {
            this.gameLoop();
        }
    }
    
    restart() {
        this.snake = [{x: 10, y: 10}];
        this.food = this.generateFood();
        this.dx = 0;
        this.dy = 0;
        this.score = 0;
        this.scoreElement.textContent = this.score;
        this.gameRunning = false;
        this.gamePaused = false;
        this.pauseBtn.textContent = '暂停';
        
        // 重新开始游戏
        setTimeout(() => this.start(), 100);
    }
    
    gameOver() {
        this.gameRunning = false;
        
        // 显示游戏结束信息
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.ctx.fillStyle = '#ff0000';
        this.ctx.font = '30px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('游戏结束', this.canvas.width / 2, this.canvas.height / 2 - 30);
        
        this.ctx.fillStyle = '#00d4ff';
        this.ctx.font = '20px Arial';
        this.ctx.fillText(`得分: ${this.score}`, this.canvas.width / 2, this.canvas.height / 2 + 10);
        
        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = '16px Arial';
        this.ctx.fillText('3秒后自动重新开始', this.canvas.width / 2, this.canvas.height / 2 + 40);
        
        // 3秒后自动重新开始
        setTimeout(() => this.restart(), 3000);
    }
}

// 初始化贪吃蛇游戏
let snakeGame;

document.addEventListener('DOMContentLoaded', function() {
    // 核心DOM元素
    const navItems = document.querySelectorAll('.nav-item');
    const pages = document.querySelectorAll('.page');
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    const pageContainer = document.querySelector('.page-container');
    const loadMoreBtn = document.getElementById('loadMoreBtn');
    const articlesGrid = document.querySelector('.articles-grid');
    const contactForm = document.getElementById('contactForm');
    const overlay = document.querySelector('.page-transition-overlay');
    
    // 初始化粒子效果
    initializeParticles();
    
    // 初始化导航功能
    initializeNavigation();
    
    // 初始化移动端菜单
    initializeMobileMenu();
    
    // 初始化文章加载功能
    initializeArticleLoading();
    
    // 初始化联系表单
    initializeContactForm();
    
    // 初始化鼠标跟随效果
    initializeMouseEffects();
    
    // 初始化滚动动画
    initializeScrollAnimations();
    
    // 初始化键盘导航
    initializeKeyboardNavigation();
    
    // 初始化关于页面
    initializeAboutPage();
    
    // 初始化俄罗斯方块游戏
    initializeTetrisGame();
    
    // 初始化贪吃蛇游戏
    // 检查是否在关于页面
    const aboutPage = document.getElementById('about');
    if (aboutPage) {
        // 延迟初始化，确保页面完全加载
        setTimeout(() => {
            snakeGame = new SnakeGame();
        }, 500);
    }
});

// 页面导航函数
function navigateToPage(pageId) {
    const navItem = document.querySelector(`[data-page="${pageId}"]`);
    if (navItem) {
        navItem.click();
    }
}

// 粒子效果初始化
function initializeParticles() {
    const particleContainer = document.createElement('div');
    particleContainer.className = 'particle-container';
    document.body.appendChild(particleContainer);
    
    for (let i = 0; i < 50; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.top = Math.random() * 100 + '%';
        particle.style.animationDelay = Math.random() * 2 + 's';
        particleContainer.appendChild(particle);
    }
}

// 导航功能初始化 - 重新设计
function initializeNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const pageContainer = document.querySelector('.page-container');
    
    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetPage = this.getAttribute('data-page');
            const currentPage = document.querySelector('.page.active');
            const targetPageElement = document.getElementById(targetPage);
            
            if (!targetPageElement || currentPage === targetPageElement) return;
            
            // 创建转场粒子效果
            createTransitionParticles();
            
            // 增强的3D翻转效果
            pageContainer.style.transform = 'rotateY(90deg) scale(0.95)';
            pageContainer.style.transition = 'transform 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
            
            // 闪光效果
            const flash = document.createElement('div');
            flash.className = 'page-flash';
            flash.style.background = 'linear-gradient(45deg, transparent, rgba(0, 212, 255, 0.3), transparent)';
            flash.style.position = 'fixed';
            flash.style.top = '0';
            flash.style.left = '0';
            flash.style.width = '100%';
            flash.style.height = '100%';
            flash.style.zIndex = '9997';
            flash.style.opacity = '0';
            flash.style.transition = 'opacity 0.3s ease';
            document.body.appendChild(flash);
            
            // 移除延迟，立即执行
            flash.style.opacity = '1';
            
            // 移除400ms延迟，立即执行页面切换
            currentPage.classList.remove('active');
            navItems.forEach(navItem => navItem.classList.remove('active'));
            targetPageElement.classList.add('active');
            this.classList.add('active');
            
            // 关闭移动端菜单
            document.querySelector('.nav-menu').classList.remove('active');
            
            // 重置3D效果
            pageContainer.style.transform = 'rotateY(0deg) scale(1)';
            
            // 处理关于页面视频
            handleAboutPageVideo(targetPage === 'about');
            
            // 移除闪光效果
            flash.style.opacity = '0';
            setTimeout(() => flash.remove(), 300);
        });
    });
}

// 创建转场粒子效果
function createTransitionParticles() {
    const particleContainer = document.createElement('div');
    particleContainer.className = 'page-transition-particles';
    document.body.appendChild(particleContainer);
    
    for (let i = 0; i < 30; i++) {
        setTimeout(() => {
            const particle = document.createElement('div');
            particle.className = 'transition-particle';
            
            const startX = Math.random() * window.innerWidth;
            const startY = Math.random() * window.innerHeight;
            const endX = (Math.random() - 0.5) * 400;
            const endY = (Math.random() - 0.5) * 400;
            
            particle.style.left = startX + 'px';
            particle.style.top = startY + 'px';
            particle.style.setProperty('--tx', endX + 'px');
            particle.style.setProperty('--ty', endY + 'px');
            
            particleContainer.appendChild(particle);
            
            setTimeout(() => particle.remove(), 1000);
        }, i * 30);
    }
    
    setTimeout(() => particleContainer.remove(), 1500);
}

// 移动端菜单初始化
function initializeMobileMenu() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    hamburger.addEventListener('click', function() {
        navMenu.classList.toggle('active');
    });
    
    document.addEventListener('click', function(e) {
        if (!hamburger.contains(e.target) && !navMenu.contains(e.target)) {
            navMenu.classList.remove('active');
        }
    });
}

// 文章加载功能初始化 - 重新设计
function initializeArticleLoading() {
    const loadMoreBtn = document.getElementById('loadMoreBtn');
    const articlesGrid = document.querySelector('.articles-grid');
    
    if (!loadMoreBtn || !articlesGrid) return;
    
    let articleCount = 1; // 改为1，因为已经有了一个新闻
    let isLoading = false;
    
    loadMoreBtn.addEventListener('click', function() {
        if (isLoading) return;
        
        isLoading = true;
        
        // 按钮动画
        this.style.transform = 'scale(0.95)';
        this.innerHTML = '<span class="loading-spinner"></span> 加载中...';
        this.disabled = true;
        
        setTimeout(() => {
            this.style.transform = 'scale(1)';
            
            // 恢复按钮状态
            setTimeout(() => {
                this.innerHTML = '暂无更多新闻';
                this.disabled = true;
                this.style.opacity = '0.6';
                isLoading = false;
            }, 500);
        }, 800);
    });
}

// 创建加载特效
function createLoadingEffect(card, index) {
    const rect = card.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    // 创建螺旋粒子效果
    createSpiralParticles(centerX, centerY, index);
    
    // 创建能量波效果
    createEnergyWave(card);
}

// 添加鼠标跟踪效果
function addMouseTrackingEffect(card) {
    const image = card.querySelector('.article-image');
    
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        
        card.style.setProperty('--mouse-x', x + '%');
        card.style.setProperty('--mouse-y', y + '%');
        
        // 添加微妙的3D倾斜效果
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = ((e.clientY - rect.top - centerY) / centerY) * -5;
        const rotateY = ((e.clientX - rect.left - centerX) / centerX) * 5;
        
        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.03)`;
    });
    
    card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)';
    });
}

// 创建卡片进入效果
function createCardEntranceEffect(card) {
    const effect = document.createElement('div');
    effect.style.position = 'absolute';
    effect.style.top = '0';
    effect.style.left = '0';
    effect.style.width = '100%';
    effect.style.height = '100%';
    effect.style.background = 'radial-gradient(circle at var(--entrance-x, 50%) var(--entrance-y, 50%), rgba(0, 212, 255, 0.4) 0%, transparent 70%)';
    effect.style.pointerEvents = 'none';
    effect.style.zIndex = '5';
    effect.style.opacity = '0';
    
    card.appendChild(effect);
    
    requestAnimationFrame(() => {
        effect.style.transition = 'all 1s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
        effect.style.opacity = '1';
        effect.style.transform = 'scale(1.5)';
        
        setTimeout(() => {
            effect.style.opacity = '0';
            effect.style.transform = 'scale(2)';
            setTimeout(() => effect.remove(), 1000);
        }, 300);
    });
}

// 创建卡片波纹效果
function createCardRippleEffect(card) {
    const rect = card.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    const ripple = document.createElement('div');
    ripple.style.position = 'fixed';
    ripple.style.left = centerX + 'px';
    ripple.style.top = centerY + 'px';
    ripple.style.width = '0';
    ripple.style.height = '0';
    ripple.style.background = 'radial-gradient(circle, rgba(0, 212, 255, 0.3) 0%, transparent 70%)';
    ripple.style.borderRadius = '50%';
    ripple.style.transform = 'translate(-50%, -50%)';
    ripple.style.pointerEvents = 'none';
    ripple.style.zIndex = '1000';
    
    document.body.appendChild(ripple);
    
    requestAnimationFrame(() => {
        ripple.style.transition = 'all 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
        ripple.style.width = '400px';
        ripple.style.height = '400px';
        ripple.style.opacity = '0';
        
        setTimeout(() => ripple.remove(), 800);
    });
}

// 创建螺旋粒子效果
function createSpiralParticles(x, y, index) {
    const particleCount = 20;
    
    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.style.position = 'fixed';
        particle.style.width = '3px';
        particle.style.height = '3px';
        particle.style.background = '#00d4ff';
        particle.style.borderRadius = '50%';
        particle.style.boxShadow = '0 0 6px rgba(0, 212, 255, 0.8)';
        particle.style.pointerEvents = 'none';
        particle.style.zIndex = '997';
        particle.style.left = x + 'px';
        particle.style.top = y + 'px';
        
        document.body.appendChild(particle);
        
        const angle = (i / particleCount) * Math.PI * 2;
        const radius = 0;
        const targetRadius = 150;
        
        requestAnimationFrame(() => {
            particle.style.transition = 'all 1.5s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
            particle.style.transform = `translate(${Math.cos(angle) * targetRadius}px, ${Math.sin(angle) * targetRadius}px) scale(0)`;
            particle.style.opacity = '0';
        });
        
        setTimeout(() => particle.remove(), 1500);
    }
}

// 创建能量波效果
function createEnergyWave(card) {
    const wave = document.createElement('div');
    wave.style.position = 'absolute';
    wave.style.top = '50%';
    wave.style.left = '50%';
    wave.style.width = '0';
    wave.style.height = '0';
    wave.style.border = '2px solid rgba(0, 212, 255, 0.6)';
    wave.style.borderRadius = '50%';
    wave.style.transform = 'translate(-50%, -50%)';
    wave.style.pointerEvents = 'none';
    wave.style.zIndex = '4';
    
    card.appendChild(wave);
    
    requestAnimationFrame(() => {
        wave.style.transition = 'all 1s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
        wave.style.width = '300px';
        wave.style.height = '300px';
        wave.style.opacity = '0';
    });
    
    setTimeout(() => wave.remove(), 1000);
}

// 创建文章卡片 - 重新设计
function createArticleCard(article) {
    const articleCard = document.createElement('article');
    articleCard.className = 'article-card';
    
    // 设置随机的进入动画起始位置
    const entranceX = Math.random() * 100;
    const entranceY = Math.random() * 100;
    articleCard.style.setProperty('--entrance-x', entranceX + '%');
    articleCard.style.setProperty('--entrance-y', entranceY + '%');
    
    articleCard.innerHTML = `
        <div class="article-image">
            <img src="https://via.placeholder.com/400x200" alt="文章图片">
        </div>
        <div class="article-content">
            <h3>${article.title}</h3>
            <p class="article-excerpt">${article.excerpt}</p>
            <div class="article-meta">
                <span class="date">${article.date}</span>
                <span class="read-time">${article.readTime}</span>
            </div>
        </div>
    `;
    
    // 添加鼠标跟踪效果
    addMouseTrackingEffect(articleCard);
    
    return articleCard;
}

// 联系表单初始化
function initializeContactForm() {
    const contactForm = document.getElementById('contactForm');
    
    if (!contactForm) return;
    
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const submitBtn = this.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        
        submitBtn.innerHTML = '<span class="loading-spinner"></span> 发送中...';
        submitBtn.disabled = true;
        
        setTimeout(() => {
            const successMsg = createSuccessMessage();
            this.appendChild(successMsg);
            
            setTimeout(() => {
                successMsg.style.transition = 'all 0.3s ease';
                successMsg.style.opacity = '1';
                successMsg.style.transform = 'translateY(0)';
            }, 100);
            
            this.reset();
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
            
            setTimeout(() => {
                successMsg.style.opacity = '0';
                successMsg.style.transform = 'translateY(-20px)';
                setTimeout(() => successMsg.remove(), 300);
            }, 3000);
        }, 1500);
    });
}

// 创建成功消息
function createSuccessMessage() {
    const successMsg = document.createElement('div');
    successMsg.className = 'success-message';
    successMsg.textContent = '消息发送成功！感谢你的留言 😊';
    successMsg.style.opacity = '0';
    successMsg.style.transform = 'translateY(20px)';
    return successMsg;
}

// 鼠标效果初始化
function initializeMouseEffects() {
    let mouseX = 0;
    let mouseY = 0;
    
    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        
        if (Math.random() < 0.1) {
            createMouseFollower(mouseX, mouseY);
        }
    });
}

// 创建鼠标跟随粒子
function createMouseFollower(x, y) {
    const follower = document.createElement('div');
    follower.className = 'mouse-follower';
    follower.style.left = x + 'px';
    follower.style.top = y + 'px';
    document.body.appendChild(follower);
    
    setTimeout(() => {
        follower.style.opacity = '0';
        follower.style.transform = 'scale(0)';
        setTimeout(() => follower.remove(), 300);
    }, 100);
}

// 滚动动画初始化 - 重新设计
function initializeScrollAnimations() {
    const observerOptions = {
        threshold: [0.1, 0.5, 0.9],
        rootMargin: '0px 0px -100px 0px'
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            const element = entry.target;
            
            if (entry.isIntersecting) {
                // 根据交叉比例应用不同的动画强度
                const intersectionRatio = entry.intersectionRatio;
                
                if (intersectionRatio > 0.1) {
                    element.classList.add('visible');
                    
                    // 为文章卡片添加特殊效果
                    if (element.classList.contains('article-card')) {
                        createScrollEntranceEffect(element, intersectionRatio);
                    }
                }
            } else {
                // 可选：当元素离开视口时重置动画
                if (entry.intersectionRatio < 0.05) {
                    element.classList.remove('visible');
                }
            }
        });
    }, observerOptions);
    
    // 初始化所有需要动画的元素
    document.querySelectorAll('.feature-card, .article-card, .info-card').forEach(el => {
        observer.observe(el);
    });
}

// 创建滚动进入效果
function createScrollEntranceEffect(element, intensity) {
    const rect = element.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    // 创建多个粒子效果
    for (let i = 0; i < 8; i++) {
        setTimeout(() => {
            const particle = document.createElement('div');
            particle.style.position = 'fixed';
            particle.style.left = centerX + 'px';
            particle.style.top = centerY + 'px';
            particle.style.width = '6px';
            particle.style.height = '6px';
            particle.style.background = '#00d4ff';
            particle.style.borderRadius = '50%';
            particle.style.boxShadow = '0 0 10px rgba(0, 212, 255, 0.8)';
            particle.style.pointerEvents = 'none';
            particle.style.zIndex = '1000';
            particle.style.opacity = '0';
            
            document.body.appendChild(particle);
            
            const angle = (i / 8) * Math.PI * 2;
            const distance = 100 + Math.random() * 50;
            const endX = Math.cos(angle) * distance;
            const endY = Math.sin(angle) * distance;
            
            requestAnimationFrame(() => {
                particle.style.transition = 'all 1s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
                particle.style.transform = `translate(${endX}px, ${endY}px) scale(0)`;
                particle.style.opacity = '1';
                
                setTimeout(() => {
                    particle.style.opacity = '0';
                    setTimeout(() => particle.remove(), 500);
                }, 500);
            });
        }, i * 50);
    }
}

// 创建增强的文章卡片效果
function createEnhancedCardEffect(card, intersectionRatio) {
    const rect = card.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    // 创建多层波纹效果
    createMultiLayerRipple(centerX, centerY);
    
    // 创建粒子效果
    createCardParticles(card);
    
    // 创建光晕效果
    createCardGlow(card);
    
    // 根据进入视口的比例调整动画强度
    const animationIntensity = Math.min(intersectionRatio * 2, 1);
    card.style.setProperty('--animation-intensity', animationIntensity);
}

// 创建多层波纹效果
function createMultiLayerRipple(x, y) {
    const rippleCount = 3;
    
    for (let i = 0; i < rippleCount; i++) {
        setTimeout(() => {
            const ripple = document.createElement('div');
            ripple.style.position = 'fixed';
            ripple.style.left = x + 'px';
            ripple.style.top = y + 'px';
            ripple.style.width = '0';
            ripple.style.height = '0';
            ripple.style.background = `radial-gradient(circle, rgba(0, 212, 255, ${0.3 - i * 0.1}) 0%, transparent 70%)`;
            ripple.style.borderRadius = '50%';
            ripple.style.transform = 'translate(-50%, -50%)';
            ripple.style.pointerEvents = 'none';
            ripple.style.zIndex = '999';
            ripple.style.transition = `all ${0.8 + i * 0.2}s cubic-bezier(0.25, 0.46, 0.45, 0.94)`;
            
            document.body.appendChild(ripple);
            
            requestAnimationFrame(() => {
                ripple.style.width = `${400 + i * 100}px`;
                ripple.style.height = `${400 + i * 100}px`;
                ripple.style.opacity = '0';
            });
            
            setTimeout(() => ripple.remove(), 1000 + i * 200);
        }, i * 150);
    }
}

// 创建卡片粒子效果
function createCardParticles(card) {
    const rect = card.getBoundingClientRect();
    const particleCount = 15;
    
    for (let i = 0; i < particleCount; i++) {
        setTimeout(() => {
            const particle = document.createElement('div');
            particle.style.position = 'fixed';
            particle.style.width = '4px';
            particle.style.height = '4px';
            particle.style.background = '#00d4ff';
            particle.style.borderRadius = '50%';
            particle.style.boxShadow = '0 0 8px rgba(0, 212, 255, 0.8)';
            particle.style.pointerEvents = 'none';
            particle.style.zIndex = '998';
            
            // 随机起始位置（卡片边缘）
            const side = Math.floor(Math.random() * 4);
            let startX, startY;
            
            switch(side) {
                case 0: // 顶部
                    startX = rect.left + Math.random() * rect.width;
                    startY = rect.top;
                    break;
                case 1: // 右侧
                    startX = rect.right;
                    startY = rect.top + Math.random() * rect.height;
                    break;
                case 2: // 底部
                    startX = rect.left + Math.random() * rect.width;
                    startY = rect.bottom;
                    break;
                case 3: // 左侧
                    startX = rect.left;
                    startY = rect.top + Math.random() * rect.height;
                    break;
            }
            
            particle.style.left = startX + 'px';
            particle.style.top = startY + 'px';
            
            // 目标位置（卡片中心）
            const targetX = rect.left + rect.width / 2;
            const targetY = rect.top + rect.height / 2;
            
            const deltaX = targetX - startX;
            const deltaY = targetY - startY;
            
            document.body.appendChild(particle);
            
            requestAnimationFrame(() => {
                particle.style.transition = 'all 1s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
                particle.style.transform = `translate(${deltaX * 0.3}px, ${deltaY * 0.3}px) scale(0)`;
                particle.style.opacity = '0';
            });
            
            setTimeout(() => particle.remove(), 1000);
        }, i * 50);
    }
}

// 创建卡片光晕效果
function createCardGlow(card) {
    const glow = document.createElement('div');
    glow.style.position = 'absolute';
    glow.style.top = '0';
    glow.style.left = '0';
    glow.style.width = '100%';
    glow.style.height = '100%';
    glow.style.background = 'radial-gradient(circle at center, rgba(0, 212, 255, 0.4) 0%, transparent 70%)';
    glow.style.borderRadius = '15px';
    glow.style.opacity = '0';
    glow.style.pointerEvents = 'none';
    glow.style.zIndex = '3';
    glow.style.transition = 'opacity 0.6s ease';
    
    card.appendChild(glow);
    
    requestAnimationFrame(() => {
        glow.style.opacity = '1';
        setTimeout(() => {
            glow.style.opacity = '0';
            setTimeout(() => glow.remove(), 600);
        }, 400);
    });
}

// 创建特性卡片效果
function createFeatureCardEffect(card) {
    const icon = card.querySelector('.feature-icon');
    if (icon) {
        icon.style.transform = 'scale(0) rotate(180deg)';
        icon.style.transition = 'all 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
        
        requestAnimationFrame(() => {
            icon.style.transform = 'scale(1) rotate(0deg)';
        });
    }
}

// 创建信息卡片效果
function createInfoCardEffect(card) {
    card.style.transform = 'translateX(-50px) rotateY(-15deg)';
    
    requestAnimationFrame(() => {
        card.style.transform = 'translateX(0) rotateY(0deg)';
    });
}

// 键盘导航初始化
function initializeKeyboardNavigation() {
    const pages = document.querySelectorAll('.page');
    
    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
            const currentPage = document.querySelector('.page.active');
            const allPages = Array.from(pages);
            const currentIndex = allPages.indexOf(currentPage);
            
            let nextPageIndex;
            if (e.key === 'ArrowLeft') {
                nextPageIndex = currentIndex > 0 ? currentIndex - 1 : allPages.length - 1;
            } else {
                nextPageIndex = currentIndex < allPages.length - 1 ? currentIndex + 1 : 0;
            }
            
            const nextPage = allPages[nextPageIndex];
            const correspondingNavItem = document.querySelector(`[data-page="${nextPage.id}"]`);
            
            if (correspondingNavItem) {
                correspondingNavItem.click();
            }
        }
    });
}

// 关于页面初始化
function initializeAboutPage() {
    const personalInfo = document.getElementById('personalInfo');
    
    if (personalInfo) {
        setTimeout(() => {
            personalInfo.classList.add('show');
        }, 500);
    }
    
    initializeVideoControls();
}

// 增强视频控制初始化 - 重新编写版本
function initializeVideoControls() {
    const videoContainer = document.getElementById('videoContainer');
    const aboutVideo = document.getElementById('aboutVideo');
    const playButton = document.getElementById('playButton');
    
    if (!videoContainer || !aboutVideo || !playButton) return;
    
    // 添加：保存视频播放位置的变量
    let savedVideoTime = 0;
    
    // 添加：监听视频时间更新事件，保存播放位置
    aboutVideo.addEventListener('timeupdate', () => {
        if (!aboutVideo.paused && !aboutVideo.ended) {
            savedVideoTime = aboutVideo.currentTime;
        }
    });
    
    // 播放按钮点击事件（仅在自动播放失败时显示）
    playButton.addEventListener('click', () => {
        aboutVideo.currentTime = savedVideoTime;
        
        if (aboutVideo.requestFullscreen) {
            aboutVideo.requestFullscreen();
        } else if (aboutVideo.webkitRequestFullscreen) {
            aboutVideo.webkitRequestFullscreen();
        } else if (aboutVideo.msRequestFullscreen) {
            aboutVideo.msRequestFullscreen();
        }
        
        aboutVideo.play();
        playButton.style.opacity = '0';
        setTimeout(() => {
            playButton.style.display = 'none';
        }, 500);
    });
    
    // 视频结束事件
    aboutVideo.addEventListener('ended', () => {
        savedVideoTime = 0;
        
        if (document.exitFullscreen) {
            document.exitFullscreen();
        } else if (document.webkitExitFullscreen) {
            document.webkitExitFullscreen();
        } else if (document.msExitFullscreen) {
            document.msExitFullscreen();
        }
        
        // 显示个人信息区域
        videoContainer.classList.remove('visible');
        
        setTimeout(() => {
            videoContainer.style.display = 'none';
            const personalInfo = document.getElementById('personalInfo');
            if (personalInfo) {
                personalInfo.style.display = 'block';
                personalInfo.style.opacity = '0';
                personalInfo.style.transition = 'opacity 1s ease';
                
                setTimeout(() => {
                    personalInfo.style.opacity = '1';
                    personalInfo.classList.add('active');
                }, 100);
            }
        }, 800);
    });
    
    // 键盘控制
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && document.fullscreenElement) {
            if (document.exitFullscreen) {
                document.exitFullscreen();
            } else if (document.webkitExitFullscreen) {
                document.webkitExitFullscreen();
            } else if (document.msExitFullscreen) {
                document.msExitFullscreen();
            }
        }
    });
    
    // 添加：点击视频区域进入全屏
    aboutVideo.addEventListener('click', () => {
        if (!aboutVideo.paused) {
            if (aboutVideo.requestFullscreen) {
                aboutVideo.requestFullscreen();
            } else if (aboutVideo.webkitRequestFullscreen) {
                aboutVideo.webkitRequestFullscreen();
            } else if (aboutVideo.msRequestFullscreen) {
                aboutVideo.msRequestFullscreen();
            }
        }
    });
}

// 处理关于页面视频显示 - 重新编写版本
function handleAboutPageVideo(isAboutPage) {
    const videoContainer = document.getElementById('videoContainer');
    const aboutVideo = document.getElementById('aboutVideo');
    const playButton = document.getElementById('playButton');
    const personalInfo = document.getElementById('personalInfo');
    
    if (!videoContainer || !aboutVideo || !playButton || !personalInfo) return;
    
    if (isAboutPage) {
        // 显示视频容器
        videoContainer.style.display = 'block';
        
        // 短暂延迟后添加可见类，确保布局计算正确
        setTimeout(() => {
            videoContainer.classList.add('visible');
            
            // 自动播放视频
            aboutVideo.play().then(() => {
                // 视频开始播放后自动进入全屏
                if (aboutVideo.requestFullscreen) {
                    aboutVideo.requestFullscreen();
                } else if (aboutVideo.webkitRequestFullscreen) {
                    aboutVideo.webkitRequestFullscreen();
                } else if (aboutVideo.msRequestFullscreen) {
                    aboutVideo.msRequestFullscreen();
                }
            }).catch(error => {
                console.log('视频自动播放失败:', error);
                // 如果自动播放失败，显示播放按钮
                playButton.style.display = 'block';
            });
        }, 100);
        
        // 隐藏个人信息区域
        personalInfo.style.display = 'none';
        personalInfo.classList.remove('active');
    } else {
        // 隐藏视频容器
        videoContainer.classList.remove('visible');
        
        // 等待动画完成后隐藏
        setTimeout(() => {
            videoContainer.style.display = 'none';
            aboutVideo.pause();
            aboutVideo.currentTime = 0; // 重置视频位置
            
            // 确保退出全屏
            if (document.exitFullscreen) {
                document.exitFullscreen();
            } else if (document.webkitExitFullscreen) {
                document.webkitExitFullscreen();
            } else if (document.msExitFullscreen) {
                document.msExitFullscreen();
            }
        }, 800);
        
        // 隐藏个人信息区域
        personalInfo.style.display = 'none';
        personalInfo.classList.remove('active');
    }
}

// 俄罗斯方块游戏
// 修改游戏对象定义
let tetrisGame = {
    canvas: null,
    ctx: null,
    board: [],
    currentPiece: null,
    nextPiece: null,
    score: 0,
    gameRunning: false,
    gamePaused: false,
    dropInterval: null,
    boardWidth: 10,
    boardHeight: 20,
    blockSize: 30,
    fixedSpawnHeight: 0 // 统一的初始高度
};

// 修改创建方块函数 - 实现新的生成规则
function createPiece() {
    const pieceIndex = Math.floor(Math.random() * tetrisPieces.length);
    const piece = JSON.parse(JSON.stringify(tetrisPieces[pieceIndex]));
    
    // 统一初始高度
    piece.y = tetrisGame.fixedSpawnHeight;
    
    // 随机水平位置（确保方块不会超出边界）
    const maxX = tetrisGame.boardWidth - piece.shape[0].length;
    piece.x = Math.floor(Math.random() * (maxX + 1));
    
    // 随机初始角度（0, 90, 180, 270度）
    const rotations = Math.floor(Math.random() * 4);
    for (let i = 0; i < rotations; i++) {
        piece.shape = rotateShape(piece.shape);
    }
    
    return piece;
}

// 新增：旋转形状的辅助函数
function rotateShape(shape) {
    const rotated = [];
    for (let col = 0; col < shape[0].length; col++) {
        rotated[col] = [];
        for (let row = shape.length - 1; row >= 0; row--) {
            rotated[col].push(shape[row][col]);
        }
    }
    return rotated;
}

// 修改初始化函数 - 确保正确设置
function initializeTetrisGame() {
    tetrisGame.canvas = document.getElementById('tetrisCanvas');
    if (!tetrisGame.canvas) {
        console.error('无法找到游戏画布');
        return;
    }
    
    tetrisGame.ctx = tetrisGame.canvas.getContext('2d');
    
    // 设置canvas尺寸
    tetrisGame.canvas.width = tetrisGame.boardWidth * tetrisGame.blockSize;
    tetrisGame.canvas.height = tetrisGame.boardHeight * tetrisGame.blockSize;
    
    // 初始化游戏板
    tetrisGame.board = Array(tetrisGame.boardHeight).fill().map(() => Array(tetrisGame.boardWidth).fill(0));
    
    // 添加游戏区域背景
    drawGameBackground();
    
    // 自动开始游戏
    setTimeout(() => {
        startGame();
    }, 1000);
}

// 新增：绘制游戏背景
function drawGameBackground() {
    if (!tetrisGame.ctx || !tetrisGame.canvas) return;
    
    // 绘制深色背景
    tetrisGame.ctx.fillStyle = '#0a0a0a';
    tetrisGame.ctx.fillRect(0, 0, tetrisGame.canvas.width, tetrisGame.canvas.height);
    
    // 绘制网格线
    tetrisGame.ctx.strokeStyle = '#1a1a1a';
    tetrisGame.ctx.lineWidth = 0.5;
    
    for (let i = 0; i <= tetrisGame.boardWidth; i++) {
        tetrisGame.ctx.beginPath();
        tetrisGame.ctx.moveTo(i * tetrisGame.blockSize, 0);
        tetrisGame.ctx.lineTo(i * tetrisGame.blockSize, tetrisGame.canvas.height);
        tetrisGame.ctx.stroke();
    }
    
    for (let i = 0; i <= tetrisGame.boardHeight; i++) {
        tetrisGame.ctx.beginPath();
        tetrisGame.ctx.moveTo(0, i * tetrisGame.blockSize);
        tetrisGame.ctx.lineTo(tetrisGame.canvas.width, i * tetrisGame.blockSize);
        tetrisGame.ctx.stroke();
    }
}

// 修改绘制游戏函数
function drawGame() {
    if (!tetrisGame.ctx || !tetrisGame.canvas) return;
    
    // 绘制背景
    drawGameBackground();
    
    // 绘制游戏板上的已固定方块
    for (let row = 0; row < tetrisGame.boardHeight; row++) {
        for (let col = 0; col < tetrisGame.boardWidth; col++) {
            if (tetrisGame.board[row][col]) {
                drawBlock(col, row, tetrisGame.board[row][col]);
            }
        }
    }
    
    // 绘制当前方块
    if (tetrisGame.currentPiece) {
        const piece = tetrisGame.currentPiece;
        for (let row = 0; row < piece.shape.length; row++) {
            for (let col = 0; col < piece.shape[row].length; col++) {
                if (piece.shape[row][col]) {
                    drawBlock(piece.x + col, piece.y + row, piece.color);
                }
            }
        }
    }
}

// 新增：绘制单个方块
function drawBlock(x, y, color) {
    const pixelX = x * tetrisGame.blockSize;
    const pixelY = y * tetrisGame.blockSize;
    
    // 绘制方块主体
    tetrisGame.ctx.fillStyle = color;
    tetrisGame.ctx.fillRect(pixelX + 1, pixelY + 1, tetrisGame.blockSize - 2, tetrisGame.blockSize - 2);
    
    // 绘制高光效果
    tetrisGame.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    tetrisGame.ctx.fillRect(pixelX + 2, pixelY + 2, tetrisGame.blockSize - 6, 2);
    tetrisGame.ctx.fillRect(pixelX + 2, pixelY + 2, 2, tetrisGame.blockSize - 6);
    
    // 绘制阴影效果
    tetrisGame.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    tetrisGame.ctx.fillRect(pixelX + tetrisGame.blockSize - 4, pixelY + 4, 2, tetrisGame.blockSize - 6);
    tetrisGame.ctx.fillRect(pixelX + 4, pixelY + tetrisGame.blockSize - 4, tetrisGame.blockSize - 6, 2);
}

// 修改游戏循环 - 调整下落速度
function gameLoop() {
    if (!tetrisGame.gameRunning || tetrisGame.gamePaused) return;
    
    // 尝试下移方块
    if (!movePiece(0, 1)) {
        // 无法下移，固定方块
        lockPiece();
        
        // 清除完整行
        clearLines();
        
        // 创建新方块（应用新的生成规则）
        tetrisGame.currentPiece = createPiece();
        
        // 检查游戏是否结束
        if (!isValidPosition(tetrisGame.currentPiece.x, tetrisGame.currentPiece.y)) {
            gameOver();
            return;
        }
        
        // 新方块生成后，让AI做决策
        if (tetrisAI.enabled) {
            setTimeout(makeAIDecision, 200);
        }
    }
    
    // 绘制游戏
    drawGame();
    
    // 继续游戏循环（调整速度）
    setTimeout(gameLoop, 800); // 800ms间隔，让游戏更容易观察
}

// 俄罗斯方块形状定义
const tetrisPieces = [
    {
        shape: [
            [1, 1, 1, 1]
        ],
        color: '#00f0f0'
    },
    {
        shape: [
            [1, 1],
            [1, 1]
        ],
        color: '#f0f000'
    },
    {
        shape: [
            [0, 1, 0],
            [1, 1, 1]
        ],
        color: '#a000f0'
    },
    {
        shape: [
            [0, 1, 1],
            [1, 1, 0]
        ],
        color: '#00f000'
    },
    {
        shape: [
            [1, 1, 0],
            [0, 1, 1]
        ],
        color: '#f00000'
    },
    {
        shape: [
            [1, 0, 0],
            [1, 1, 1]
        ],
        color: '#f0a000'
    },
    {
        shape: [
            [0, 0, 1],
            [1, 1, 1]
        ],
        color: '#0000f0'
    }
];

// 移动方块函数
function movePiece(deltaX, deltaY) {
    if (!tetrisGame.currentPiece) return false;
    
    const newX = tetrisGame.currentPiece.x + deltaX;
    const newY = tetrisGame.currentPiece.y + deltaY;
    
    if (isValidPosition(newX, newY)) {
        tetrisGame.currentPiece.x = newX;
        tetrisGame.currentPiece.y = newY;
        return true;
    }
    
    return false;
}

// 碰撞检测函数
function isValidPosition(x, y, piece = tetrisGame.currentPiece) {
    if (!piece) return false;
    
    for (let row = 0; row < piece.shape.length; row++) {
        for (let col = 0; col < piece.shape[row].length; col++) {
            if (piece.shape[row][col]) {
                const boardX = x + col;
                const boardY = y + row;
                
                // 检查边界
                if (boardX < 0 || boardX >= tetrisGame.boardWidth || 
                    boardY < 0 || boardY >= tetrisGame.boardHeight) {
                    return false;
                }
                
                // 检查与已固定方块的碰撞
                if (tetrisGame.board[boardY][boardX]) {
                    return false;
                }
            }
        }
    }
    
    return true;
}

// 固定方块函数
function lockPiece() {
    if (!tetrisGame.currentPiece) return;
    
    const piece = tetrisGame.currentPiece;
    for (let row = 0; row < piece.shape.length; row++) {
        for (let col = 0; col < piece.shape[row].length; col++) {
            if (piece.shape[row][col]) {
                const boardY = piece.y + row;
                const boardX = piece.x + col;
                
                if (boardY >= 0 && boardY < tetrisGame.boardHeight && 
                    boardX >= 0 && boardX < tetrisGame.boardWidth) {
                    tetrisGame.board[boardY][boardX] = piece.color;
                }
            }
        }
    }
}

// 清除完整行函数
function clearLines() {
    let linesCleared = 0;
    
    for (let row = tetrisGame.boardHeight - 1; row >= 0; row--) {
        if (tetrisGame.board[row].every(cell => cell !== 0)) {
            // 移除该行
            tetrisGame.board.splice(row, 1);
            // 在顶部添加新的空行
            tetrisGame.board.unshift(Array(tetrisGame.boardWidth).fill(0));
            linesCleared++;
            row++; // 重新检查当前行（因为上面的行下移了）
        }
    }
    
    if (linesCleared > 0) {
        updateScore(linesCleared);
    }
}

// 修改更新分数函数，同时更新AI面板信息
function updateScore(linesCleared) {
    const points = [0, 100, 300, 500, 800]; // 0, 1, 2, 3, 4行的分数
    tetrisGame.score += points[linesCleared];
    
    // 更新游戏内分数显示
    const scoreDisplay = document.querySelector('.game-score-display');
    if (scoreDisplay) {
        scoreDisplay.textContent = `分数: ${tetrisGame.score}`;
    }
    
    // 更新AI面板分数显示
    const aiScore = document.getElementById('aiScore');
    if (aiScore) {
        aiScore.textContent = tetrisGame.score;
    }
    
    // 更新消除行数显示
    if (linesCleared > 0) {
        const aiLines = document.getElementById('aiLines');
        if (aiLines) {
            const currentLines = parseInt(aiLines.textContent) || 0;
            aiLines.textContent = currentLines + linesCleared;
        }
    }
}

// 修改开始游戏函数，更新AI状态
function startGame() {
    // 重置游戏状态
    tetrisGame.board = Array(tetrisGame.boardHeight).fill().map(() => Array(tetrisGame.boardWidth).fill(0));
    tetrisGame.score = 0;
    tetrisGame.gameRunning = true;
    tetrisGame.gamePaused = false;
    
    // 重置AI统计信息
    const aiLines = document.getElementById('aiLines');
    if (aiLines) {
        aiLines.textContent = '0';
    }
    
    // 创建第一个方块
    tetrisGame.currentPiece = createPiece();
    
    // 更新分数显示
    updateScore(0);
    
    // 更新AI状态
    updateAIStatus(tetrisAI.enabled ? 'AI运行中' : '手动游戏');
    
    // 开始游戏循环
    gameLoop();
}

// 修改游戏结束函数，更新AI状态
function gameOver() {
    tetrisGame.gameRunning = false;
    
    // 更新AI状态
    updateAIStatus('游戏结束');
    
    // 显示游戏结束信息
    setTimeout(() => {
        alert(`游戏结束！最终分数: ${tetrisGame.score}`);
        
        // 2秒后重新开始游戏
        setTimeout(() => {
            startGame();
        }, 2000);
    }, 100);
}

// 键盘控制
function handleKeyPress(event) {
    if (!tetrisGame.gameRunning || !tetrisGame.currentPiece) return;
    
    switch(event.key) {
        case 'ArrowLeft':
            movePiece(-1, 0);
            drawGame();
            break;
        case 'ArrowRight':
            movePiece(1, 0);
            drawGame();
            break;
        case 'ArrowDown':
            if (movePiece(0, 1)) {
                drawGame();
            }
            break;
        case 'ArrowUp':
        case ' ':
            // 旋转方块
            const originalShape = tetrisGame.currentPiece.shape;
            tetrisGame.currentPiece.shape = rotateShape(tetrisGame.currentPiece.shape);
            
            // 如果旋转后位置无效，恢复原状
            if (!isValidPosition(tetrisGame.currentPiece.x, tetrisGame.currentPiece.y)) {
                tetrisGame.currentPiece.shape = originalShape;
            } else {
                drawGame();
            }
            break;
    }
}

// 添加键盘事件监听
document.addEventListener('keydown', handleKeyPress);

// ====================
// AI自动操控系统
// ====================

// AI系统对象
let tetrisAI = {
    enabled: true,
    thinkingTime: 100, // AI思考时间（毫秒）
    currentStrategy: 'balanced', // 策略类型：aggressive, defensive, balanced
    moveQueue: [], // 移动指令队列
    isExecuting: false // 是否正在执行移动
};

// 切换AI面板显示/隐藏
function toggleAIPanel() {
    const aiPanel = document.getElementById('aiPanel');
    const aiToggleBtn = document.querySelector('.ai-toggle-button');
    
    if (aiPanel.style.display === 'none' || aiPanel.style.display === '') {
        aiPanel.style.display = 'block';
        aiToggleBtn.classList.add('active');
    } else {
        aiPanel.style.display = 'none';
        aiToggleBtn.classList.remove('active');
    }
}

// 修改AI启用/禁用函数
function toggleAI() {
    tetrisAI.enabled = !tetrisAI.enabled;
    const aiStatus = document.querySelector('.ai-status');
    const aiToggleBtn = document.querySelector('.ai-toggle-btn');
    const aiStatusValue = document.getElementById('aiStatus');
    
    if (aiStatus) {
        aiStatus.textContent = tetrisAI.enabled ? 'AI: 启用' : 'AI: 禁用';
        aiStatus.style.color = tetrisAI.enabled ? '#00ff00' : '#ff0000';
    }
    
    if (aiToggleBtn) {
        aiToggleBtn.textContent = tetrisAI.enabled ? '禁用AI' : '启用AI';
        aiToggleBtn.style.background = tetrisAI.enabled ? '#ff4444' : '#44ff44';
    }
    
    if (aiStatusValue) {
        aiStatusValue.textContent = tetrisAI.enabled ? '运行中' : '已停止';
        aiStatusValue.style.color = tetrisAI.enabled ? '#00ff00' : '#ff0000';
    }
    
    if (tetrisAI.enabled) {
        console.log('AI控制系统已启用');
        makeAIDecision();
    } else {
        console.log('AI控制系统已禁用');
        tetrisAI.moveQueue = [];
        tetrisAI.isExecuting = false;
    }
}

// AI主决策函数
function makeAIDecision() {
    if (!tetrisAI.enabled || !tetrisGame.gameRunning || !tetrisGame.currentPiece) {
        return;
    }
    
    // 清空之前的移动队列
    tetrisAI.moveQueue = [];
    
    // 获取所有可能的放置位置和评分
    const possibleMoves = getAllPossibleMoves();
    
    if (possibleMoves.length === 0) {
        return;
    }
    
    // 根据策略选择最佳移动
    const bestMove = selectBestMove(possibleMoves);
    
    if (bestMove) {
        // 生成移动指令序列
        generateMoveSequence(bestMove);
        
        // 执行移动序列
        executeMoveSequence();
    }
}

// 获取所有可能的移动
function getAllPossibleMoves() {
    const moves = [];
    const piece = tetrisGame.currentPiece;
    
    // 尝试所有旋转状态
    for (let rotation = 0; rotation < 4; rotation++) {
        const rotatedShape = getRotatedShape(piece.shape, rotation);
        
        // 尝试所有水平位置
        for (let x = 0; x < tetrisGame.boardWidth; x++) {
            // 找到该位置的最小Y坐标（方块能放置的最低位置）
            let y = 0;
            while (y < tetrisGame.boardHeight && isValidPositionAt(x, y, rotatedShape)) {
                y++;
            }
            y--; // 回到最后有效位置
            
            if (y >= 0) {
                // 评估这个位置的分数
                const score = evaluatePosition(x, y, rotatedShape);
                moves.push({
                    x: x,
                    y: y,
                    rotation: rotation,
                    score: score,
                    shape: rotatedShape
                });
            }
        }
    }
    
    return moves;
}

// 获取旋转后的形状
function getRotatedShape(originalShape, rotations) {
    let shape = originalShape;
    for (let i = 0; i < rotations; i++) {
        shape = rotateShape(shape);
    }
    return shape;
}

// 检查指定位置是否有效
function isValidPositionAt(x, y, shape) {
    for (let row = 0; row < shape.length; row++) {
        for (let col = 0; col < shape[row].length; col++) {
            if (shape[row][col]) {
                const boardX = x + col;
                const boardY = y + row;
                
                if (boardX < 0 || boardX >= tetrisGame.boardWidth || 
                    boardY < 0 || boardY >= tetrisGame.boardHeight) {
                    return false;
                }
                
                if (tetrisGame.board[boardY][boardX]) {
                    return false;
                }
            }
        }
    }
    return true;
}

// 评估位置分数（核心AI算法）
function evaluatePosition(x, y, shape) {
    // 创建临时游戏板来模拟这个放置
    const tempBoard = JSON.parse(JSON.stringify(tetrisGame.board));
    
    // 放置方块到临时游戏板
    for (let row = 0; row < shape.length; row++) {
        for (let col = 0; col < shape[row].length; col++) {
            if (shape[row][col]) {
                const boardY = y + row;
                const boardX = x + col;
                if (boardY >= 0 && boardY < tetrisGame.boardHeight && 
                    boardX >= 0 && boardX < tetrisGame.boardWidth) {
                    tempBoard[boardY][boardX] = 1; // 用1表示有方块
                }
            }
        }
    }
    
    // 计算各种评估指标
    const linesCleared = simulateClearLines(tempBoard);
    const maxHeight = getMaxHeight(tempBoard);
    const holes = countHoles(tempBoard);
    const bumpiness = getBumpiness(tempBoard);
    
    // 根据策略调整权重
    let weights;
    switch (tetrisAI.currentStrategy) {
        case 'aggressive':
            weights = { lines: 1000, height: -50, holes: -300, bumpiness: -20 };
            break;
        case 'defensive':
            weights = { lines: 500, height: -100, holes: -500, bumpiness: -50 };
            break;
        default: // balanced
            weights = { lines: 750, height: -75, holes: -400, bumpiness: -35 };
    }
    
    // 计算总分
    const totalScore = 
        linesCleared * weights.lines +
        maxHeight * weights.height +
        holes * weights.holes +
        bumpiness * weights.bumpiness;
    
    return totalScore;
}

// 模拟清除行并返回清除的行数
function simulateClearLines(board) {
    let linesCleared = 0;
    const tempBoard = JSON.parse(JSON.stringify(board));
    
    for (let row = tempBoard.length - 1; row >= 0; row--) {
        if (tempBoard[row].every(cell => cell !== 0)) {
            tempBoard.splice(row, 1);
            tempBoard.unshift(Array(tetrisGame.boardWidth).fill(0));
            linesCleared++;
            row++;
        }
    }
    
    return linesCleared;
}

// 获取游戏板的最大高度
function getMaxHeight(board) {
    for (let row = 0; row < board.length; row++) {
        for (let col = 0; col < board[row].length; col++) {
            if (board[row][col] !== 0) {
                return board.length - row;
            }
        }
    }
    return 0;
}

// 计算空洞数量
function countHoles(board) {
    let holes = 0;
    
    for (let col = 0; col < tetrisGame.boardWidth; col++) {
        let foundBlock = false;
        for (let row = 0; row < tetrisGame.boardHeight; row++) {
            if (board[row][col] !== 0) {
                foundBlock = true;
            } else if (foundBlock) {
                holes++;
            }
        }
    }
    
    return holes;
}

// 计算凹凸度（列高度差异）
function getBumpiness(board) {
    const heights = [];
    
    for (let col = 0; col < tetrisGame.boardWidth; col++) {
        let height = 0;
        for (let row = 0; row < tetrisGame.boardHeight; row++) {
            if (board[row][col] !== 0) {
                height = tetrisGame.boardHeight - row;
                break;
            }
        }
        heights.push(height);
    }
    
    let bumpiness = 0;
    for (let i = 0; i < heights.length - 1; i++) {
        bumpiness += Math.abs(heights[i] - heights[i + 1]);
    }
    
    return bumpiness;
}

// 选择最佳移动
function selectBestMove(moves) {
    if (moves.length === 0) return null;
    
    // 按分数排序
    moves.sort((a, b) => b.score - a.score);
    
    // 返回分数最高的移动
    return moves[0];
}

// 生成移动指令序列
function generateMoveSequence(targetMove) {
    const currentPiece = tetrisGame.currentPiece;
    const currentX = currentPiece.x;
    const currentY = currentPiece.y;
    
    // 计算需要的旋转次数
    let rotationsNeeded = targetMove.rotation;
    
    // 计算需要的水平移动
    const horizontalMoves = targetMove.x - currentX;
    
    // 生成指令序列
    for (let i = 0; i < rotationsNeeded; i++) {
        tetrisAI.moveQueue.push('rotate');
    }
    
    // 水平移动
    if (horizontalMoves > 0) {
        for (let i = 0; i < horizontalMoves; i++) {
            tetrisAI.moveQueue.push('right');
        }
    } else if (horizontalMoves < 0) {
        for (let i = 0; i < Math.abs(horizontalMoves); i++) {
            tetrisAI.moveQueue.push('left');
        }
    }
    
    // 最后添加快速下落
    tetrisAI.moveQueue.push('drop');
}

// 执行移动指令序列
function executeMoveSequence() {
    if (tetrisAI.moveQueue.length === 0 || tetrisAI.isExecuting) {
        return;
    }
    
    tetrisAI.isExecuting = true;
    executeNextMove();
}

// 执行下一个移动
function executeNextMove() {
    if (tetrisAI.moveQueue.length === 0 || !tetrisAI.enabled) {
        tetrisAI.isExecuting = false;
        return;
    }
    
    const move = tetrisAI.moveQueue.shift();
    
    switch (move) {
        case 'left':
            movePiece(-1, 0);
            break;
        case 'right':
            movePiece(1, 0);
            break;
        case 'rotate':
            const originalShape = tetrisGame.currentPiece.shape;
            tetrisGame.currentPiece.shape = rotateShape(tetrisGame.currentPiece.shape);
            if (!isValidPosition(tetrisGame.currentPiece.x, tetrisGame.currentPiece.y)) {
                tetrisGame.currentPiece.shape = originalShape;
            }
            break;
        case 'drop':
            // 快速下落到底部
            while (movePiece(0, 1)) {
                // 继续下落
            }
            tetrisAI.isExecuting = false;
            drawGame();
            return;
    }
    
    drawGame();
    
    // 继续执行下一个移动
    setTimeout(executeNextMove, tetrisAI.thinkingTime);
}

// 修改游戏循环，集成AI决策
function gameLoop() {
    if (!tetrisGame.gameRunning || tetrisGame.gamePaused) return;
    
    // 尝试下移方块
    if (!movePiece(0, 1)) {
        // 无法下移，固定方块
        lockPiece();
        
        // 清除完整行
        clearLines();
        
        // 创建新方块（应用新的生成规则）
        tetrisGame.currentPiece = createPiece();
        
        // 检查游戏是否结束
        if (!isValidPosition(tetrisGame.currentPiece.x, tetrisGame.currentPiece.y)) {
            gameOver();
            return;
        }
        
        // 新方块生成后，让AI做决策
        if (tetrisAI.enabled) {
            setTimeout(makeAIDecision, 200);
        }
    }
    
    // 绘制游戏
    drawGame();
    
    // 继续游戏循环
    setTimeout(gameLoop, 800);
}

// 修改添加AI控制界面函数
function addAIControls() {
    // 创建左上角的AI控制按钮（默认隐藏）
    const aiToggleBtn = document.createElement('div');
    aiToggleBtn.className = 'ai-toggle-button';
    aiToggleBtn.innerHTML = '🤖';
    aiToggleBtn.onclick = toggleAIPanel;
    document.body.appendChild(aiToggleBtn);
    
    // 创建AI控制面板（默认隐藏）
    const aiPanel = document.createElement('div');
    aiPanel.className = 'ai-control-panel';
    aiPanel.id = 'aiPanel';
    aiPanel.innerHTML = `
        <div class="ai-panel-header">
            <h3>AI游戏控制</h3>
            <button class="close-panel" onclick="toggleAIPanel()">×</button>
        </div>
        <div class="ai-status-container">
            <div class="ai-status">AI: 禁用</div>
            <button class="ai-toggle-btn" onclick="toggleAI()">启用AI</button>
        </div>
        <div class="ai-strategy-container">
            <label>策略模式:</label>
            <select id="aiStrategy" onchange="changeAIStrategy(this.value)">
                <option value="balanced">平衡模式</option>
                <option value="aggressive">激进模式</option>
                <option value="defensive">保守模式</option>
            </select>
        </div>
        <div class="ai-info">
            <div class="info-item">
                <span class="info-label">当前分数:</span>
                <span class="info-value" id="aiScore">0</span>
            </div>
            <div class="info-item">
                <span class="info-label">消除行数:</span>
                <span class="info-value" id="aiLines">0</span>
            </div>
            <div class="info-item">
                <span class="info-label">游戏状态:</span>
                <span class="info-value" id="aiStatus">等待中</span>
            </div>
        </div>
    `;
    
    document.body.appendChild(aiPanel);
}

// 改变AI策略
function changeAIStrategy(strategy) {
    tetrisAI.currentStrategy = strategy;
    console.log('AI策略已更改为:', strategy);
}

// 修改游戏状态更新函数
function updateAIStatus(status) {
    const aiStatus = document.getElementById('aiStatus');
    if (aiStatus) {
        aiStatus.textContent = status;
    }
}

// 修改游戏初始化函数，添加AI状态更新
function initializeTetrisGame() {
    tetrisGame.canvas = document.getElementById('tetrisCanvas');
    if (!tetrisGame.canvas) {
        console.error('无法找到游戏画布');
        return;
    }
    
    tetrisGame.ctx = tetrisGame.canvas.getContext('2d');
    
    // 设置canvas尺寸
    tetrisGame.canvas.width = tetrisGame.boardWidth * tetrisGame.blockSize;
    tetrisGame.canvas.height = tetrisGame.boardHeight * tetrisGame.blockSize;
    
    // 初始化游戏板
    tetrisGame.board = Array(tetrisGame.boardHeight).fill().map(() => Array(tetrisGame.boardWidth).fill(0));
    
    // 添加游戏区域背景
    drawGameBackground();
    
    // 添加AI控制界面
    addAIControls();
    
    // 初始化AI状态显示
    updateAIStatus('等待开始');
    
    // 自动开始游戏
    setTimeout(() => {
        startGame();
    }, 1000);
}

// 修改AI控制样式
const aiStyles = `
/* AI控制按钮 - 左上角浮动按钮 */
.ai-toggle-button {
    position: fixed;
    top: 100px;
    left: 20px;
    width: 50px;
    height: 50px;
    background: rgba(0, 0, 0, 0.8);
    border: 2px solid #00d4ff;
    border-radius: 50%;
    color: #00d4ff;
    font-size: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    z-index: 1001;
    transition: all 0.3s ease;
    box-shadow: 0 4px 15px rgba(0, 212, 255, 0.3);
}

.ai-toggle-button:hover {
    background: rgba(0, 212, 255, 0.2);
    transform: scale(1.1);
    box-shadow: 0 6px 20px rgba(0, 212, 255, 0.5);
}

.ai-toggle-button.active {
    background: rgba(0, 212, 255, 0.3);
    border-color: #ffffff;
    color: #ffffff;
}

/* AI控制面板 */
.ai-control-panel {
    position: fixed;
    top: 160px;
    left: 20px;
    width: 280px;
    background: rgba(0, 0, 0, 0.9);
    border: 1px solid #00d4ff;
    border-radius: 10px;
    padding: 20px;
    color: white;
    font-size: 14px;
    z-index: 1000;
    display: none;
    backdrop-filter: blur(10px);
    box-shadow: 0 8px 32px rgba(0, 212, 255, 0.3);
}

.ai-panel-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 15px;
    padding-bottom: 10px;
    border-bottom: 1px solid rgba(0, 212, 255, 0.3);
}

.ai-panel-header h3 {
    margin: 0;
    color: #00d4ff;
    font-size: 16px;
}

.close-panel {
    background: none;
    border: none;
    color: #ffffff;
    font-size: 20px;
    cursor: pointer;
    padding: 0;
    width: 30px;
    height: 30px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    transition: all 0.3s ease;
}

.close-panel:hover {
    background: rgba(255, 255, 255, 0.1);
    color: #ff4444;
}

.ai-status-container {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 15px;
}

.ai-status {
    font-weight: bold;
    color: #ff0000;
}

.ai-toggle-btn {
    background: #44ff44;
    color: white;
    border: none;
    padding: 6px 12px;
    border-radius: 5px;
    cursor: pointer;
    font-size: 12px;
    font-weight: bold;
    transition: all 0.3s ease;
}

.ai-toggle-btn:hover {
    transform: scale(1.05);
    box-shadow: 0 2px 8px rgba(68, 255, 68, 0.4);
}

.ai-strategy-container {
    margin-bottom: 15px;
}

.ai-strategy-container label {
    display: block;
    margin-bottom: 5px;
    color: #a0a0a0;
    font-size: 12px;
}

.ai-strategy-container select {
    width: 100%;
    background: rgba(0, 0, 0, 0.8);
    color: white;
    border: 1px solid #00d4ff;
    padding: 8px;
    border-radius: 5px;
    font-size: 12px;
}

.ai-info {
    background: rgba(0, 0, 0, 0.5);
    border-radius: 8px;
    padding: 15px;
}

.info-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
}

.info-item:last-child {
    margin-bottom: 0;
}

.info-label {
    color: #a0a0a0;
    font-size: 12px;
}

.info-value {
    color: #00d4ff;
    font-weight: bold;
    font-size: 12px;
}

/* 移除旧的AI控制样式 */
.ai-controls {
    display: none !important;
}
`;

// 移除旧的样式并添加新的样式
const existingStyle = document.querySelector('style[data-ai-styles]');
if (existingStyle) {
    existingStyle.remove();
}

const styleElement = document.createElement('style');
styleElement.textContent = aiStyles;
styleElement.setAttribute('data-ai-styles', 'true');
document.head.appendChild(styleElement);

// 显示图片功能
function showImage(type) {
    // 创建新窗口
    const newWindow = window.open('', '_blank', 'width=800,height=600,scrollbars=yes,resizable=yes');
    
    // 根据类型设置图片路径
    let imagePath = '';
    let title = '';
    
    switch(type) {
        case 'wechat':
            imagePath = 'images/微信.png';  // 微信二维码图片路径
            title = '微信二维码';
            break;
        case 'qq':
            imagePath = 'images/QQ.png';      // QQ二维码图片路径
            title = 'QQ二维码';
            break;
        default:
            imagePath = 'images/default.jpg';
            title = '二维码';
    }
    
    // 创建HTML内容
    const htmlContent = `
        <!DOCTYPE html>
        <html lang="zh-CN">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>${title}</title>
            <style>
                body {
                    margin: 0;
                    padding: 20px;
                    font-family: Arial, sans-serif;
                    background-color: #f5f5f5;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    min-height: 100vh;
                }
                .container {
                    text-align: center;
                    background: white;
                    padding: 30px;
                    border-radius: 10px;
                    box-shadow: 0 4px 6px rgba(0,0,0,0.1);
                    max-width: 600px;
                    width: 100%;
                }
                h1 {
                    color: #333;
                    margin-bottom: 30px;
                }
                .image-container {
                    margin: 20px 0;
                }
                img {
                    max-width: 100%;
                    height: auto;
                    border: 1px solid #ddd;
                    border-radius: 5px;
                }
                .description {
                    color: #666;
                    margin-top: 20px;
                    font-size: 14px;
                }
                .close-btn {
                    margin-top: 20px;
                    padding: 10px 20px;
                    background: #007bff;
                    color: white;
                    border: none;
                    border-radius: 5px;
                    cursor: pointer;
                }
                .close-btn:hover {
                    background: #0056b3;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <h1>${title}</h1>
                <div class="image-container">
                    <img src="${imagePath}" alt="${title}" onerror="this.src='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgZmlsbD0iI2Y0ZjRmNCIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LXNpemU9IjE2IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSIgZmlsbD0iIzk5OSI+5Y+q5py65Zu+5YOP6aKY5LiK5piv5LiN5ZCM6IKl5LiN5ZCM6IKlPC90ZXh0Pjwvc3ZnPg=='">
                </div>
                <div class="description">
                    ${type === 'wechat' ? '请使用微信扫描上方二维码添加好友' : '请使用QQ扫描上方二维码添加好友'}
                </div>
                <button class="close-btn" onclick="window.close()">关闭页面</button>
            </div>
        </body>
        </html>
    `;
    
    // 写入HTML内容到新窗口
    newWindow.document.write(htmlContent);
    newWindow.document.close();
}