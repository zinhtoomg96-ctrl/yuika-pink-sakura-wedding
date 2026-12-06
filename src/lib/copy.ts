export const WEDDING_AT = "2027-03-21T17:30:00+09:00";

export const MAPS_URL =
  "https://www.google.com/maps/search/?api=1&query=NEEDS%E9%9D%92%E5%B1%B1+by+T%26G+WEDDING+%E6%9D%B1%E4%BA%AC%E9%83%BD%E6%B8%AF%E5%8C%BA%E5%8D%97%E9%9D%92%E5%B1%B14%E4%B8%81%E7%9B%AE9-26";

const VENUE = "NEEDS青山 by T&G WEDDING";
const ADDRESS_JA = "〒107-0062 東京都港区南青山４丁目９−２６";
const ADDRESS_EN = "Minami-Aoyama 4-9-26, Minato-ku, Tokyo 107-0062";

export type Language = "en" | "my" | "ja";

type Beat = { time: string; title: string; detail: string };

type InvitationCopy = {
  kicker: string;
  names: string;
  dateLine: string;
  letterTitle: string;
  letter: string;
  venueTitle: string;
  venueName: string;
  schedule: string;
  beats: Beat[];
  addressLabel: string;
  address: string;
  maps: string;
  galleryTitle: string;
  galleryPrev: string;
  galleryNext: string;
  galleryOpen: string;
  galleryClose: string;
  photos: { src: string; alt: string }[];
  units: [string, string, string, string];
  rsvpDeadline: string;
  rsvpTitle: string;
  rsvpLead: string;
  fullName: string;
  phone: string;
  phoneHint: string;
  email: string;
  emailHint: string;
  groom: string;
  bride: string;
  accept: string;
  decline: string;
  accompanying: string;
  accompanyingHint: string;
  childrenAsk: string;
  childrenNo: string;
  childrenYes: string;
  childName: string;
  childHint: string;
  guestCount: string;
  diet: string;
  dietHint: string;
  wishes: string;
  send: string;
  arrival: string;
  thanks: string;
  thanksLead: string;
};

const photos = {
  en: [
    { src: "/gallery-blossom.svg", alt: "A spray of cherry blossom on pale silk" },
    { src: "/gallery-branch.svg", alt: "A flowering branch against blush paper" },
    { src: "/gallery-petals.svg", alt: "Fallen petals gathered on cotton" },
  ],
  my: [
    { src: "/gallery-blossom.svg", alt: "ပိုးသားပေါ်မှ ချယ်ရီပန်းခက်" },
    { src: "/gallery-branch.svg", alt: "နုပျိုသော စက္ကူပေါ်က ပန်းကိုင်း" },
    { src: "/gallery-petals.svg", alt: "ဝါဂွမ်းပေါ်သို့ ကြွေကျနေသော ပွင့်ဖတ်များ" },
  ],
  ja: [
    { src: "/gallery-blossom.svg", alt: "淡い絹に咲く桜" },
    { src: "/gallery-branch.svg", alt: "桃紙に伸びる花枝" },
    { src: "/gallery-petals.svg", alt: "木綿に散った花びら" },
  ],
};

export const copy: Record<Language, InvitationCopy> = {
  en: {
    kicker: "The wedding of",
    names: "KO & CHIT",
    dateLine: "Sunday, March 21, 2027 · Tokyo",
    letterTitle: "Formal Invitation",
    letter: `Together with their families,
U --- & Daw ---
(Dala Township, Yangon)
and
U --- & Daw ---
(Thanlyin Township, Yangon)
cordially request the honor of your presence
at the wedding celebration of
KO & CHIT`,
    venueTitle: "Timeline & Venue",
    venueName: VENUE,
    schedule: `Reception 17:00 • Dinner 17:30 • ${VENUE}`,
    beats: [
      { time: "17:00", title: "Reception", detail: "Welcome to the ceremony hall" },
      { time: "17:30", title: "Wedding dinner", detail: "A private reception" },
      { time: "The hall", title: VENUE, detail: "南青山4-9-26" },
    ],
    addressLabel: "Address",
    address: `${ADDRESS_EN}\n${ADDRESS_JA}`,
    maps: "View in Google Maps",
    galleryTitle: "Our Precious Moments",
    galleryPrev: "Previous photograph",
    galleryNext: "Next photograph",
    galleryOpen: "View photograph",
    galleryClose: "Close photograph",
    photos: photos.en,
    units: ["Days", "Hours", "Minutes", "Seconds"],
    rsvpDeadline: "Kindly submit your response by March 7, 2027",
    rsvpTitle: "Kindly reply",
    rsvpLead: "Tell us whether you will be with us on the twenty-first.",
    fullName: "Guest Full Name",
    phone: "Phone / LINE ID",
    phoneHint: "Phone number or LINE ID",
    email: "Email Address (Gmail)",
    emailHint: "example@gmail.com",
    groom: "Groom's Side",
    bride: "Bride's Side",
    accept: "Joyfully Accepts",
    decline: "Regretfully Declines",
    accompanying: "Accompanying Guest Name(s)",
    accompanyingHint: "e.g. Alex, May",
    childrenAsk: "Children Attending?",
    childrenNo: "No",
    childrenYes: "Yes",
    childName: "Child's Name & Age",
    childHint: "e.g. Alex (3 years)",
    guestCount: "Total Guests",
    diet: "Dietary Preferences / Allergies",
    dietHint: "e.g., No Pork, Halal, Vegetarian, None",
    wishes: "Wishes & Blessings for the Couple",
    send: "Send reply",
    arrival: "We kindly request your arrival by 5:30 PM\nfor the wedding celebration",
    thanks: "Your reply is sealed with the golden key.",
    thanksLead: "KO & CHIT will be so glad to know.",
  },
  my: {
    kicker: "မင်္ဂလာပွဲ",
    names: "မောင်ကို & မချစ်",
    dateLine: "၂၀၂၇ ခုနှစ်၊ မတ်လ ၂၁ ရက် တနင်္ဂနွေနေ့ • တိုကျို",
    letterTitle: "မင်္ဂလာဖိတ်ကြားလွှာ",
    letter: `ရန်ကုန်တိုင်းဒေသကြီး၊ ဒလမြို့နယ်နေ
ဦး--- နှင့် ဒေါ် ---
တို့၏သား
မောင်ကို
နှင့်
ရန်ကုန်တိုင်းဒေသကြီး၊ သန်လျင်မြို့နယ်နေ
ဦး--- နှင့် ဒေါ် ---
တို့၏သမီး
မချစ်
တို့၏
မင်္ဂလာပွဲသို့ ကြွရောက်
ချီးမြှင့်ပေးပါရန်
ခင်မင်ရင်းနှီးစွာ
ဖိတ်ကြားအပ်ပါသည်။`,
    venueTitle: "အချိန်ဇယားနှင့် နေရာ",
    venueName: VENUE,
    schedule: `ဧည့်ခံပွဲ ၁၇:၀၀ • မင်္ဂလာညစာ ၁၇:၃၀ • ${VENUE}`,
    beats: [
      { time: "၁၇:၀၀", title: "ဧည့်ခံပွဲ", detail: "မင်္ဂလာခန်းမသို့ ကြိုဆိုပါသည်" },
      { time: "၁၇:၃၀", title: "မင်္ဂလာညစာစားပွဲ", detail: "အထူးဧည့်ခံပွဲ" },
      { time: "ခန်းမနေရာ", title: VENUE, detail: "南青山4-9-26" },
    ],
    addressLabel: "လိပ်စာ",
    address: `${ADDRESS_JA}\n${ADDRESS_EN}`,
    maps: "Google Maps တွင် ကြည့်ရန်",
    galleryTitle: "အမှတ်တရ ပုံရိပ်များ",
    galleryPrev: "ယခင်ပုံ",
    galleryNext: "နောက်ပုံ",
    galleryOpen: "ပုံကို ကြည့်ရန်",
    galleryClose: "ပုံကို ပိတ်ရန်",
    photos: photos.my,
    units: ["ရက်", "နာရီ", "မိနစ်", "စက္ကန့်"],
    rsvpDeadline: "၂၀၂၇ ခုနှစ်၊ မတ်လ ၇ ရက်နေ့ နောက်ဆုံးထား၍ ဖြည့်သွင်းပေးပါရန်",
    rsvpTitle: "တက်ရောက်ရန် အကြောင်းပြန်ပါ",
    rsvpLead: "မတ်လ ၂၁ ရက်နေ့တွင် အတူရှိမည်လား ပြောပြပါ။",
    fullName: "ဧည့်သည်အမည်အပြည့်အစုံ",
    phone: "ဖုန်း / LINE ID",
    phoneHint: "ဖုန်းနံပါတ် သို့မဟုတ် LINE ID",
    email: "Gmail / အီးမေးလ်",
    emailHint: "example@gmail.com",
    groom: "သတို့သားဘက်",
    bride: "သတို့သမီးဘက်",
    accept: "တက်ရောက်ပါမည်",
    decline: "မတက်ရောက်နိုင်ပါ",
    accompanying: "အတူတူ ပွဲတက်ရောက်မည့်သူ အမည်",
    accompanyingHint: "ဥပမာ - မောင်--- (သို့မဟုတ်) မောင်---၊ မ---",
    childrenAsk: "ကလေးငယ် ပါဝင်ပါသလား?",
    childrenNo: "မပါပါ",
    childrenYes: "ပါဝင်ပါသည်",
    childName: "ကလေးအမည်နှင့် အသက်",
    childHint: "ဥပမာ - မောင်--- (၃ နှစ်)",
    guestCount: "ဧည့်သည်ဦးရေ",
    diet: "အစားအသောက် / ဓာတ်မတည့်မှု",
    dietHint: "ဥပမာ ဝက်သားမစား၊ ဟလာလ်၊ သက်သက်လွတ်၊ မရှိ",
    wishes: "စုံတွဲအတွက် ဆုတောင်းစကား",
    send: "အကြောင်းပြန်မည်",
    arrival: "မင်္ဂလာပွဲသို့ ညနေ ၅:၃၀ အရောက် တက်ရောက်ပေးပါရန်\nလေးစားစွာဖြင့် မေတ္တာရပ်ခံအပ်ပါတယ် ခင်ဗျာ/ရှင်",
    thanks: "ရွှေသော့ဖြင့် အကြောင်းပြန်စာကို တံဆိပ်ခတ်ပြီးပါပြီ။",
    thanksLead: "ကို နှင့် ချစ် ဝမ်းသာကြပါလိမ့်မည်။",
  },
  ja: {
    kicker: "ご結婚式",
    names: "KO & CHIT",
    dateLine: "2027年3月21日（日）· 東京",
    letterTitle: "ご婚礼のご案内",
    letter: `謹啓

皆様におかれましては
ますますご清祥のこととお慶び申し上げます

このたび　私たちは結婚をすることになりました
つきましては　日頃お世話になっております皆様に
感謝を込めて　ささやかな小宴を催したく存じます

ご多用中　誠に恐縮ではございますが
ぜひご出席をいただきたく　ご案内申し上げます

謹白
KO & CHIT`,
    venueTitle: "日程と会場",
    venueName: VENUE,
    schedule: `受付 17:00 • 祝宴 17:30 • ${VENUE}`,
    beats: [
      { time: "17:00", title: "お出迎え", detail: "披露宴会場へようこそ" },
      { time: "17:30", title: "ご祝宴", detail: "特別なおもてなし" },
      { time: "会場", title: VENUE, detail: "南青山4-9-26" },
    ],
    addressLabel: "住所",
    address: ADDRESS_JA,
    maps: "Google マップで見る",
    galleryTitle: "ふたりの思い出",
    galleryPrev: "前の写真",
    galleryNext: "次の写真",
    galleryOpen: "写真を見る",
    galleryClose: "写真を閉じる",
    photos: photos.ja,
    units: ["日", "時間", "分", "秒"],
    rsvpDeadline: "誠に勝手ながら 2027年3月7日 までにご返信をお願いいたします",
    rsvpTitle: "ご出欠のお願い",
    rsvpLead: "3月21日、ご一緒いただけますでしょうか。",
    fullName: "ご出席者名",
    phone: "電話 / LINE ID",
    phoneHint: "電話番号または LINE ID",
    email: "メールアドレス (Gmail)",
    emailHint: "example@gmail.com",
    groom: "新郎側",
    bride: "新婦側",
    accept: "ご出席",
    decline: "ご欠席",
    accompanying: "同伴者様のお名前",
    accompanyingHint: "例：山田様、佐藤様",
    childrenAsk: "お子様のご同伴",
    childrenNo: "なし",
    childrenYes: "あり",
    childName: "お子様のお名前・ご年齢",
    childHint: "例：太郎（3歳）",
    guestCount: "ご出席人数",
    diet: "食事のご要望 / アレルギー",
    dietHint: "例：豚肉なし、ハラル、ベジタリアン、なし",
    wishes: "お二人へのお祝いの言葉",
    send: "返事を送る",
    arrival: "当日は午後5時30分までにお越しくださいますよう\n心よりお願い申し上げます",
    thanks: "金の鍵にてご返事を承りました。",
    thanksLead: "KO と CHIT が喜んでおります。",
  },
};
