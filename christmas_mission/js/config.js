/*
 * PERSONALIZE THIS FILE BEFORE SENDING THE WEBSITE.
 * 1) Replace the five MEMORY_QUESTIONS with real shared memories / personal details.
 * 2) Change ACCESS_CODE to a private, easy-to-remember clue.
 * 3) Edit FINAL_LETTER and PHYSICAL_GIFT_TEXT to match your real gift.
 *
 * This is a front-end-only gift experience. The access code is a playful gate,
 * not secure authentication: visitors can inspect client-side source code.
 */
window.MISSION_CONFIG = {
  ACCESS_CODE: "髒髒湊湊的臭直女",

  IDENTITY_QUESTIONS: [
    {
      question: "聖誕老人如果今天改行，最有可能從事哪個職業？",
      options: ["外送員（全年無休）", "健身教練（練麋鹿核心）", "客服人員（處理願望客訴）", "以上皆是，還沒有勞健保"],
      answer: 3,
      correctText: "合理！聖誕老人根本是全能型社畜。",
      wrongText: "這個答案很有創意，但聖誕老人表示想先放個年假。"
    },
    {
      question: "如果馴鹿突然罷工，聖誕老人最該怎麼辦？",
      options: ["改搭高鐵", "叫 Uber", "自己拉雪橇", "先開一場勞資協商"],
      answer: 3,
      correctText: "成熟的職場處理方式。馴鹿工會表示欣慰。",
      wrongText: "聖誕老人已讀不回，正在思考替代方案。"
    },
    {
      question: "本次任務最重要的通關能力是？",
      options: ["超強記憶力", "敏銳觀察力", "一點點運氣", "願意看到最後的耐心"],
      answer: 4,
      correctText: "恭喜！你已具備領取神秘禮物的基本資格。",
      wrongText: "答案不重要，能玩到這裡已經很給面子了（笑）。"
    }
  ],

  MEMORY_QUESTIONS: [
    {
      question: "我最近最常說的口頭禪是...？",
      options: ["選項 A：休想!!", "選項：殺毀", "選項 C：那怎麼了", "選項 D：喔可能吧"],   
      answer: 2,
      correctText: "記性不錯嘛！看來有認真聽我說話。",
      wrongText: "記憶資料有點模糊，可能需要重新複習一下ww。"
    },
    {
      question: "我們單獨出去的縣市是哪裡？",
      options: ["選項 A：台北", "選項 B：台中", "選項 C：新北", "選項 D：台南"],
      answer: 1,
      correctText: "答對了！看來這段回憶有好好被保存。",
      wrongText: "系統判定：這個地點也不錯，下次可以考慮去這裡玩。"
    },
    {
      question: "我最喜歡妳拍的哪張照片",
      options: ["選項 A：下過雨的清晨", "選項 B：晚霞", "選項 C：花花", "選項 D：肚肚"],
      answer: 0,
      correctText: "這個細節都記得，值得一個記憶力獎章。",
      wrongText: "這段回憶暫時讀取失敗，請不要怪罪伺服器。"
    },
    {
      question: "我曾經說過自己最不擅長的是什麼？",
      options: ["選項 A：說笑話", "選項 B：唱歌", "選項 C：表達自己的感情", "選項 D：寫作文"],
      answer: 2,
      correctText: "答對！看來我的小秘密沒有白分享。",
      wrongText: "答案錯誤，但本系統不會因此扣除友誼點數。"
    },
    {
      question: "你對我來說是什麼關係的人？",
      options: ["選項 A：網友", "選項 B：朋友", "選項 C：逆友", "選項 D：家人"],
      answer: 3,
      correctText: "完美收尾！這題算你記憶資料庫滿載。",
      wrongText: "罰你下次要好好跟我聊天。"
    }
  ],

  FINAL_LETTER: "FINAL_LETTER: "恭喜你完成了本次的聖誕任務！\n\n會做這個網站其實也是一時心血來潮，想說直接殺下去怕你會太辛苦，如果花錢送禮物又怕你有負擔，至於手工嘛……我做出來大概只會是一坨：(。想了想，自己好像也只有 coding 這項能力比較拿得出手，所以才有了這個網站。\n\n即使沒辦法在線下陪你過聖誕節，還是希望能透過這個小小的網站，給你一點驚喜，而不是每次都只能在逆水寒裡聽到：「我們輸出是夠的，這把穩過。」那樣好像有點太可憐了 www\n\n也謝謝你讓我有機會更加認識自己，也慢慢了解自己真正想要的是什麼。很幸運能夠在這段時間裡更認識你，也有機會了解你的想法。希望未來的我們依舊能像現在一樣熟識，繼續創造更多荒謬又有趣的回憶。\n\n最後，祝你的研究牲生活一切順利，未來也能有更多值得期待的日子！有需要的時候，別忘了還有我在，不管是需要幫忙還是單純想找人陪伴，我都義不容辭。別再不好意思啦！\n\n聖誕快樂 <3\n\n P.S. 這份禮物沒有退貨選項，請好好珍惜www。",

  PHYSICAL_GIFT_TEXT: "這份禮物不只存在於螢幕裡。請收下另外準備的小小驚喜！【請選擇你想要的禮物：】"
};
