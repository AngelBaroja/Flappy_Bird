class Escena extends Phaser.Scene {

    constructor(){         // Método Constructor de JavaScript
        super('Escena');   // Llamada al Constructor Padre
    }

    preload() {
        resize();
        window.addEventListener('resize', resize, false);
        this.load.image('fondo', '../img/espacio1.jpg');
        this.load.image('fondo2', '../img/planetas2.png');
        this.load.image('astronauta', '../img/astronauta.png');
        this.load.spritesheet('heroe', '../img/heroe.png', {
            frameWidth: 50,
            frameHeight: 50
        });
        this.load.spritesheet('heroeCayendo', '../img/heroeCayendo2.png', {
            frameWidth: 50,
            frameHeight: 50
        });
        this.load.image('pipe0', '../img/pipe0.png');
        this.load.image('pipeAbajo0', '../img/pipeAbajo0.png');
        this.load.image('pipeArriba0', '../img/pipeArriba0.png');

        this.load.image('pipe1', '../img/pipe1.png');
        this.load.image('pipeAbajo1', '../img/pipeAbajo1.png');
        this.load.image('pipeArriba1', '../img/pipeArriba1.png');

        this.load.audio('musica', '../sound/Phaze.mp3');
        this.load.audio('nivel++', '../sound/Space woosh.mp3');
        this.load.audio('choque0', '../sound/Metal Heavy Impact 04.wav');
        this.load.audio('choque1', '../sound/Metal drum.mp3');
        this.load.audio('choqueParedes1', '../sound/Ooooh Reactions Male 01.mp3');
        this.load.audio('choqueParedes2', '../sound/Ooooh Reactions Male 02.mp3');

    }

    create() {
        AudioSingleton.getInstance(this).reproducirMusica();
        AudioSingleton.getInstance(this).iniciarMusica();
        
        // Fondo lejano
        this.bg = this.add.tileSprite(480, 320, 960, 640, 'fondo').setScrollFactor(0).setDepth(0);
        // Fondo cercano 
        this.bg2 = this.add.tileSprite(480, 320, 650, 429, 'fondo2').setScrollFactor(0).setScale(1.5).setDepth(1);

        

        this.player = this.physics.add.sprite(50, 200, 'heroe').setDepth(4);
        this.player.setDisplayOrigin(25, 25);
        this.player.body.setSize(35, 30); // Ajusta el tamaño del cuerpo de colisión
       

        this.nivel = 1;
        this.nivelTexto = this.add.text(100, 50, 'NIVEL 01', {
            fontFamily: '"Share Tech Mono", monospace',
            fontSize: '32px',
            color: '#00ff41',
            stroke: '#003300',
            strokeThickness: 2
        }).setOrigin(0.5).setDepth(6);

        this.anims.create({
            key: 'volar',
            frames: this.anims.generateFrameNumbers('heroe', {
                start: 0,
                end: 1
            }),
            frameRate: 7,
            repeat: -1,
        });
        this.player.anims.play('volar');

        this.anims.create({
            key: 'cayendo',
            frames: this.anims.generateFrameNumbers('heroeCayendo', {
                start: 0,
                end: 3
            }),
            frameRate: 3,
            repeat: 0,
        });         

        this.anims.create({
            key: 'saltar',
            frames: this.anims.generateFrameNumbers('heroe', {
                start: 2,
                end: 2
            }),
            frameRate: 5,
            repeat: 1,
        });
       
        this.input.keyboard.on('keydown', (event) => {
            if (event.keyCode === 32) {
                this.saltar();
            }
        });
        
        this.input.on('pointerdown', () => this.saltar());
        //Nueva columna
        this.columnas = this.physics.add.group();
        this.time.delayedCall(1000, this.nuevaColumna, [], this);
        this.velocidadAparicionColumna = 3000;
        this.time.addEvent({
            delay: 8000, // 10 segundos
            callback: this.cambiarDificultad,
            callbackScope: this,
            loop: true 
        });          

        this.player.on('animationcomplete', this.animationComplete, this);

        this.physics.world.setBoundsCollision(true);
        this.muerto = false;        
        
        this.physics.world.on('worldbounds', (body) => {
            if (this.muerto) return;
            this.muerto = true;

            if (Phaser.Math.Between(1,2)==1) {
                this.sound.play("choqueParedes1",{volume:0.6}); 
            } else {
                this.sound.play("choqueParedes2",{volume:0.6}); 
            }
            this.player.anims.stop(); // corta cualquier animación previa
            this.player.play('cayendo', true).on('animationcomplete', () => {
                this.player.setFrame(3);// Mantiene la ultima animacion de caida
            }); // true = fuerza reproducción
            this.player.setVelocity(0, 0); // Detiene el movimiento del jugador
            this.detenerColumnas();
            this.time.delayedCall(5000, () => {
                this.scene.start('perderScene');
            });
        });

        this.player.setCollideWorldBounds(true);
        this.player.body.onWorldBounds = true;
        this.astronautas = this.physics.add.group();
        this.time.addEvent({
            delay: Phaser.Math.Between(8000, 10000), // cada 5-10 segundos
            callback: this.crearAstronauta,
            callbackScope: this,
            loop: true
        });
    }; // fin create

    crearAstronauta() {
        if (this.muerto) return;

        // altura aleatoria
        const y = Phaser.Math.Between(50, 590);

        const astro = this.astronautas.create(1000, y, 'astronauta');

        // tamaño más chico
        astro.setScale(Phaser.Math.Between(20,30 )/100);

        // sin gravedad
        astro.body.allowGravity = false;

        // velocidad hacia la izquierda
        astro.setVelocityX(-Phaser.Math.Between(80, 100));

        // astronauta detras del jugador
        astro.setDepth(2);
        
        // rotación
        astro.setAngularVelocity(Phaser.Math.Between(-100, 100)); // giro aleatorio

        // opcional: leve flotación vertical
        this.tweens.add({
            targets: astro,
            y: y + Phaser.Math.Between(-30, 30),
            duration: 2000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        // destruir cuando sale de pantalla
        astro.setCollideWorldBounds(false);
    }

    saltar() {
        if (this.muerto) return;
        this.player.setVelocityY(-280);
        this.player.play('saltar');
    }

    animationComplete(animation, frame, sprite) {
        if (this.muerto) return;
        if (animation.key === 'saltar') {
            this.player.play('volar');
        }
    }

    nuevaColumna() {
        if (this.muerto) return;
        
        const columna = this.columnas;

        const hueco = Math.floor(Math.random() * 5) + 1;

        const aleatorio = Math.floor(Math.random() * 2);

        for (let i = 0; i < 8; i++) {

            //El agujero son 3 casillas
            if (i !== hueco && i !== hueco + 1) {
                let cubo;
                if (i == hueco - 1) {
                    cubo = columna.create(960, i * 100, `pipeArriba${aleatorio}`).setDepth(3);
                } else if (i == hueco + 2) {
                    cubo = columna.create(960, i * 100, `pipeAbajo${aleatorio}`).setDepth(3);
                } else {
                    cubo = columna.create(960, i * 100, `pipe${aleatorio}`).setDepth(3);
                }
                
                cubo.variante = aleatorio;

                cubo.body.allowGravity = false;
            }
        }
        columna.setVelocityX(-200);
        columna.checkWorldBounds = true;
        columna.outOfBoundsKill = true;
        this.time.delayedCall(this.velocidadAparicionColumna, this.nuevaColumna, [], this);
        this.physics.add.overlap(this.player, columna, this.hitColumna, null, this);
    }

    cambiarDificultad(){
        if (this.muerto) return;
        this.velocidadAparicionColumna -= 200; //  más velocidad cada 10 segundos
        
        this.nivel++;
        const nivelStr = String(this.nivel).padStart(2, '0');
        this.nivelTexto.setText('NIVEL ' + nivelStr);
        
        this.sound.play("nivel++",{
           volume:0.3
        });
        // Animación de escala: crece y vuelve a su tamaño normal
        this.tweens.add({
            targets: this.nivelTexto,
            scaleX: 1.8,
            scaleY: 1.8,
            duration: 200,        // tiempo en crecer (ms)
            yoyo: true,           // vuelve solo al tamaño original
            ease: 'Bounce.Out'    // efecto de rebote
        });
    
    } 
    

    hitColumna(player,cubo) {
        if (this.muerto) return;
        this.muerto = true;

       
        let numeroAleatorio =Phaser.Math.Between(1,2);
        if (cubo.variante == 0) {
            this.sound.play("choque0", { volume: 0.4 });
            if (numeroAleatorio==1) {
                this.sound.play("choqueParedes1",{volume:0.6}); 
            } else {
                this.sound.play("choqueParedes2",{volume:0.6}); 
            }
        } else {            
            this.sound.play("choque1", { volume: 0.4 });
            if (numeroAleatorio==1) {
                this.sound.play("choqueParedes1",{volume:0.6}); 
            } else {
                this.sound.play("choqueParedes2",{volume:0.6}); 
            }
           
        }

        this.player.anims.stop(); // corta cualquier animación previa
        this.player.play('cayendo', true); // true = fuerza reproducción
        this.player.setVelocity(0, 0);
        this.detenerColumnas();
            this.time.delayedCall(5000, () => {
                
                this.scene.start('perderScene');
            });
    }
    detenerColumnas() {
        this.columnas.children.iterate((cubo) => {
            if (cubo) {
                cubo.setVelocityX(0);
            }
        });
    }

    update(time) {
        //this.bg.tilePositionX = time * 0.1;
        this.bg.tilePositionX += 0.3;
        this.bg2.tilePositionX += 1;


        this.astronautas.children.iterate((astro) => {
        if (astro && astro.x < -100) {
                astro.destroy();
            }
        });
    }
}

class PerderEscena extends Phaser.Scene {
    constructor() {
        super({
            key: 'perderScene'
        });
    }

    preload() {
        this.load.image('perder', '../img/GameOver.png');
    }

    create() {
         AudioSingleton.getInstance(this).detenerMusica();
        this.add.image(480, 320, 'perder').setScale(0.6);
        
        this.input.keyboard.on('keydown', function (event) {
            if (event.keyCode === 32) {
                this.scene.volverAJugar();
            }
        });

        this.input.on('pointerdown', () => this.volverAJugar())
    }

    volverAJugar() {
        this.scene.start('Escena');
    }
}

function resize() {
    const canvas = document.querySelector("canvas");
    const windowWidth = window.innerWidth;
    const windowHeight = window.innerHeight;

    const windowRatio = windowWidth / windowHeight;
    const gameRatio = config.width / config.height;
    if (windowRatio < gameRatio) {
        canvas.style.width = `${windowWidth}px`;
        canvas.style.height = `${windowWidth / gameRatio}px`;
    } else {
        canvas.style.width = `${windowHeight * gameRatio}px`;
        canvas.style.height = `${windowHeight}px`;
    }
}

const config = {
    type: Phaser.AUTO,
    width: 960,
    height: 640,
    scene: [Escena, PerderEscena],
    physics: {
        default: 'arcade',
        arcade: {
            gravity: {
                y: 400, 
                
            }
        },       
    },
};

new Phaser.Game(config);