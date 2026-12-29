pins.onPulsed(DigitalPin.P2, PulseValue.High, function () {
    if (mode != 1) {
        return
    }
    if (state == 2) {
        startRound()
    } else if (state == 3 && active) {
        if (input.runningTime() - shieldAt < 2000) {
            return
        }
        hp += 0 - 1
        music.playTone(147, 80)
        if (hp <= 0) {
            endRound(false)
        } else {
            draw()
        }
    }
})
function sendPulses (n: number) {
    control.inBackground(function () {
        for (let j = 0; j < n; j++) {
            pins.digitalWritePin(DigitalPin.P1, 1)
            basic.pause(35)
            pins.digitalWritePin(DigitalPin.P1, 0)
            basic.pause(35)
        }
    })
}
function reroll () {
    if (state != 3 || !(active)) {
        return
    }
    if (rerolls > 0) {
        rerolls += 0 - 1
        music.playTone(523, 60)
        dealHand()
    } else {
        music.playTone(131, 100)
    }
}
function dealHand () {
    for (let k = 0; k <= 4; k++) {
        hand[k] = randint(1, 4)
        sel[k] = 0
    }
    selStars = 0
    step = 0
    combo = 0
    draw()
}
input.onButtonPressed(Button.A, function () {
    if (state == 0) {
        mode = mode == 0 ? 1 : 0
showMenu()
    } else if (state == 1) {
        music.playTone(262, 60)
        char = (char + 1) % 4
        showMenu()
    } else if (state == 3) {
        music.playTone(262, 60)
        cur = (cur + 1) % 5
        draw()
    }
})
function draw () {
    if (state != 3) {
        return
    }
    basic.clearScreen()
    blink = true
    led.plotBrightness(cur, 0, 255)
    for (let c = 0; c <= 4; c++) {
        s = hand[c]
        let g = s == 1 ? 45 : (s == 2 ? 95 : (s == 3 ? 165 : 255))
if (sel[c] == 1 && c != cur) {
            led.plotBrightness(c, 0, 140)
        }
        for (let r = 0; r <= s - 1; r++) {
            led.plotBrightness(c, 4 - r, g)
        }
    }
}
input.onButtonPressed(Button.AB, function () {
    if (state != 3 || !(active) || combo == 0) {
        return
    }
    for (let m = 0; m <= 4; m++) {
        if (sel[m] == 1) {
            dmg += hand[m]
            if (hand[m] > maxS) {
                maxS = hand[m]
            }
        }
    }
    if (step != 0 && combo >= 3) {
        dmg += 3
    }
    if (char == 0 && combo >= 3 && hp < 5) {
        hp += 1
    } else if (char == 1 && randint(0, 1) == 1) {
        dmg *= 2
    } else if (char == 2 && maxS == 4) {
        dmg += 4
    } else if (char == 3) {
        dmg += randint(0, 6)
    }
    score += dmg
    music.playTone(784, 80)
    if (mode == 1) {
        sendPulses(Math.max(1, Math.floor(dmg / 5)))
        dealHand()
    } else {
        enemyHP += 0 - dmg
        if (enemyHP <= 0) {
            endRound(true)
        } else {
            if (input.runningTime() - shieldAt < 2000) {
                shieldAt = 0
            } else {
                hp += 0 - 1
            }
            if (hp <= 0) {
                endRound(false)
            } else {
                dealHand()
            }
        }
    }
})
input.onButtonPressed(Button.B, function () {
    if (state == 0) {
        state = 1
        music.stopAllSounds()
        showMenu()
    } else if (state == 1) {
        wins = 0
        enemyWins = 0
        score = 0
        if (mode == 0) {
            startRound()
        } else {
            state = 2
            basic.showString("RDY?")
        }
    } else if (state == 2) {
        sendPulses(1)
        basic.pause(150)
        startRound()
    } else if (state == 3) {
        t = hand[cur]
        if (sel[cur] == 0) {
            if (combo == 0) {
                sel[cur] = 1
                selStars = t
                step = 0
                combo = 1
                music.playTone(523, 60)
            } else if (combo == 1 && Math.abs(t - selStars) <= 1) {
                sel[cur] = 1
                step = t - selStars
                selStars = t
                combo = 2
                music.playTone(587, 60)
            } else if (combo > 1 && t == selStars + step) {
                sel[cur] = 1
                selStars = t
                combo += 1
                music.playTone(659, 60)
            } else {
                music.playTone(131, 100)
            }
        } else {
            for (let l = 0; l <= 4; l++) {
                sel[l] = 0
            }
            selStars = 0
            step = 0
            combo = 0
            music.playTone(392, 60)
        }
        draw()
    }
})
input.onGesture(Gesture.Shake, function () {
    if (state != 3 || !(active)) {
        return
    }
    if (input.runningTime() - lastShield >= 5000) {
        lastShield = input.runningTime()
        shieldAt = input.runningTime()
        music.playTone(659, 60)
    } else {
        music.playTone(131, 100)
    }
    draw()
})
function endRound (won: boolean) {
    if (!(active)) {
        return
    }
    active = false
    state = 4
    if (won) {
        wins += 1
        music.playTone(784, 150)
        music.playTone(1047, 300)
    } else {
        enemyWins += 1
        music.playTone(196, 300)
    }
    basic.showString("" + wins + "-" + enemyWins)
    if (wins >= 2 || enemyWins >= 2) {
        if (wins >= 2) {
            vF = [
            262,
            523,
            659,
            784,
            1047,
            523,
            659,
            784,
            1047
            ]
            for (let f of vF) {
                music.playTone(f, 160)
            }
            basic.showString("CHAMP!")
        } else {
            basic.showString("LOSE!")
        }
        basic.showString("PTS:" + score)
        state = 0
        showMenu()
    } else {
        basic.pause(300)
        startRound()
    }
}
function showMenu () {
    basic.clearScreen()
    if (state == 0) {
        basic.showString("" + (mode == 0 ? "1P" : "LINK"))
    } else if (state == 1) {
        if (char == 0) {
            basic.showLeds(`
                # . . . #
                # # # # #
                . # . # .
                . . . . .
                . # # # .
                `)
        } else if (char == 1) {
            basic.showLeds(`
                . # # # .
                # . . . #
                # # . # #
                # . . . #
                . # # # .
                `)
        } else if (char == 2) {
            basic.showLeds(`
                # . . . #
                # # # # #
                . # . # .
                . # # # .
                . # # # .
                `)
        } else {
            basic.showLeds(`
                # . # . #
                . # # # .
                . # . # .
                # . . . #
                # # # # #
                `)
        }
    }
}
function startRound () {
    state = 3
    active = true
    hp = 5
    enemyHP = 25
    rerolls = 2
    shieldAt = 0
    lastShield = -5000
    dealHand()
}
let vF: number[] = []
let t = 0
let enemyWins = 0
let wins = 0
let score = 0
let maxS = 0
let s = 0
let char = 0
let combo = 0
let step = 0
let selStars = 0
let shieldAt = 0
let active = false
let state = 0
let sel: number[] = []
let hand: number[] = []
let lastShield = 0
let enemyHP = 0
let hp = 0
let rerolls = 0
let blink = false
// 0=Chiyo, 1=Osaka, 2=Sakaki, 3=Tomo
let cur = 0
// 0=Mode, 1=Char, 2=Ready, 3=Play, 4=End
// 0=1P, 1=LINK
let mode = 0
let dmg = 0
blink = true
rerolls = 2
hp = 5
enemyHP = 25
lastShield = -5000
hand = [
1,
1,
1,
1,
1
]
sel = [
0,
0,
0,
0,
0
]
led.setDisplayMode(DisplayMode.Greyscale)
pins.setPull(DigitalPin.P1, PinPullMode.PullDown)
pins.setPull(DigitalPin.P2, PinPullMode.PullDown)
// Compact 4/4 Title Song (Freqs & 8th-note durations)
let titleF = [
262,
523,
659,
392,
784,
880,
392,
784,
659,
294,
587,
659,
349,
698,
880,
440,
784,
659,
392,
587,
523,
587,
262,
523,
659,
392,
784,
1047,
440,
880,
784,
330,
659,
784,
349,
698,
659,
392,
587,
494,
262,
523,
392,
523
]
let titleD = [
1,
1,
2,
1,
1,
2,
1,
1,
2,
1,
1,
2,
1,
1,
2,
1,
1,
2,
2,
2,
2,
2,
1,
1,
2,
1,
1,
2,
1,
1,
2,
1,
1,
2,
1,
1,
2,
1,
1,
2,
2,
2,
2,
2
]
input.onGesture(Gesture.TiltLeft, reroll)
input.onGesture(Gesture.TiltRight, reroll)
showMenu()
control.inBackground(function () {
    while (true) {
        if (state == 0) {
            for (let i = 0; i <= titleF.length - 1; i++) {
                if (state != 0) {
                    break;
                }
                music.playTone(titleF[i], titleD[i] * 208)
            }
            if (state == 0) {
                basic.pause(800)
            }
        } else if (state == 3 && active) {
            blink = !(blink)
            led.plotBrightness(cur, 0, blink ? 255 : (sel[cur] ? 80 : 0))
            basic.pause(250)
        } else {
            basic.pause(200)
        }
    }
})
