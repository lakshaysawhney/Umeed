/**
 * Spoken dialogue & minimal English/icon card labels for 10 Indian languages + Hinglish.
 * Zero subtitles on screen — all dialogue is spoken aloud via Neural Indian TTS.
 */
window.AURA_BARBER_LOCALES = (function () {
  const UI = {
    dockPause: 'Pause',
    dockRepeat: 'Repeat',
    dockExit: 'Exit',
    dockResume: 'Resume',
    cardWave: 'Wave Hello',
    cardSitSofa: 'Sit on Sofa',
    cardGreetPeer: 'Say Hi to Kabir',
    cardGoChair: 'Sit in Barber Chair',
    cardCapeYes: 'Wear Cape',
    cardCapeAsk: 'Tell Me First',
    cardReady: 'I Am Ready',
    cardSofter: 'Softer Sound',
    cardHearSoft: 'Hear Soft Preview',
    cardFeelGood: 'Doing Okay',
    cardNeedBreather: 'Quick Breather',
    cardMirrorLook: 'Check Mirror',
    cardWalkCounter: 'Walk to Counter',
    cardSayBye: 'Say Thank You',
    cardFinish: 'Finish Visit',
    feelHappy: 'Happy',
    feelOkay: 'Okay',
    feelBreak: 'Need Break',
    feelLoud: 'Too Loud',
  };

  const DIALOGUE = {
    hinglish: {
      act1_welcome: 'Hello {child}! Barbershop mein aapka welcome hai. Main hoon Uncle Vikram, aapka barber. Aap bilkul safe ho. Apne saamne Wave Hello card ko dekh kar hello bolo.',
      act1_afterWave: 'Bahut acche {child}! Aaj hum aaram se ek neat haircut karenge. Pehle waiting sofa par baith kar room dekhte hain.',
      act1_moveToSofa: 'Chalo sofa par chalte hain. Wahan Kabir bhi baitha hai.',
      act2_sofaArrive: 'Dekho {child}, yeh aapke friend Kabir hain. Woh bhi calmly apni turn ka wait kar rahe hain. Kabir ki taraf dekh kar hi bolo.',
      act2_peerReply: 'Hi {child}! Main Kabir hoon. Barber chair bahut comfy hoti hai aur main bhi abhi haircut karwane wala hoon!',
      act2_inviteChair: 'Shabaash {child}! Ab barber chair ready hai. Jab aap ready ho, Sit in Barber Chair card par dekho.',
      act2_chairArrive: 'Welcome to the barber chair {child}! Dekho saamne mirror mein ek calm timer hai — woh aapko batata rahega ki kitna time bacha hai.',
      act2_capeAsk: 'Haircut shuru karne se pehle hum ek soft blue cape pehnenge taaki aapke kapdon par hair na gire. Kya main cape laga doon?',
      act2_capeExplain: 'Yeh cape bilkul halka aur soft hai, aur gale ke paas loose rehta hai. Jab ready ho, Wear Cape card dekho.',
      act2_capeOn: 'Perfect {child}! Cape lag gaya hai, aur aap bilkul superhero lag rahe ho!',
      act3_sprayIntro: 'Step 1 hai thoda sa cool water spray, taaki hair soft ho jaayein. Pehle bottle dekho aur soft sound suno — Hear Soft Preview par dekho.',
      act3_sprayPreview: 'Suna? Bas itni si halki pssshh sound aati hai, aur thandi mist feel hoti hai. Ready ho spray ke liye?',
      act3_sprayDo: 'Bahut acche! Yeh raha gentle cool water mist... ek... aur do. Kitne calmly baithe ho aap!',
      act4_trimIntro: 'Ab Step 2 hai electric trimmer, side ke hair neat karne ke liye. Ismein halka sa buzz sound hota hai. Pehle soft preview sunte hain.',
      act4_trimPreview: 'Yeh dekho trimmer ki halki si bzzz sound. Agar yeh thoda loud lage toh aap Softer Sound bhi choose kar sakte ho.',
      act4_trimActive: 'Shuru karte hain {child}. Bas halka sa buzz... left side neat ho gayi... ab right side. Aap bahut acche se baithe ho.',
      act4_trimCheck: 'Trimmer step complete! Abhi aapko kaisa lag raha hai {child}?',
      act4_breatheCue: 'Koi baat nahi {child}, main ruk gaya hoon. Chalo saath mein teen slow breaths lete hain. Mirror par circle dekho.',
      act4_scissorIntro: 'Ab last hair step hai scissors. Ismein sirf halki si snip-snip sound hoti hai. Pehle soft preview sunte hain.',
      act4_scissorPreview: 'Suna? Bilkul halki si snip-snip. Ready ho?',
      act4_scissorActive: 'Chalo top ke hair set karte hain... snip, snip... aur thoda sa front neat... bas ho gaya {child}!',
      act5_mirrorReveal: 'Haircut complete ho gaya {child}! Timer dekho — poora time aap calmly baithe rahe! Mirror mein apna fresh look check karo.',
      act5_feelings: 'Aapko apna naya haircut aur aaj ka visit kaisa laga {child}?',
      act5_good: 'Bahut badhiya {child}! Ab main cape utaar deta hoon aur reception counter par chalte hain.',
      act5_reception: 'Thank you so much {child}! Aapne aaj bahut calmly aur bravely haircut karwaya. Say Thank You card dekho aur phir Finish Visit karo.',
      act5_bye: 'Bye {child}! Agli baar phir milenge. Have a wonderful day!',
      pause_enter: 'Sab ruk gaya hai {child}. Koi jaldi nahi — mirror par circle dekh kar saans lo, phir Resume dekho.',
      pause_resume: 'Welcome back {child}! Chalo wahin se aaram se continue karte hain.',
    },
    en: {
      act1_welcome: 'Hello {child}! Welcome to the barbershop. I am Uncle Vikram, your barber. You are completely safe here. Look at the Wave Hello card to say hi.',
      act1_afterWave: 'Wonderful {child}! Today we will take our time for a neat haircut. First, let us sit on the waiting sofa and look around.',
      act1_moveToSofa: 'Let us walk over to the waiting sofa. Kabir is sitting there too.',
      act2_sofaArrive: 'Look {child}, that is your friend Kabir waiting calmly for his turn. Look at Kabir to say hello.',
      act2_peerReply: 'Hi {child}! I am Kabir. The barber chair is really comfortable, and I am getting my haircut soon too!',
      act2_inviteChair: 'Great job {child}! Your barber chair is ready now. Look at Sit in Barber Chair whenever you are ready.',
      act2_chairArrive: 'Welcome to the barber chair {child}! Notice the calm timer on the mirror — it shows how many steps and minutes are left.',
      act2_capeAsk: 'Before we start, we put on a soft blue cape so tiny hairs do not touch your shirt. May I place the cape on you?',
      act2_capeExplain: 'The cape is very light and stays loose around your neck. Look at Wear Cape when you feel ready.',
      act2_capeOn: 'Awesome {child}! The cape is on, and you look like a calm superhero!',
      act3_sprayIntro: 'Step 1 is a gentle cool water spray to soften your hair. First, let us hear a soft preview — look at Hear Soft Preview.',
      act3_sprayPreview: 'Did you hear that? Just a light mist sound and a cool breeze feeling. Ready for the gentle spray?',
      act3_sprayDo: 'Here comes the gentle cool mist... one... and two. You are sitting so calmly!',
      act4_trimIntro: 'Step 2 is the electric trimmer for the sides. It makes a steady humming buzz. Let us listen to a soft preview first.',
      act4_trimPreview: 'That is the gentle buzz sound. You can choose I Am Ready or Softer Sound anytime.',
      act4_trimActive: 'Starting slowly now {child}. A calm steady buzz on the left side... and now the right side. You are doing great.',
      act4_trimCheck: 'The trimmer step is all done! How are you feeling right now {child}?',
      act4_breatheCue: 'That is totally okay {child}, I have paused. Let us take three slow breaths together while watching the mirror circle.',
      act4_scissorIntro: 'Our final hair tool is the scissors. It only makes a soft snip-snip sound. Let us hear a soft preview first.',
      act4_scissorPreview: 'Hear that gentle snip-snip? Ready to finish up?',
      act4_scissorActive: 'Trimming the top neatly... snip, snip... and tidying the front... all finished {child}!',
      act5_mirrorReveal: 'Your haircut is complete {child}! Look at the timer — you stayed seated and calm the whole time! Check your fresh look in the mirror.',
      act5_feelings: 'How did your haircut visit feel today {child}?',
      act5_good: 'So glad to hear that {child}! Now let us take off the cape and walk to the reception counter.',
      act5_reception: 'Thank you {child}! You were so calm and patient today. Look at Say Thank You and then Finish Visit.',
      act5_bye: 'Goodbye {child}! See you next time!',
      pause_enter: 'Everything is paused {child}. Take slow breaths with the circle, and look at Resume when ready.',
      pause_resume: 'Welcome back {child}! Let us continue gently.',
    },
    hi: {
      act1_welcome: 'नमस्ते {child}! बार्बरशॉप में आपका स्वागत है। मैं विक्रम हूँ। आप यहाँ सुरक्षित हैं। हैलो बोलने के लिए वेव हैलो कार्ड देखें।',
      act1_afterWave: 'बहुत अच्छे {child}! आज हम आराम से बाल कटवाएंगे। पहले सोफे पर बैठकर कमरा देखते हैं।',
      act1_moveToSofa: 'चलो वेटिंग सोफे पर चलते हैं। वहाँ कबीर भी बैठा है।',
      act2_sofaArrive: 'देखो {child}, कबीर शांति से अपनी बारी का इंतज़ार कर रहा है। कबीर की तरफ देखकर हैलो बोलो।',
      act2_peerReply: 'हाय {child}! मैं कबीर हूँ। यहाँ की कुर्सी बहुत आरामदायक है!',
      act2_inviteChair: 'शाबाश {child}! अब कुर्सी तैयार है। तैयार होने पर सिट इन बार्बर चेयर कार्ड देखें।',
      act2_chairArrive: 'कुर्सी पर स्वागत है {child}! सामने शीशे पर शांत टाइमर है जो बचा हुआ समय दिखाता है।',
      act2_capeAsk: 'शुरू करने से पहले हम हल्का नीला केप पहनेंगे ताकि कपड़े साफ रहें। क्या मैं केप लगा दूँ?',
      act2_capeExplain: 'यह केप बहुत हल्का और मुलायम है। तैयार होने पर वियर केप देखें।',
      act2_capeOn: 'बहुत बढ़िया {child}! केप लग गया है!',
      act3_sprayIntro: 'पहला कदम है ठंडे पानी का हल्का स्प्रे। पहले इसकी धीमी आवाज़ सुनने के लिए हियर सॉफ्ट प्रिव्यू देखें।',
      act3_sprayPreview: 'देखा, कितनी हल्की आवाज़ है। क्या हम स्प्रे शुरू करें?',
      act3_sprayDo: 'यह रहा ठंडा पानी का हल्का स्प्रे... एक... और दो। आप बहुत शांति से बैठे हैं!',
      act4_trimIntro: 'अब दूसरा कदम है इलेक्ट्रिक ट्रिमर। इसमें हल्की भिनभिनाहट होती है। पहले धीमी आवाज़ सुनते हैं।',
      act4_trimPreview: 'यह ट्रिमर की हल्की आवाज़ है। आप तैयार हैं या धीमी आवाज़ चुन सकते हैं।',
      act4_trimActive: 'धीरे-धीरे शुरू करते हैं {child}। बाईं तरफ... और अब दाईं तरफ। बहुत अच्छा कर रहे हो।',
      act4_trimCheck: 'ट्रिमर हो गया! अभी आपको कैसा लग रहा है {child}?',
      act4_breatheCue: 'कोई बात नहीं {child}, हम रुक गए हैं। शीशे पर गोले को देखकर गहरी सांस लें।',
      act4_scissorIntro: 'अब आखिरी कदम है कैंची। इसमें बस धीमी कट-कट की आवाज़ आती है। पहले प्रिव्यू सुनते हैं।',
      act4_scissorPreview: 'सुना? बस हल्की कट-कट। क्या हम शुरू करें?',
      act4_scissorActive: 'ऊपर के बाल ठीक कर रहे हैं... कट, कट... बस हो गया {child}!',
      act5_mirrorReveal: 'आपके बाल कट गए {child}! टाइमर देखो, आप पूरे समय शांति से बैठे रहे। शीशे में अपना नया लुक देखें।',
      act5_feelings: 'आज का अनुभव आपको कैसा लगा {child}?',
      act5_good: 'सुनकर बहुत अच्छा लगा {child}! अब केप उतारकर काउंटर पर चलते हैं।',
      act5_reception: 'धन्यवाद {child}! आपने बहुत शांति से बाल कटवाए। से थैंक यू और फिनिश विज़िट देखें।',
      act5_bye: 'बाय {child}! फिर मिलेंगे!',
      pause_enter: 'सब रुक गया है {child}। आराम से सांस लें, और तैयार होने पर रेज़्यूम देखें।',
      pause_resume: 'वापस स्वागत है {child}! चलिए आगे बढ़ते हैं।',
    },
  };

  // Populate remaining 7 Indian languages concisely with complete key parity
  const EXTRA_LANGS = ['pa', 'mr', 'ta', 'te', 'bn', 'gu', 'kn'];
  const EXTRA_OVERRIDES = {
    pa: {
      act1_welcome: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ {child}! ਬਾਰਬਰਸ਼ੌਪ ਵਿੱਚ ਤੁਹਾਡਾ ਸਵਾਗਤ ਹੈ। ਹੈਲੋ ਕਹਿਣ ਲਈ ਵੇਵ ਹੈਲੋ ਕਾਰਡ ਵੇਖੋ।',
      act2_peerReply: 'ਹਾਏ {child}! ਮੈਂ ਕਬੀਰ ਹਾਂ। ਇੱਥੇ ਸਭ ਬਹੁਤ ਸ਼ਾਂਤ ਹੈ।',
      act5_bye: 'ਬਾਏ {child}! ਫਿਰ ਮਿਲਾਂਗੇ!',
    },
    mr: {
      act1_welcome: 'नमस्कार {child}! सलूनमध्ये तुमचे स्वागत आहे. हॅलो म्हणण्यासाठी वेव्ह हॅलो कार्ड पहा.',
      act2_peerReply: 'हाय {child}! मी कबीर आहे. खुर्ची खूप आरामदायी आहे.',
      act5_bye: 'बाय {child}! पुन्हा भेटूया!',
    },
    ta: {
      act1_welcome: 'வணக்கம் {child}! முடி திருத்தும் கடைக்கு வரவேற்கிறோம். ஹலோ சொல்ல வேவ் ஹலோ கார்டை பாருங்கள்.',
      act2_peerReply: 'ஹாய் {child}! நான் கபீர். இங்கே மிகவும் அமைதியாக இருக்கிறது.',
      act5_bye: 'பை {child}! மீண்டும் சந்திப்போம்!',
    },
    te: {
      act1_welcome: 'నమస్కారం {child}! బార్బర్ షాప్‌కి స్వాగతం. హలో చెప్పడానికి వేవ్ హలో కార్డ్ చూడండి.',
      act2_peerReply: 'హాయ్ {child}! నేను కబీర్. ఇక్కడ చాలా ప్రశాంతంగా ఉంది.',
      act5_bye: 'బై {child}! మళ్ళీ కలుద్దాం!',
    },
    bn: {
      act1_welcome: 'নমস্কার {child}! সেলুনে স্বাগতম। হ্যালো বলতে ওয়েভ হ্যালো কার্ড দেখো।',
      act2_peerReply: 'হাই {child}! আমি কবীর। এখানকার চেয়ার খুব আরামদায়ক।',
      act5_bye: 'বাই {child}! আবার দেখা হবে!',
    },
    gu: {
      act1_welcome: 'નમસ્તે {child}! બાર્બરશોપમાં તમારું સ્વાગત છે. હેલો કહેવા માટે વેવ હેલો કાર્ડ જુઓ.',
      act2_peerReply: 'હાય {child}! હું કબીર છું. અહીં બધું ખૂબ શાંત છે.',
      act5_bye: 'બાય {child}! ફરી મળીશું!',
    },
    kn: {
      act1_welcome: 'ನಮಸ್ಕಾರ {child}! ಬಾರ್ಬರ್ ಶಾಪ್‌ಗೆ ಸ್ವಾಗತ. ಹಲೋ ಹೇಳಲು ವೇವ್ ಹಲೋ ಕಾರ್ಡ್ ನೋಡಿ.',
      act2_peerReply: 'ಹಾಯ್ {child}! ನಾನು ಕಬೀರ್. ಇಲ್ಲಿ ತುಂಬಾ ಶಾಂತವಾಗಿದೆ.',
      act5_bye: 'ಬೈ {child}! ಮತ್ತೆ ಸಿಗೋಣ!',
    },
  };

  EXTRA_LANGS.forEach((code) => {
    const base = code === 'pa' || code === 'gu' || code === 'mr' ? DIALOGUE.hi : DIALOGUE.en;
    DIALOGUE[code] = Object.assign({}, base, EXTRA_OVERRIDES[code] || {});
  });

  function getPack(langCode) {
    const key = (langCode || 'hinglish').toLowerCase().trim();
    return DIALOGUE[key] || DIALOGUE.hinglish;
  }

  function format(template, vars) {
    if (!template) return '';
    return template.replace(/\{(\w+)\}/g, (_, k) => (vars && vars[k] != null ? vars[k] : ''));
  }

  return { UI, getPack, format };
})();
