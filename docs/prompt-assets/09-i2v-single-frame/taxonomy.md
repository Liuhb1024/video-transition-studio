# I2V 镜头语言分类表

> 80+ 中英对照术语，供 Prompt 编写与 `prompts.md` 标签检索。  
> **模型列**：K=Kling · V=Vidu · S=Seedance · ✓=推荐 · △=可用 · -=少用

---

## 一、基础运镜（推拉摇移跟升降）

| 中文 | English | 类别 | K | V | S | Prompt 片段示例 |
|------|---------|------|---|---|---|----------------|
| 推镜 | dolly in / push in | 运镜 | ✓ | ✓ | ✓ | 镜头缓慢 dolly-in 向主体推近约15% |
| 拉镜 | dolly out / pull out | 运镜 | ✓ | ✓ | ✓ | 镜头缓慢 dolly-out 向后拉远约20% |
| 摇镜左 | pan left | 运镜 | ✓ | ✓ | ✓ | 镜头水平 pan left 向左摇移约25度 |
| 摇镜右 | pan right | 运镜 | ✓ | ✓ | ✓ | 镜头水平 pan right 向右摇移 |
| 仰摇 | tilt up | 运镜 | ✓ | ✓ | ✓ | 镜头 tilt up 从脚向头仰摇约20度 |
| 俯摇 | tilt down | 运镜 | ✓ | ✓ | ✓ | 镜头 tilt down 从脸向脚俯摇 |
| 横移左 | truck left / track left | 运镜 | ✓ | ✓ | △ | 机位 lateral track 向左平移 |
| 横移右 | truck right / track right | 运镜 | ✓ | ✓ | △ | 机位 lateral track 向右平移 |
| 跟拍 | follow / tracking shot | 运镜 | ✓ | ✓ | ✓ | 轻微 tracking 跟随主体移动 |
| 环绕 | orbit / arc shot | 运镜 | △ | ✓ | △ | 镜头 orbit 环绕主体15度 |
| 升镜 | crane up / boom up | 运镜 | ✓ | ✓ | △ | 镜头 crane up 缓慢上升 |
| 降镜 | crane down / boom down | 运镜 | ✓ | ✓ | △ | 镜头 crane down 缓慢下降 |
| 变焦推 | zoom in | 运镜 | ✓ | △ | △ | 光学 zoom in 缓慢推近 |
| 变焦拉 | zoom out | 运镜 | ✓ | △ | △ | 光学 zoom out 缓慢拉远 |
| 希区柯克变焦 | dolly zoom | 运镜 | △ | △ | - | 背景压缩同时主体大小不变 |
| 固定机位 | locked-off / static | 运镜 | ✓ | ✓ | ✓ | 固定机位，三脚架锁定 |
| 手持微晃 | handheld subtle shake | 运镜 | ✓ | ✓ | △ | 手持纪实感微晃，幅度极小 |
| 斯坦尼康 | steadicam smooth | 运镜 | ✓ | ✓ | △ | steadicam 平滑跟随 |
| 一镜到底 | one continuous take | 运镜 | ✓ | ✓ | ✓ | 5秒一镜到底无切镜 |
| 缓慢推近组合 | slow push combo | 运镜 | ✓ | ✓ | ✓ | slow dolly-in + 主体微动 |

---

## 二、景别（Shot Size）

| 中文 | English | 类别 | K | V | S | Prompt 片段示例 |
|------|---------|------|---|---|---|----------------|
| 大远景 | extreme wide / EWS | 景别 | ✓ | ✓ | ✓ | 保持大远景，人物占画面1/4 |
| 远景 | wide shot / WS | 景别 | ✓ | ✓ | ✓ | 远景全身，环境占主导 |
| 全景 | full shot | 景别 | ✓ | ✓ | ✓ | 全景，头顶到脚完整入画 |
| 中远景 | medium wide / MWS | 景别 | ✓ | ✓ | ✓ | 膝上中远景 |
| 中景 | medium shot / MS | 景别 | ✓ | ✓ | ✓ | 腰上中景，表情可见 |
| 中近景 | medium close-up / MCU | 景别 | ✓ | ✓ | ✓ | 胸上中近景 |
| 近景 | close-up / CU | 景别 | ✓ | ✓ | ✓ | 面部近景，背景虚化 |
| 特写 | close-up tight | 景别 | ✓ | ✓ | △ | 面部特写，细节清晰 |
| 大特写 | extreme close-up / ECU | 景别 | △ | ✓ | △ | 眼部或脸谱 ECU |
| 双人景 | two shot | 景别 | ✓ | ✓ | △ | 两人同框中景 |
| 过肩景 | over-the-shoulder framing | 景别 | ✓ | ✓ | △ | 过肩构图保持 |
| 插入镜头感 | insert feel | 景别 | ✓ | ✓ | ✓ | 细节部位近景感 |
| 景别呼吸 | shot size breathe | 景别 | ✓ | ✓ | ✓ | 推近带来景别从中景到近景 |
| 背景压缩 | compression | 景别 | ✓ | △ | ✓ | 长焦压缩背景 |
| 浅景深 | shallow DOF | 景别 | ✓ | ✓ | ✓ | 背景 bokeh 虚化 |

---

## 三、机位与角度（Camera Angle）

| 中文 | English | 类别 | K | V | S | Prompt 片段示例 |
|------|---------|------|---|---|---|----------------|
| 平视 | eye level | 机位 | ✓ | ✓ | ✓ | 平视机位，与眼齐 |
| 低角度 | low angle | 机位 | ✓ | ✓ | ✓ | 低角度仰拍，英雄感 |
| 高角度 | high angle | 机位 | ✓ | ✓ | ✓ | 高角度俯拍 |
| 鸟瞰 | bird's eye / top down | 机位 | △ | ✓ | △ | 正上方鸟瞰 |
| 虫视 | worm's eye | 机位 | △ | △ | - | 极低虫视角度 |
| 荷兰角 | dutch angle / canted | 机位 | △ | ✓ | △ | 画面倾斜5-10度 |
| 过肩 | over-the-shoulder / OTS | 机位 | ✓ | ✓ | △ | OTS 过肩机位 |
| 主观 | POV / first person | 机位 | ✓ | ✓ | △ | POV 主观视线 |
| 侧面 | profile / side view | 机位 | ✓ | ✓ | ✓ | 侧面 profile 轮廓 |
| 三分之四 | three-quarter view | 机位 | ✓ | ✓ | ✓ | 3/4 侧面人像机位 |
| 背面 | rear view | 机位 | ✓ | ✓ | ✓ | 背面机位，转身揭示 |
| 斜后方 | rear 3/4 | 机位 | ✓ | ✓ | △ | 斜后方机位 |
| 对称构图 | symmetrical framing | 机位 | ✓ | ✓ | ✓ | 画面中心对称 |
| 三分构图 | rule of thirds | 机位 | ✓ | ✓ | ✓ | 主体位于三分线 |
| 越肩反打 | reverse OTS | 机位 | △ | △ | - | 反打过肩 |

---

## 四、人像动作（Human Motion）

| 中文 | English | 类别 | K | V | S | Prompt 片段示例 |
|------|---------|------|---|---|---|----------------|
| 呼吸微动 | subtle breathing | 动作 | ✓ | ✓ | ✓ | 胸部随呼吸轻微起伏 |
| 眨眼 | blink | 动作 | ✓ | ✓ | △ | 自然眨眼一次 |
| 微笑 | slight smile | 动作 | ✓ | ✓ | ✓ | 嘴角微微上扬 |
| 点头 | nod | 动作 | ✓ | ✓ | ✓ | 头部缓缓点头一次 |
| 摇头 | shake head | 动作 | ✓ | ✓ | ✓ | 轻轻摇头 |
| 抬手 | raise hand | 动作 | ✓ | ✓ | ✓ | 一手缓缓抬起 |
| 挥手 | wave | 动作 | ✓ | ✓ | ✓ | 挥手问候2-3次 |
| 转身 | turn around | 动作 | ✓ | ✓ | △ | 以脊柱为轴转身90度 |
| 踏步 | step forward | 动作 | ✓ | ✓ | ✓ | 向前踏2步 |
| 半蹲 | half kneel | 动作 | ✓ | ✓ | △ | 半蹲再站起 |
| 视线转移 | look away and back | 动作 | ✓ | ✓ | ✓ | 视线移向画外再回看 |
| 抚胸 | hand on chest | 动作 | ✓ | ✓ | ✓ | 手按胸口 |
| 整理衣领 | adjust collar | 动作 | ✓ | ✓ | ✓ | 整理衣领 |
| 身体微摆 | body sway | 动作 | ✓ | ✓ | ✓ | 上身左右微摆 |
| 拾物 | pick up object | 动作 | ✓ | ✓ | △ | 弯腰拾取道具 |

---

## 五、英歌专用（Yingge Performance）

| 中文 | English | 类别 | K | V | S | Prompt 片段示例 |
|------|---------|------|---|---|---|----------------|
| 亮相定式 | reveal pose | 英歌 | ✓ | ✓ | ✓ | 双槌胸前交叉后分开 |
| 挥槌 | hammer strike | 英歌 | ✓ | ✓ | ✓ | 短槌划弧向前下方挥击 |
| 十字步 | cross step | 英歌 | ✓ | ✓ | △ | 英歌十字步横移 |
| 马步蹲桩 | horse stance | 英歌 | ✓ | ✓ | ✓ | 马步下盘稳定 |
| 双槌交叉 | double hammer cross | 英歌 | ✓ | △ | △ | 双槌胸前绕腕交叉 |
| 槌花 | hammer flower | 英歌 | △ | ✓ | △ | 短槌绕腕槌花 |
| 彩带飘 | ribbon flow | 英歌 | ✓ | ✓ | ✓ | 戏服彩带随劲力飘扬 |
| 脸谱约束 | face paint lock | 英歌 | ✓ | ✓ | ✓ | 保持英歌脸谱彩绘不变 |
| 同脸同站位 | identity lock | 英歌 | ✓ | ✓ | ✓ | 同脸同身形、同机位站位 |
| 队列行进 | formation march | 英歌 | ✓ | ✓ | △ | 英歌标准踏步前行 |

---

## 六、微动与氛围（Micro Motion & Ambience）

| 中文 | English | 类别 | K | V | S | Prompt 片段示例 |
|------|---------|------|---|---|---|----------------|
| 发丝飘动 | hair sway | 微动 | ✓ | ✓ | ✓ | 发丝随微风轻摆 |
| 衣摆飘动 | cloth flutter | 微动 | ✓ | ✓ | ✓ | 衣摆随重力与风微摆 |
| 尘土飞扬 | dust particles | 微动 | ✓ | ✓ | ✓ | 地面微尘轻轻扬起 |
| 逆光变化 | backlight shift | 微动 | ✓ | ✓ | ✓ | 侧逆光微微变化 |
| 体积光 | god rays | 微动 | ✓ | ✓ | △ | 体积光缓慢扫过 |
| 背景 bokeh 呼吸 | bokeh pulse | 微动 | ✓ | ✓ | △ | 背景光斑轻微呼吸 |
| 雨雾 | rain mist | 微动 | △ | ✓ | △ | 薄雾雨丝氛围 |
| 烟雾 | smoke drift | 微动 | ✓ | ✓ | ✓ | 烟雾缓慢漂移 |
| 水面涟漪 | water ripple | 微动 | ✓ | ✓ | △ | 背景水面涟漪 |
| 树叶摇曳 | foliage sway | 微动 | ✓ | ✓ | ✓ | 背景树叶轻摇 |

---

## 七、节奏与时长（Timing）

| 中文 | English | 类别 | K | V | S | Prompt 片段示例 |
|------|---------|------|---|---|---|----------------|
| 3秒短动作 | 3s beat | 节奏 | ✓ | ✓ | ✓ | 3秒内完成单一动作 |
| 5秒标准 | 5s standard | 节奏 | ✓ | ✓ | ✓ | 5秒匀速完成 |
| 8秒长 take | 8s long take | 节奏 | ✓ | △ | ✓ | 8秒一镜到底 |
| 0-2s 起势 | beat 1 setup | 节奏 | ✓ | ✓ | ✓ | 0-2s 缓慢起势 |
| 2-5s 完成 | beat 2 action | 节奏 | ✓ | ✓ | ✓ | 2-5s 完成主动作 |
| 慢动作感 | slow motion feel | 节奏 | ✓ | ✓ | △ | 动作放慢0.5x感 |
| ease-in | ease in | 节奏 | ✓ | ✓ | △ | 动作 ease-in 加速启动 |
| ease-out | ease out | 节奏 | ✓ | ✓ | △ | ease-out 减速停止 |
| 完整弧线 | full arc | 节奏 | ✓ | ✓ | ✓ | 起-承-转-合完整弧线 |

---

## 八、约束词（Constraints — 每条必带）

| 中文 | English | 用途 |
|------|---------|------|
| 以输入图为首帧 | use input as first frame | 锚定 Seedance/Kling/Vidu 单图 |
| 面部稳定不变形 | face stable no morph | 防脸崩 |
| 动作连贯不抽搐 | smooth motion no jitter | 防闪烁抽搐 |
| 无跳切无闪烁 | no jump cut no flicker | 时序稳定 |
| 无水印无文字 | no watermark no text | 成片清洁 |
| 不换脸不漂移 | no face swap no drift | 身份锁定 |
| 同机位站位 | same position | 英歌/定妆场景 |
| 禁止场景切换 | no scene change | I2V 与转场划界 |
| 禁止 morph | no morph transition | 与 07-morph 库划界 |

---

---

## 九、中华武术动作（Chinese Martial Arts）

| 中文 | English | 子类 | K | V | S | Prompt 片段示例 |
|------|---------|------|---|---|---|----------------|
| 太极起势 | tai chi opening | 武术-太极 | ✓ | ✓ | ✓ | 双脚开立双臂抬起 |
| 云手 | cloud hands | 武术-太极 | ✓ | ✓ | ✓ | 双掌划弧云手一次 |
| 单鞭 | single whip | 武术-太极 | ✓ | ✓ | ✓ | 展臂成单鞭定势 |
| 野马分鬃 | part wild horse mane | 武术-太极 | ✓ | ✓ | △ | 弓步分鬃 |
| 冲拳 | straight punch | 武术-长拳 | ✓ | ✓ | ✓ | 马步冲拳 |
| 弹腿 | snap kick | 武术-长拳 | ✓ | ✓ | ✓ | 弹踢一次收回 |
| 旋风脚 | tornado kick | 武术-长拳 | △ | ✓ | △ | 旋转扫腿 |
| 钳羊马 | yee jee kim yeung ma | 武术-南拳 | ✓ | ✓ | ✓ | 南拳马步定势 |
| 崩打 | explosive strike | 武术-南拳 | ✓ | ✓ | ✓ | 短促崩打 |
| 日字冲拳 | sun character punch | 武术-咏春 | ✓ | ✓ | ✓ | 中线冲拳 |
| 韦陀献杵 | arhat offering | 武术-少林 | ✓ | ✓ | ✓ | 双掌合十定势 |
| 劈拳 | splitting fist | 武术-形意 | ✓ | ✓ | ✓ | 沿中线劈落 |
| 顶肘 | shoulder elbow | 武术-八极 | ✓ | △ | △ | 贴身顶肘 |
| 转掌 | turning palm | 武术-八卦 | ✓ | ✓ | △ | 走圈转掌 |
| 刺剑 | sword thrust | 武术-器械 | ✓ | ✓ | ✓ | 剑尖直线刺出 |
| 劈砍 | saber chop | 武术-器械 | ✓ | ✓ | ✓ | 刀身劈砍 |
| 扫棍 | staff sweep | 武术-器械 | ✓ | ✓ | △ | 平扫一棍 |
| 扎枪 | spear thrust | 武术-器械 | ✓ | ✓ | △ | 枪尖扎出 |
| 马步 | horse stance | 武术-桩功 | ✓ | ✓ | ✓ | 沉胯马步定势 |
| 抱拳礼 | martial salute | 武术-礼仪 | ✓ | ✓ | ✓ | 抱拳于胸前 |
| 英歌挥槌 | yingge hammer | 民俗-英歌 | ✓ | ✓ | ✓ | 短槌划弧挥击 |

---

## 十、专业电影运镜（Pro Cinematic Moves）

| 中文 | English | 类别 | K | V | S | Prompt 片段示例 |
|------|---------|------|---|---|---|----------------|
| 希区柯克变焦 | dolly zoom | 专业运镜 | △ | ✓ | ✓ | 推拉同步背景压缩 |
| 甩镜 | whip pan | 专业运镜 | ✓ | ✓ | △ | 快速水平甩镜60度 |
| 急推 | crash zoom | 专业运镜 | ✓ | ✓ | △ | 急速推近主体 |
| 斯坦尼康环绕 | steadicam orbit | 专业运镜 | ✓ | ✓ | △ | 平滑环绕45度 |
| 摇臂升降 | jib up/down | 专业运镜 | ✓ | ✓ | △ | 摇臂升降至平视 |
| 低角度跟拍 | low tracking | 专业运镜 | ✓ | ✓ | ✓ | 低机位跟随前行 |
| 侧跟 | lateral track | 专业运镜 | ✓ | ✓ | ✓ | 平行横移跟拍 |
| 穿越推进 | push through | 专业运镜 | △ | ✓ | ✓ | 穿过前景推近 |
| 环绕揭示 | orbit reveal | 专业运镜 | ✓ | ✓ | ✓ | 环绕揭示背景 |
| 过肩推镜 | OTS push | 专业运镜 | ✓ | ✓ | △ | 过肩缓慢推近 |
| 跟焦 | follow focus | 专业运镜 | ✓ | ✓ | △ | 焦点移至面部 |
| 半圈弧镜 | 180 arc | 专业运镜 | △ | ✓ | △ | 180度半圈环绕 |
| 武术低机位环绕 | martial low orbit | 专业运镜 | ✓ | ✓ | ✓ | 低机位绕武术定势 |

---

**合计：120+ 项术语**（含武术21 + 专业运镜13 新增）
