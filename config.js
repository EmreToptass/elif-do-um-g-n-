/**
 * ============================================================
 *  DOĞUM GÜNÜ UYGULAMASI - MERKEZİ AYAR DOSYASI (config.js)
 *  Edit Modu üzerinden dışa aktarıldı.
 * ============================================================
 */

window.BIRTHDAY_CONFIG = {
  "admin": {
    "password": "admin123"
  },
  "meta": {
    "siteTitle": "İyi ki Doğdun, Elif ✨",
    "recipientName": "Elif",
    "senderName": "Seni çok seven",
    "birthdayDate": "23 Aralık",
    "heroEyebrow": "23 Aralık · Senin Günün",
    "heroTitle": "İyi ki Doğdun, Elif",
    "heroSubtitle": "Bu küçük gece gökyüzü, sadece senin için hazırlandı. Birlikte biriktirdiğimiz anılara, gülüşlere ve gelecek tüm yıllara...",
    "heroButton": "Anılara Başla"
  },
  "lock": {
    "password": "2312",
    "hint": "Dünyanın güzelleştiği tarih",
    "eyebrow": "Sadece Senin İçin",
    "title": "Özel Bir Sürpriz",
    "subtitle": "Kapıyı aralamak için o güzel tarihi yaz.",
    "inputPlaceholder": "Şifreyi gir...",
    "buttonText": "Kilidi Aç",
    "wrongMessage": "Hımm, minik bir ipucu: Dünyanın güzelleştiği tarih ✨",
    "unlockMessage": "Hoş geldin sevgilim, iyi ki varsın 💖"
  },
  "music": {
    "enableBuiltInFallback": true,
    "autoplayOnUnlock": true,
    "defaultVolume": 0.55,
    "tracks": [
      {
        "title": "Senin Şarkımız",
        "artist": "Müzik Kutusu",
        "src": "music/sarkimiz.mp3"
      },
      {
        "title": "Yıldızların Altında",
        "artist": "Gece Melodisi",
        "src": "music/yildizlar.mp3"
      }
    ]
  },
  "timeline": {
    "eyebrow": "Zaman Çizelgesi",
    "title": "Birlikte Güzel Anılarımız",
    "subtitle": "Her karede bir gülüş, her tarihte yeniden âşık olduğum bir an saklı. Fotoğraflara dokunarak büyütebilirsin.",
    "items": [
      {
        "date": "girdi girin",
        "location": "konum",
        "badge": "✨",
        "title": "başlık",
        "description": "açıklama",
        "image": "images/ani-1.svg",
        "caption": "alt yazı"
      },
      {
        "date": "tarih",
        "location": "konum",
        "badge": "🌅",
        "title": "başlık",
        "description": "açıklama",
        "image": "images/ani-2.svg",
        "caption": "alt yazı"
      },
      {
        "date": "tarih",
        "location": "konum",
        "badge": "☕",
        "title": "başlık",
        "description": "açıklama.",
        "image": "images/ani-3.svg",
        "caption": "alt yazı"
      },
      {
        "date": "tarih",
        "location": "konum",
        "badge": "🌧️",
        "title": "başlık",
        "description": "açıklama",
        "image": "images/ani-4.svg",
        "caption": "alt yazı"
      },
      {
        "date": "tarih",
        "location": "konum",
        "badge": "🌙",
        "title": "başlık",
        "description": "açıklama.",
        "image": "images/ani-5.svg",
        "caption": "alt yazı"
      },
      {
        "date": "tarih",
        "location": "konum",
        "badge": "💖",
        "title": "başlık",
        "description": "açıklama",
        "image": "images/ani-6.svg",
        "caption": "alt yazı"
      }
    ]
  },
  "games": {
    "eyebrow": "Mini Oyun Merkezi",
    "title": "Biraz Eğlenelim mi?",
    "subtitle": "Altı eğlenceli sürpriz hazırladım: kartları eşleştir, çarkı çevir, kalpleri yakala, kazı kazan, bizi karşılaştır ve yapbozu tamamla!",
    "memory": {
      "tabLabel": "Eşleştirme",
      "title": "Anı Kartlarını Eşleştir",
      "subtitle": "Kartlara dokun ve aynı fotoğraf çiftlerini bul. (Kendi fotoğraflarını images/ klasörüne koyup buradan güncelleyebilirsin.)",
      "cards": [
        {
          "id": "c1",
          "label": "İlk Buluşma",
          "image": "images/ani-1.svg"
        },
        {
          "id": "c2",
          "label": "Gün Batımı",
          "image": "images/ani-2.svg"
        },
        {
          "id": "c3",
          "label": "Sıcak Kahve",
          "image": "images/ani-3.svg"
        },
        {
          "id": "c4",
          "label": "Yağmurlu Gece",
          "image": "images/ani-4.svg"
        },
        {
          "id": "c5",
          "label": "Yolculuk",
          "image": "images/ani-5.svg"
        },
        {
          "id": "c6",
          "label": "İyi ki Doğdun",
          "image": "images/ani-6.svg"
        }
      ],
      "winTitle": "Tebrikler Sevgilim! 🎉",
      "winMessage": "Tüm anılarımızı başarıyla eşleştirdin. Tıpkı bizim gibi birbirine çok yakıştılar."
    },
    "wheel": {
      "tabLabel": "Şans Çarkı",
      "title": "Doğum Günü Şans Çarkı",
      "subtitle": "Çarkı çevir ve bana karşı istediğin zaman kullanabileceğin özel ödül kuponunu kap!",
      "spinButton": "Çarkı Çevir",
      "prizes": [
        {
          "label": "Romantik Yemek",
          "code": "KUPON-YEMEK23",
          "description": "İstediğin restoranda, tamamen senin seçtiğin menüyle özel bir akşam yemeği!",
          "color": "#7c2d52"
        },
        {
          "label": "Sinema Gecesi",
          "code": "KUPON-FILM23",
          "description": "Film seçim hakkı %100 sende + dev boy mısır ve sevdiğin atıştırmalıklar!",
          "color": "#243366"
        },
        {
          "label": "Tatlı Kaçamağı",
          "code": "KUPON-TATLI23",
          "description": "Gece yarısı bile olsa istediğin tatlıyı birlikte yemeye çıkma garantisi!",
          "color": "#9a4a5e"
        },
        {
          "label": "Sınırsız Sarılma",
          "code": "KUPON-SARIL23",
          "description": "Süresi dolmayan, her gün geçerli sınırsız sarılma ve öpücük hakkı!",
          "color": "#2f2454"
        },
        {
          "label": "Küçük Bir Gezi",
          "code": "KUPON-GEZI23",
          "description": "Hafta sonu senin seçtiğin bir rotaya baş başa minik bir kaçamak!",
          "color": "#b0655a"
        },
        {
          "label": "İstek Dilek Hakkı",
          "code": "KUPON-DILEK23",
          "description": "Aklından geçen herhangi bir küçük dileği itirazsız gerçekleştirme hakkı!",
          "color": "#1f4168"
        }
      ]
    },
    "catch": {
      "tabLabel": "Kalp Yakala",
      "title": "Kalp & Hediye Yakalama",
      "subtitle": "Sepeti parmağınla veya fareyle kaydır! Kalp (+10), yıldız (+15) ve hediye (+25) yakala; kırık kalplerden (-20) kaç. Hedef: 150 puan!",
      "targetScore": 150,
      "winTitle": "Bravo Sevgilim! 💖",
      "winMessage": "Bütün kalpleri ve hediyeleri topladın! Gerçek hayattaki en büyük hediyem sensin, iyi ki doğdun! 🎉"
    },
    "scratch": {
      "tabLabel": "Kazı Kazan",
      "title": "Dijital Kazı Kazan Kartları",
      "subtitle": "Parlak kartları parmağınla veya fareyle sürterek kazı; altından sana özel sürprizler ve notlar çıkacak!",
      "cards": [
        {
          "tag": "Sürpriz 1",
          "title": "Gece Kahvesi Kuponu",
          "text": "İstediğin saat, istediğin kafede benden sınırsız kahve + tatlı!",
          "code": "KAZI-KAHVE"
        },
        {
          "tag": "Sürpriz 2",
          "title": "Küçük Bir Not",
          "text": "Gülüşün en karanlık günü bile bir saniyede aydınlatıyor. İyi ki varsın!",
          "code": "KALBİM-SENİN"
        },
        {
          "tag": "Sürpriz 3",
          "title": "Film Maratonu",
          "text": "Kumanda tamamen sende, patlamış mısır ve battaniye benden!",
          "code": "KAZI-FILM"
        },
        {
          "tag": "Sürpriz 4",
          "title": "Dev Sarılma Hakkı",
          "text": "Hiç süresi dolmayan, ne zaman istersen kullanabileceğin en sıkı sarılma!",
          "code": "KAZI-SARIL"
        }
      ]
    },
    "whoMore": {
      "tabLabel": "Hangisi?",
      "title": "Hangisi Daha Çok?",
      "subtitle": "Soruyu oku ve sence hangimiz daha çok öyleyse ona dokun!",
      "meLabel": "Ben",
      "partnerLabel": "Elif",
      "questions": [
        {
          "question": "Kim daha çok uykucu?",
          "meComment": "İtiraf ediyorum, '5 dakika daha' demek benim milli sporum!",
          "partnerComment": "Olsun, uyurken bile dünyanın en tatlı insanısın!"
        },
        {
          "question": "Kim daha inatçı?",
          "meComment": "Tamam haklı olabilirim ama sana gelince hemen yumuşuyorum!",
          "partnerComment": "Bir şeyi kafana koydun mu kimse durduramaz, yine de bayılıyorum!"
        },
        {
          "question": "Kim daha çok yemek yer?",
          "meComment": "Acıktığım an bana hiç yaklaşma, haklısın!",
          "partnerComment": "Tatlı görünce gözlerin parlıyor, inkâr etme!"
        },
        {
          "question": "Kim daha çok özler?",
          "meComment": "Daha kapıdan çıkarken seni özlemeye başlıyorum, yalan yok!",
          "partnerComment": "Birbirimizi özlemede yarışsak kesin berabere kalırız!"
        },
        {
          "question": "Kim daha geç hazırlanır?",
          "meComment": "Bazen 'hemen geliyorum' deyip biraz geç kalabiliyorum, kabul!",
          "partnerComment": "Beklemeye değer, her seferinde gözlerimi alamıyorum!"
        },
        {
          "question": "Kim daha romantik?",
          "meComment": "Bu siteyi bile hazırladım, küçük bir artı puan hak ettim bence!",
          "partnerComment": "Senin varlığın başlı başına en güzel romantizm zaten!"
        }
      ]
    },
    "puzzle": {
      "tabLabel": "Yapboz",
      "title": "Mini Fotoğraf Yapbozu (3×3)",
      "subtitle": "Parçalara sırayla dokunup yer değiştirerek fotoğrafımızı tamamla!",
      "image": "images/ani-1.svg",
      "winTitle": "Harika! Yapbozu Tamamladın ✨",
      "memoryNote": "Parçalar birbirini bulunca nasıl güzelleşiyorsa, benim hayatım da seninle tamamlandı. İyi ki doğdun!"
    }
  },
  "slapGame": {
    "eyebrow": "Sinir Atma Köşesi",
    "title": "Beni Tokatla!",
    "subtitle": "Fotoğrafa dokun, Stres Lirası kazan, ULTİ barını doldur ve Dükkan'dan güçlen!",
    "photo": "images/ben.jpg",
    "photoAlt": "Benim fotoğrafım",
    "tapHint": "Fotoğrafa dokun, Stres Lirası kazan ve ULTİ barını doldur! ⚡",
    "counterLabel": "Toplam Tokat",
    "ultiLabel": "⚡ ULTİ BAR",
    "ultiReadyText": "⚡ ULTİ HAZIR! (TIKLA)",
    "ultiActiveText": "🔥 ULTİ AKTİF!",
    "ultiDurationSec": 5,
    "ultiBaseBonus": 150,
    "soundOnLabel": "Ses: Açık 🔊",
    "soundOffLabel": "Ses: Kapalı 🔇",
    "comicWords": [
      "ŞRAK!",
      "BAM!",
      "WHACK!",
      "PAT!",
      "GÜM!",
      "ÇAT!"
    ],
    "reactions": [
      "Ah!",
      "Tamam hak ettim",
      "Acıdı ama sen vurunca güzel",
      "Bir daha vurma barışalım",
      "Özür dilerimmm",
      "Eyvah elim yüzümden indi!",
      "Bu iyi geldi değil mi?",
      "Yavaş vur, hâlâ seninim!",
      "Of! Tam isabet!",
      "Tamam tamam, sen haklısın!",
      "ULTİ açma lütfen!",
      "Bir öpücükle geçer belki?"
    ],
    "shopPrices": {
      "upgrades": {
        "power": { "baseCost": 30, "growth": 1.45, "maxLevel": 50 },
        "crit": { "baseCost": 60, "growth": 1.55, "maxLevel": 20 },
        "combo": { "baseCost": 85, "growth": 1.52, "maxLevel": 15 },
        "fever": { "baseCost": 110, "growth": 1.55, "maxLevel": 15 }
      },
      "helpers": {
        "robot": { "baseCost": 100, "growth": 1.50, "maxLevel": 25, "dpsPerLevel": 2 },
        "slipper_bot": { "baseCost": 320, "growth": 1.55, "maxLevel": 20, "dpsPerLevel": 9 },
        "angry_cat": { "baseCost": 950, "growth": 1.60, "maxLevel": 15, "dpsPerLevel": 28 }
      },
      "weapons": {
        "hand": 0,
        "slipper": 25,
        "pillow": 60,
        "boxing": 120,
        "mom_slipper": 240,
        "pan": 420,
        "chicken": 680,
        "newspaper": 980,
        "guitar": 1450,
        "pie": 2100,
        "cactus": 3000,
        "trumpet": 4300,
        "boomerang": 6200,
        "wand": 9000,
        "mjolnir": 13500,
        "heart_bomb": 20000
      }
    }
  },
  "cake": {
    "eyebrow": "Büyük Final",
    "title": "Bir Dilek Tut ve Üfle",
    "subtitle": "Gözlerini kapat, kalbinden en güzel dileğini geçir. Mumlara tek tek dokunarak ya da mikrofonla üfleyerek söndürebilirsin.",
    "candleCount": 5,
    "blowButton": "Mumları Üfle ✨",
    "micButton": "Mikrofonla Üfle 🎙️",
    "micListening": "Üflemeni dinliyorum...",
    "micUnavailable": "Mikrofona erişilemedi, mumlara dokunarak veya butonla söndürebilirsin.",
    "relightButton": "Mumları Tekrar Yak",
    "finalTitle": "İyi ki Doğdun, İyi ki Varsın!",
    "finalMessage": "Tuttuğun tüm dilekler gerçek olsun sevgilim. Hayatım boyunca kutlamak istediğim en güzel gün senin doğum günün. Seni çok seviyorum! 💖",
    "finalSignature": "23 Aralık · Sonsuza dek seninle"
  },
  "newYearMode": {
    "password": "2401",
    "eyebrow": "Yeni Yıl Sürprizi · 2027",
    "title": "Mutlu Yıllar! ✨",
    "subtitle": "Kışın en soğuk gecesinde bile içimi ısıtan gülüşünle, yeni bir yıla daha seninle girmek en büyük şansım.",
    "romanticNote": "2026'da biriktirdiğimiz her anı, her kahkaha ve el ele yürüdüğümüz her yol için teşekkür ederim. 2027 bizim en güzel yılımız olsun, iyi ki varsın! ❄️❤️",
    "switchToBirthdayLabel": "🎂 Doğum Günü Moduna Dön",
    "logoutLabel": "Çıkış Yap",
    "unlockMessage": "Mutlu Yıllar! Gizli yılbaşı modu açıldı ❄️✨",
    "countdown": {
      "title": "2027'ye Kalan Süre",
      "targetDate": "2027-01-01T00:00:00",
      "arrivedTitle": "2027'ye Hoş Geldin! 🎉",
      "arrivedSubtitle": "Yeni yılın ilk saniyesinden son saniyesine kadar tüm güzellikler seninle olsun!"
    },
    "goals": {
      "title": "2027 Birlikte Yapacaklarımız",
      "subtitle": "Yıl boyunca tamamladığımız hayallerimizi işaretleyelim ✨",
      "items": [
        "Birlikte ilk yeni yıl kahvesini içmek ☕",
        "Yeni bir şehre hafta sonu kaçamağı yapmak ✈️",
        "Yıldızların altında dilek tutup piknik yapmak 🌙",
        "En sevdiğimiz filmleri battaniye altında maraton yapmak 🎬",
        "Evde birlikte yeni bir tatlı tarifi denemek 🧁",
        "2027'nin en güzel gün batımında fotoğraf çektirmek 📸"
      ]
    },
    "wishCard": {
      "title": "2027 Dilek Kartı",
      "closedHint": "Sürpriz yeni yıl dileğini açmak için karta dokun 🎁",
      "openButton": "Kartı Aç ✨",
      "wishTitle": "En Büyük Dileğim Sensin",
      "wishMessage": "2027 boyunca yüzünden gülümseme, kalbinden huzur, hayatımızdan sevgi hiç eksik olmasın. Tüm hayallerimiz birlikte gerçek olsun! 🥂❤️",
      "wishSign": "Mutlu Yıllar · 2027'ye seninle"
    }
  }
};
