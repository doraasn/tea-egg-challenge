// 关卡数据 - 10个精心设计的关卡
// 恶魔在左侧，镰刀向下挥动攻击右侧床上的小人
const LEVELS = [
    // 第1关：教学关 - 单把镰刀缓慢挥动
    {
        id: 1,
        name: "初次相遇",
        description: "画出保护罩，挡住镰刀！",
        bed: { x: 500, y: 380, width: 100, height: 35 },
        sleeper: { x: 510, y: 345, width: 80, height: 35 },
        demons: [
            { x: 150, y: 350, scythe: { length: 150, angle: -Math.PI / 3, rotateSpeed: 0.015 } }
        ],
        gravity: 0.3,
        hint: "在小人周围画一个保护罩"
    },
    // 第2关：稍快挥动
    {
        id: 2,
        name: "加速挥动",
        description: "镰刀挥得更快了！",
        bed: { x: 500, y: 380, width: 100, height: 35 },
        sleeper: { x: 510, y: 345, width: 80, height: 35 },
        demons: [
            { x: 150, y: 350, scythe: { length: 160, angle: -Math.PI / 3, rotateSpeed: 0.022 } }
        ],
        gravity: 0.3,
        hint: "保护罩要更大更坚固"
    },
    // 第3关：双恶魔
    {
        id: 3,
        name: "双面夹击",
        description: "两个恶魔同时攻击！",
        bed: { x: 450, y: 380, width: 100, height: 35 },
        sleeper: { x: 460, y: 345, width: 80, height: 35 },
        demons: [
            { x: 150, y: 300, scythe: { length: 130, angle: -Math.PI / 3, rotateSpeed: 0.018 } },
            { x: 150, y: 450, scythe: { length: 130, angle: Math.PI / 3, rotateSpeed: -0.018 } }
        ],
        gravity: 0.3,
        hint: "上下两边都要防住"
    },
    // 第4关：长镰刀
    {
        id: 4,
        name: "长柄镰刀",
        description: "镰刀柄更长了！",
        bed: { x: 520, y: 380, width: 100, height: 35 },
        sleeper: { x: 530, y: 345, width: 80, height: 35 },
        demons: [
            { x: 120, y: 350, scythe: { length: 200, angle: -Math.PI / 3, rotateSpeed: 0.018 } }
        ],
        gravity: 0.3,
        hint: "保护范围要覆盖镰刀的挥动半径"
    },
    // 第5关：三恶魔
    {
        id: 5,
        name: "三叉戟",
        description: "三个恶魔包围了你！",
        bed: { x: 500, y: 380, width: 100, height: 35 },
        sleeper: { x: 510, y: 345, width: 80, height: 35 },
        demons: [
            { x: 150, y: 250, scythe: { length: 120, angle: -Math.PI / 4, rotateSpeed: 0.015 } },
            { x: 150, y: 380, scythe: { length: 120, angle: 0, rotateSpeed: 0.015 } },
            { x: 150, y: 510, scythe: { length: 120, angle: Math.PI / 4, rotateSpeed: -0.015 } }
        ],
        gravity: 0.3,
        hint: "需要全方位的保护"
    },
    // 第6关：超长镰刀
    {
        id: 6,
        name: "死亡旋风",
        description: "超长镰刀！",
        bed: { x: 550, y: 380, width: 100, height: 35 },
        sleeper: { x: 560, y: 345, width: 80, height: 35 },
        demons: [
            { x: 100, y: 350, scythe: { length: 250, angle: -Math.PI / 3, rotateSpeed: 0.02 } }
        ],
        gravity: 0.3,
        hint: "需要覆盖很大的保护范围"
    },
    // 第7关：移动的床
    {
        id: 7,
        name: "摇篮曲",
        description: "床在移动！",
        bed: { x: 400, y: 380, width: 100, height: 35, moveX: 120, moveSpeed: 0.6 },
        sleeper: { x: 410, y: 345, width: 80, height: 35 },
        demons: [
            { x: 150, y: 350, scythe: { length: 150, angle: -Math.PI / 3, rotateSpeed: 0.018 } }
        ],
        gravity: 0.3,
        hint: "保护范围要覆盖床的移动区域"
    },
    // 第8关：快速挥动
    {
        id: 8,
        name: "死亡之风",
        description: "镰刀挥得飞快！",
        bed: { x: 500, y: 380, width: 100, height: 35 },
        sleeper: { x: 510, y: 345, width: 80, height: 35 },
        demons: [
            { x: 150, y: 350, scythe: { length: 180, angle: -Math.PI / 3, rotateSpeed: 0.035 } }
        ],
        gravity: 0.3,
        hint: "需要更坚固的保护"
    },
    // 第9关：四面楚歌
    {
        id: 9,
        name: "四面楚歌",
        description: "四个恶魔包围了你！",
        bed: { x: 450, y: 350, width: 100, height: 35 },
        sleeper: { x: 460, y: 315, width: 80, height: 35 },
        demons: [
            { x: 150, y: 200, scythe: { length: 110, angle: -Math.PI / 4, rotateSpeed: 0.018 } },
            { x: 150, y: 350, scythe: { length: 110, angle: 0, rotateSpeed: 0.018 } },
            { x: 150, y: 500, scythe: { length: 110, angle: Math.PI / 4, rotateSpeed: -0.018 } },
            { x: 650, y: 350, scythe: { length: 110, angle: Math.PI, rotateSpeed: 0.018 } }
        ],
        gravity: 0.3,
        hint: "建造一个完美的保护罩"
    },
    // 第10关：最终决战
    {
        id: 10,
        name: "最终决战",
        description: "这是最后的考验！",
        bed: { x: 480, y: 350, width: 100, height: 35 },
        sleeper: { x: 490, y: 315, width: 80, height: 35 },
        demons: [
            { x: 150, y: 200, scythe: { length: 140, angle: -Math.PI / 4, rotateSpeed: 0.022 } },
            { x: 150, y: 350, scythe: { length: 140, angle: 0, rotateSpeed: 0.022 } },
            { x: 150, y: 500, scythe: { length: 140, angle: Math.PI / 4, rotateSpeed: -0.022 } },
            { x: 650, y: 200, scythe: { length: 140, angle: Math.PI * 0.75, rotateSpeed: 0.022 } },
            { x: 650, y: 500, scythe: { length: 140, angle: Math.PI * 1.25, rotateSpeed: -0.022 } }
        ],
        gravity: 0.3,
        obstacles: [
            { x: 300, y: 250, width: 50, height: 50 },
            { x: 600, y: 250, width: 50, height: 50 }
        ],
        hint: "这是最终考验，发挥你的全部实力！"
    }
];

window.LEVELS = LEVELS;