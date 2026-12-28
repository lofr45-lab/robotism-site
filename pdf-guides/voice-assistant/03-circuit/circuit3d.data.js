/* =====================================================================
   بيانات «الشكل بال3D» — المساعد الصوتي، القسم 03
   المحرك العام في /viewer3d ولا يحتاج تعديلاً: غيّر هذا الملف فقط.

   الفتحات:  "a1".."j63"  (a–e نصف، f–j النصف الآخر)
   خطوط الطاقة: "T+4" "T-7" "B-39"  (T العلوي، B السفلي، والرقم = العمود)
   أطراف خارج البريد بورد: "amp:+" "spk:-"

   الوصلات مأخوذة من 03-circuit. أرقام الفتحات «تخطيط مقترح للمراجعة».
   شكل القطع وترتيب بناتها «مبدئي» إلى أن يطابَق بصور القطع (partsVerified).
   ===================================================================== */
window.ROBOTISM_3D = window.ROBOTISM_3D || {};
window.ROBOTISM_3D["voice-assistant-circuit"] = {
  partsVerified: false,
  board: { cols: 63 },
  rails: { "T+": { ar: "خط 3.3V", en: "3.3V rail" }, "T-": { ar: "خط GND", en: "GND rail" },
           "B+": { ar: "خط موجب (غير مستخدم)", en: "Positive rail (unused)" }, "B-": { ar: "خط GND", en: "GND rail" } },

  /* x = رقم العمود (يقبل كسوراً)، z = العمق على اللوحة (سالب = جهة f–j). الوحدة = مسافة فتحة واحدة (2.54mm) */
  parts: [
    { id: "esp", name: { ar: "المتحكم ESP32-S3 SuperMini", en: "ESP32-S3 SuperMini" }, title: "ESP32-S3",
      body: { x: 28, z: -0.5, w: 9.4, d: 7.2, y: 1.1, h: 0.35, color: "#15171c", ink: "#f4f6f9" },
      features: [
        { x: 22.7, z: -0.5, w: 2.2, d: 3.2, h: 1.0, color: "#b9bec7" },
        { x: 29.5, z: -0.5, w: 3, d: 3, h: 0.5, color: "#2b2f37" }
      ],
      pins: { TX: "d24", RX: "d25", "1": "d26", "2": "d27", "3": "d28", "4": "d29", "5": "d30", "6": "d31", "7": "d32",
              "5V": "h24", GND: "h25", "3V3": "h26", "13": "h27", "12": "h28", "11": "h29", "10": "h30", "9": "h31", "8": "h32" } },
    { id: "mic", name: { ar: "المايك INMP441", en: "INMP441 microphone" }, title: "INMP441",
      body: { x: 15, z: -0.5, w: 5.4, d: 5.6, y: 0.9, h: 0.3, color: "#5b2a86", ink: "#ffffff", shape: "round" },
      features: [],
      pins: { "L/R": "e14", WS: "e15", SCK: "e16", SD: "g14", VDD: "g15", GND: "g16" } },
    { id: "amp", name: { ar: "المضخم MAX98357A", en: "MAX98357A amplifier" }, title: "MAX98357A",
      body: { x: 45, z: 1.0, w: 7.4, d: 7.6, y: 1.0, h: 0.3, color: "#1d4f91", ink: "#ffffff" },
      features: [ { x: 45, z: -1.7, w: 4, d: 1.8, h: 1.6, color: "#2f9e62" } ],
      pins: { LRC: "b42", BCLK: "b43", DIN: "b44", GAIN: "b45", SD: "b46", GND: "b47", Vin: "b48" },
      terminals: { "+": { x: 44, z: -1.7, y: 2.7 }, "-": { x: 46, z: -1.7, y: 2.7 } } },
    { id: "pot", name: { ar: "المقاومة المتغيرة B10K", en: "B10K potentiometer" }, title: "B10K",
      body: { x: 6, z: 7.6, w: 6.4, d: 5.4, y: 1.0, h: 2.2, color: "#3f6fa8", ink: "#ffffff" },
      features: [ { x: 6, z: 8.2, r: 1.5, h: 3.4, color: "#c9ced6" } ],
      pins: { "1": "b4", "2": "b6", "3": "b8" } },
    { id: "spk", name: { ar: "السماعة 4Ω 3W", en: "4Ω 3W speaker" }, title: "4Ω 3W",
      body: { x: 72, z: -4, w: 11, d: 16, y: 0, h: 2.6, color: "#1a1c21", ink: "#f4f6f9" },
      features: [ { x: 72, z: -4, r: 4.4, h: 0.5, color: "#3a3e47" } ],
      pins: {},
      terminals: { "+": { x: 66.5, z: -6, y: 1.6 }, "-": { x: 66.5, z: -2, y: 1.6 } } }
  ],

  /* h = ارتفاع قوس السلك. عدّله إذا تقاطع سلكان */
  wires: [
    { id: "w1",  part: "esp", color: "#E07B00", from: "j26", to: "T+27", h: 2.0, name: { ar: "3V3 من الشريحة إلى خط 3.3V", en: "3V3 to the 3.3V rail" } },
    { id: "w2",  part: "esp", color: "#3D4450", from: "j25", to: "T-25", h: 1.4, name: { ar: "GND من الشريحة إلى خط GND", en: "Board GND to the GND rail" } },
    { id: "w3",  part: "mic", color: "#E07B00", from: "T+15", to: "j15", h: 3.0, name: { ar: "تغذية المايك VDD ← 3.3V", en: "Mic VDD from 3.3V" } },
    { id: "w4",  part: "mic", color: "#3D4450", from: "T-16", to: "j16", h: 1.8, name: { ar: "أرضي المايك GND", en: "Mic GND" } },
    { id: "w5",  part: "mic", color: "#3D4450", from: "d14", to: "T-13", h: 4.4, name: { ar: "L/R المايك ← GND", en: "Mic L/R to GND" } },
    { id: "w6",  part: "mic", color: "#1F6FD1", from: "c15", to: "c29", h: 2.6, name: { ar: "WS المايك ← GPIO 4", en: "Mic WS to GPIO 4" } },
    { id: "w7",  part: "mic", color: "#1F6FD1", from: "b16", to: "b30", h: 3.4, name: { ar: "SCK المايك ← GPIO 5", en: "Mic SCK to GPIO 5" } },
    { id: "w8",  part: "mic", color: "#1F6FD1", from: "i14", to: "c31", h: 4.6, name: { ar: "SD المايك ← GPIO 6", en: "Mic SD to GPIO 6" } },
    { id: "w9",  part: "pot", color: "#E07B00", from: "T+4", to: "d4", h: 3.2, name: { ar: "طرف المقاومة 1 ← 3.3V", en: "Pot end 1 to 3.3V" } },
    { id: "w10", part: "pot", color: "#7A4CC2", from: "c6", to: "a26", h: 5.6, name: { ar: "الطرف الأوسط (Wiper) ← GPIO 1", en: "Pot wiper to GPIO 1" } },
    { id: "w11", part: "pot", color: "#3D4450", from: "d8", to: "T-7", h: 2.4, name: { ar: "طرف المقاومة 2 ← GND", en: "Pot end 2 to GND" } },
    { id: "w12", part: "amp", color: "#D61A22", from: "j24", to: "a48", h: 7.4, name: { ar: "تغذية المضخم Vin ← 5V", en: "Amp Vin from 5V" } },
    { id: "w13", part: "amp", color: "#3D4450", from: "T-39", to: "B-39", h: 2.2, name: { ar: "جسر GND بين خطّي السالب", en: "GND bridge between rails" } },
    { id: "w14", part: "amp", color: "#3D4450", from: "a47", to: "B-47", h: 1.4, name: { ar: "أرضي المضخم GND", en: "Amp GND" } },
    { id: "w15", part: "amp", color: "#12865A", from: "a42", to: "a32", h: 3.0, name: { ar: "LRC المضخم ← GPIO 7", en: "Amp LRC to GPIO 7" } },
    { id: "w16", part: "amp", color: "#12865A", from: "i32", to: "a43", h: 5.0, name: { ar: "BCLK المضخم ← GPIO 8", en: "Amp BCLK to GPIO 8" } },
    { id: "w17", part: "amp", color: "#12865A", from: "j31", to: "a44", h: 6.2, name: { ar: "DIN المضخم ← GPIO 9", en: "Amp DIN to GPIO 9" } },
    { id: "w18", part: "amp", color: "#8A5A2B", from: "amp:+", to: "spk:+", h: 6.0, name: { ar: "مخرج السماعة +", en: "Speaker output +" } },
    { id: "w19", part: "amp", color: "#8A5A2B", from: "amp:-", to: "spk:-", h: 4.0, name: { ar: "مخرج السماعة −", en: "Speaker output −" } }
  ],

  legend: [
    ["#D61A22", { ar: "5V", en: "5V" }], ["#E07B00", { ar: "3.3V", en: "3.3V" }], ["#3D4450", { ar: "GND", en: "GND" }],
    ["#1F6FD1", { ar: "I2S المايك", en: "Mic I2S" }], ["#12865A", { ar: "I2S المضخم", en: "Amp I2S" }],
    ["#7A4CC2", { ar: "قراءة تناظرية", en: "Analog" }], ["#8A5A2B", { ar: "السماعة", en: "Speaker" }]
  ]
};
