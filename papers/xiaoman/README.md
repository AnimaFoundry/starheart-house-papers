# 小满电话 · Xiaoman 0.3.1

两个人都愿意，就可以在这一页再聊一次。刷新或关闭页面后，需要重新邀请。小满不保存联系方式。

If both people agree, they can talk again on this page. Refreshing or closing it clears the simulated connection. Xiaoman does not save contact details.

[中文故事与试拨](https://animafoundry.ai/lab/xiaoman/?lang=zh) · [Try in English](https://animafoundry.ai/lab/xiaoman/?lang=en) · [漏听一个字](https://animafoundry.ai/?sample=voice#choice) · [A missing word](https://animafoundry.ai/en/?sample=voice#choice)

[极简电话](https://animafoundry.ai/lab/xiaoman/?lang=zh&phone=1) · [Phone only](https://animafoundry.ai/lab/xiaoman/?lang=en&phone=1) · [Source ZIP](https://animafoundry.ai/lab/xiaoman/xiaoman-source.zip)

## 几十年后，我也想用上这部电话

我希望，到了生命的最后一刻，自己能感到幸福和体面，也能确信，世界因为我的出现而变得更好了一点。体面地面对生老病死，是每个人的基本人权。这份权利不该取决于一个人能付多少钱。小满的原型和测试免费开放，欢迎老人、志愿者、照护者与开发者一道改进。

- **爱老。** 九十五岁了，想自己打电话，点一张大头像就好。也可以说“小满，找同龄人”。今天找人聊天，明天也可以是拿起电话倾听的那个人。
- **暂时忘了年龄。** 在同龄人通话中试听年轻声，随时切回原声。想再当一回学生，就让 AI 小满换个例子，再出一题。没有计时，也不排名。
- **陪人走过最难的一程。** 为什么叫芳草之地？因为那是春天的感觉。哪怕走不出房间，也能想象明年春天和谁并肩坐着。可以听一句祝福，也可以静静坐着。安静陪伴会关闭麦克风，停止语音，不追问。

![两位朋友在春天的长椅上坐一会儿。 Two old friends sharing a bench in spring.](spring.webp)

## A phone for my future self

Decades from now, at the end of my life, I want to use this phone myself. I hope to feel happy, keep my dignity and know that the world is a little better because I was here. Dignity from birth through ageing, illness and death is a fundamental human right. It should never depend on what a person can afford.

At 95 I want to call a friend without asking for help, and sometimes be the friend who listens. I might feel like a student again, asking for another question with my hand in the air. Near the end, I might only want someone to stay on the line. We call that place **the Meadow** because it feels like spring. The caller can imagine tomorrow, ask for a blessing or choose silence. Quiet mode stops speech and turns off the mic.

## 只想停掉音乐，还想接着聊

先选「极简电话」，再选「同龄聊友」，点照片试拨。问候结束后，依次选「叫小满」「听小曲」「停止播放」。观察通话计时，然后再按「挂断」。这条路径全程可以不开麦。还可以体验模拟客服的安静陪伴，或让 AI 小满用饼和橘子讲分数。

通话、来信、邀请和回拨都发生在一台设备内。头像为合成图，客服、聊友和 AI 都按预设内容回应。演示没有真实配对、真人接听、急救呼叫、医疗监测或后台通话服务。中文新闻和天气均为固定样例，媒体说明在「了解演示版」。音色和照片设置只影响演示。

语音识别由浏览器提供，开启后声音可能发给浏览器的服务商。唤醒词用于筛选转写后的文本。请勿透露隐私。可全程用按钮体验。请让试用者自行决定是否开始、开麦和退出。请勿保存谈话内容。

## Pause the music and keep talking

Choose Phone only. Pick Peer and tap the portrait. After the greeting, select Assistant, Melody and Stop. Watch the call timer, then choose Hang up. Try a quiet moment with the simulated listener, or ask the scripted AI to teach fractions. All three modes work with buttons alone.

The portraits are synthetic. Every call, invitation and callback is a single-device simulation. There is no connection to a real person, monitoring service or emergency dispatcher. News and weather are dated samples. Optional speech recognition may send audio to the browser provider. The wake word filters transcripts after recognition. Avoid private details. Keep microphone access and participation voluntary.

## Run and check

Keep the files together and open index.html. Serve the folder over HTTPS for optional browser speech recognition. The about panel links to the live site. Run each command in this folder with Node.js. No package installation is needed.

```sh
node test.cjs
node flow-test.cjs
node english-test.cjs
node negation.cjs
node care-review.cjs
```

关怀复验覆盖来信、邀请与拒绝、同页再拨和重新打开后的状态，以及第一次、课后、从芳草之地返回三条入口。其他测试验证指令解析、模拟语音和通话状态、英文界面，以及中英文各三组人为删掉否定词的例子。它们无法测量真实误听率、用户接受度或设备兼容性。

The care checks exercise both languages, consent, page lifetime and the three paths into the peer selector. The other tests check command parsing, mocked call and speech events, English interactions and six constructed transcript errors. They cannot estimate real acoustic failure rates, device compatibility or usability. See LICENSE for the accompanying project terms.


## Evidence and limits

The 119 parser cases use text, including negative examples. In a separate test, we deliberately delete the negation in six Mandarin and English refusals. The edited inputs become indistinguishable from valid commands. These constructed collisions motivate a study of clarification and independent controls. They are not a measurement of speech recognition or a clinical outcome. The mock speech checks are not tests with older adults. No real calls, real-time voice transformations, free-form AI or emergency services are connected.

Project materials are shared under the repository’s CC0 dedication. Third-party rights are unaffected. Images are synthetic. Please contribute with invented examples only. Do not share conversation recordings, phone numbers or health details.
