let config = {
  type: Phaser.AUTO,
  width: 800,
  height: 600,
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: 300 },
      debug: false
    }
  },
  scene: {
    preload: preload,
    create: create,
    update: update
  }
};

let game = new Phaser.Game(config);

// ----------------------
// GLOBAL VARS
// ----------------------
let score = 0;
let highScore = 0;
let scoreText;
let highScoreText;

// ----------------------
// PRELOAD
// ----------------------
function preload () {
  this.load.image('background', 'assets/assets/background.png');
  this.load.image('road', 'assets/assets/road.png');
  this.load.image('column', 'assets/assets/column.png');
  this.load.spritesheet('bird', 'assets/assets/bird.png', { frameWidth: 64, frameHeight: 96 });
}

// ----------------------
// CREATE
// ----------------------
function create () { 
  // Scene state variables
  this.hasLanded = false;
  this.hasBumped = false;
  this.isGameStarted = false;

  const background = this.add.image(0, 0, 'background').setOrigin(0, 0);

  this.roads = this.physics.add.staticGroup();
  this.topColumns = this.physics.add.staticGroup({
    key: 'column',
    repeat: 1,
    setXY: { x: 200, y: 0, stepX: 300 }
  });
  this.bottomColumns = this.physics.add.staticGroup({
    key: 'column',
    repeat: 1,
    setXY: { x: 350, y: 400, stepX: 300 },
  });

  const road = this.roads.create(400, 568, 'road').setScale(2).refreshBody();

  this.bird = this.physics.add.sprite(0, 50, 'bird').setScale(2);
  this.bird.setBounce(0.2);
  this.bird.setCollideWorldBounds(true);

  this.physics.add.collider(this.bird, road);
  this.physics.add.overlap(this.bird, road, () => this.hasLanded = true, null, this);

  this.physics.add.overlap(this.bird, this.topColumns, () => this.hasBumped = true, null, this);
  this.physics.add.overlap(this.bird, this.bottomColumns, () => this.hasBumped = true, null, this);

  this.physics.add.collider(this.bird, this.topColumns);
  this.physics.add.collider(this.bird, this.bottomColumns);

  // Input
  this.cursors = this.input.keyboard.createCursorKeys();

  // Message text
  this.messageToPlayer = this.add.text(0, 0, `Instructions: Press space bar to start`, {
    fontFamily: '"Comic Sans MS", Times, serif',
    fontSize: "20px",
    color: "white",
    backgroundColor: "black"
  });
  Phaser.Display.Align.In.BottomCenter(this.messageToPlayer, background, 0, 50);

  // Score text
  score = 0;
  scoreText = this.add.text(16, 16, 'Score: 0', {
    fontFamily: '"Comic Sans MS", Times, serif',
    fontSize: '24px',
    fill: '#fff'
  });

  highScoreText = this.add.text(16, 48, 'High Score: ' + highScore, {
    fontFamily: '"Comic Sans MS", Times, serif',
    fontSize: '20px',
    fill: '#fff'
  });

  // Reset score flags for columns
  this.topColumns.children.iterate(c => c.scored = false);
  this.bottomColumns.children.iterate(c => c.scored = false);
}

// ----------------------
// UPDATE
// ----------------------
function update () {
  let bird = this.bird;
  let cursors = this.cursors;

  if (cursors.up.isDown && !this.hasLanded && !this.hasBumped) {
    bird.setVelocityY(-160);
  }

  if (!this.hasLanded && !this.hasBumped) {
    bird.body.velocity.x = 50;
  }

  if (this.hasLanded || this.hasBumped || !this.isGameStarted) {
    bird.body.velocity.x = 0;
  }

  if (cursors.space.isDown && !this.isGameStarted) {
    this.isGameStarted = true;
    this.messageToPlayer.text =
      'Instructions: Press the "^" button to stay upright\nAnd don\'t hit the columns or ground';
  }

  if (!this.isGameStarted) {
    bird.setVelocityY(-160);
  }

  // ----------------------
  // SCORE HANDLING
  // ----------------------
  if (this.isGameStarted && !this.hasLanded && !this.hasBumped) {
    this.topColumns.children.iterate(column => {
      if (!column.scored && bird.x > column.x) {
        score += 1;
        scoreText.setText('Score: ' + score);
        column.scored = true;
      }
    });
    this.bottomColumns.children.iterate(column => {
      if (!column.scored && bird.x > column.x) {
        score += 1;
        scoreText.setText('Score: ' + score);
        column.scored = true;
      }
    });
  }

  if (this.hasLanded || this.hasBumped) {
    this.messageToPlayer.text = `Oh no! You crashed!\nPress SPACE to restart`;

    if (cursors.space.isDown) {
      if (score > highScore) {
        highScore = score;
      }
      this.scene.restart();
    }
  }

  if (bird.x > 750) {
    bird.setVelocityY(40);
    this.messageToPlayer.text = `Congrats! You won!\nPress SPACE to restart`;

    if (cursors.space.isDown) {
      if (score > highScore) {
        highScore = score;
      }
      this.scene.restart();
    }
  }

  // Keep high score display updated
  highScoreText.setText('High Score: ' + highScore);
}



