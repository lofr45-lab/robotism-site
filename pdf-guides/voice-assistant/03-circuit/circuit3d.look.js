/* مظهر القطع ونصوص الشرح (من صور القطع). التوصيلات والفتحات كلها في circuit3d.data.js */
window.ROBOTISM_3D_LOOK = window.ROBOTISM_3D_LOOK || {};
window.ROBOTISM_3D_LOOK["voice-assistant-circuit"] = {
  warning: {
    ar: "تنبيه قبل التوصيل: صور القطع تُظهر لوحة Seeed XIAO ESP32S3 وليس SuperMini، ومواقع بعض البنات (اللوحة والمايك ومخرجي السماعة) تختلف عن المرسوم هنا. وصّل حسب الأسماء المطبوعة على قطعك، لا حسب مواقعها في العرض.",
    en: "Before wiring: the part photos show a Seeed XIAO ESP32S3, not a SuperMini, and some pin positions (board, mic, speaker outputs) differ from this drawing. Wire by the printed names on your parts, not by position."
  },
  parts: {
    esp: { type: "mcu", color: "#141519", blurb: { ar: "عقل الجهاز: تقرأ المايك، تتصل بالسيرفر عبر الواي فاي، وتشغّل الرد.", en: "The brain: reads the mic, talks to the server over Wi-Fi and plays the reply." } },
    mic: { type: "mic", color: "#17181d", header: "#f2c418", blurb: { ar: "مايك رقمي يلتقط صوتك ويرسله للشريحة عبر I2S.", en: "A digital mic that sends your voice to the board over I2S." } },
    amp: { type: "amp", color: "#4a1d80", header: "#f2c418", blurb: { ar: "يحوّل الصوت الرقمي إلى قدرة تشغّل السماعة.", en: "Turns digital audio into power that drives the speaker." } },
    pot: { type: "pot", blurb: { ar: "مقبض مستوى الصوت: جهد الطرف الأوسط يتغير مع لفّه.", en: "The volume knob: the wiper voltage changes as you turn it." } },
    spk: { type: "speaker", color: "#1b1d22", blurb: { ar: "تُخرج صوت المساعد. طرفاها على مخرجي المضخم فقط، وليس على GND.", en: "Plays the assistant's voice. Connect it only to the amp outputs, never to GND." } }
  }
};
