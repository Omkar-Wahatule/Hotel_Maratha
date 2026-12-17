// हॉटेल मराठा — संपूर्ण मराठी मेन्यू डेटा व टेबल मांडणी
// Hotel Maratha — Complete Marathi Menu Data & Table Configuration

window.HOTEL_CONFIG = {
  nameMarathi: "हॉटेल मराठा",
  nameEnglish: "Hotel Maratha",
  tagline: "अस्सल कोल्हापुरी व मराठमोळी चव • फॅमिली रेस्टॉरंट अँड बारबेक्यू",
  whatsappNumber: "918767363785",
  whatsappDisplay: "8767363785",
  address: "टोकी, लासूर, छ. संभाजीनगर (Toki, Lasur, Chh. Sambhajinagar)",
  gstRate: 0.05, // ५% जीएसटी (पर्यायी लागू)
  totalTables: 16,
  managerPin: "1234"
};

window.MENU_CATEGORIES = [
  { id: "all", name: "सर्व मेन्यू", icon: "🍽️" },
  { id: "thali", name: "स्पेशल थाळी", icon: "🥘" },
  { id: "starters", name: "स्टार्टर्स व नाश्ता", icon: "🥟" },
  { id: "nonveg", name: "मांसाहारी जेवण", icon: "🍗" },
  { id: "veg", name: "शाकाहारी जेवण", icon: "🥗" },
  { id: "rice_bread", name: "भाकरी व भात", icon: "🫓" },
  { id: "desserts", name: "गोड व पेये", icon: "🍮" }
];

window.MENU_ITEMS = [
  {
    id: "mutton-thali",
    name: "मराठा स्पेशल मटण थाळी",
    category: "thali",
    type: "nonveg",
    spice: "झणझणीत",
    spiceLevel: 3,
    popular: true,
    chefSpecial: true,
    prepTime: "२० मिनिटे",
    image: "images/mutton-thali.svg",
    description: "अस्सल कोल्हापुरी तांबडा व पांढरा रस्सा, मटण सुक्का, २ ज्वारीच्या भाकरी, इंद्रायणी भात, कांदा-लिंबू व सोलकढी.",
    keywords: "mutton thali तांबडा पांढरा रस्सा मटण थाळी",
    variants: [
      { label: "फुल थाळी", price: 450 },
      { label: "रॉयल जंबो थाळी", price: 580 }
    ]
  },
  {
    id: "chicken-thali",
    name: "कोल्हापुरी चिकन थाळी",
    category: "thali",
    type: "nonveg",
    spice: "मध्यम",
    spiceLevel: 2,
    popular: true,
    chefSpecial: false,
    prepTime: "१८ मिनिटे",
    image: "images/chicken-thali.jpg",
    description: "चमचमीत कोल्हापुरी चिकन रस्सा, चिकन सुक्का, २ चपात्या किंवा भाकरी, जिरा राईस आणि सोलकढी.",
    keywords: "chicken thali चिकन थाळी",
    variants: [
      { label: "फुल थाळी", price: 340 },
      { label: "रॉयल जंबो थाळी", price: 440 }
    ]
  },
  {
    id: "veg-thali",
    name: "शाकाहारी मराठमोळी थाळी",
    category: "thali",
    type: "veg",
    spice: "सौम्य",
    spiceLevel: 1,
    popular: true,
    chefSpecial: true,
    prepTime: "१५ मिनिटे",
    image: "images/veg-thali.jpg",
    description: "वरण-भात, साजूक तूप, कटाची आमटी, भरली वांगी, बटाटा भाजी, २ भाकरी/चपाती, कोशिंबीर, पापड आणि केशर श्रीखंड.",
    keywords: "veg thali शाकाहारी थाळी श्रीखंड",
    variants: [
      { label: "स्पेशल थाळी", price: 260 },
      { label: "महाराजा थाळी", price: 330 }
    ]
  },
  {
    id: "kanda-bhaji",
    name: "कुरकुरीत कांदा भजी",
    category: "starters",
    type: "veg",
    spice: "मध्यम",
    spiceLevel: 2,
    popular: true,
    chefSpecial: false,
    prepTime: "१० मिनिटे",
    image: "images/kanda-bhaji.jpg",
    description: "गरमागरम खमंग कांदा भजी, तळलेली हिरवी मिरची आणि पुदिना-चिंच चटणीसोबत.",
    keywords: "kanda bhaji pakoda कांदा भजी",
    variants: [
      { label: "एक प्लेट", price: 90 }
    ]
  },
  {
    id: "vada-pav",
    name: "मराठा स्पेशल बटाटा वडा पाव",
    category: "starters",
    type: "veg",
    spice: "मध्यम",
    spiceLevel: 2,
    popular: false,
    chefSpecial: false,
    prepTime: "८ मिनिटे",
    image: "images/vada-pav.jpg",
    description: "गरम मऊ लादी पाव, खमंग बटाटा वडा, लसणाची सुकी लाल चटणी आणि हिरवी मिरची (२ नग).",
    keywords: "vada pav batata वडा पाव",
    variants: [
      { label: "२ नग प्लेट", price: 60 }
    ]
  },
  {
    id: "kothimbir-vadi",
    name: "खमंग कोथिंबीर वडी",
    category: "starters",
    type: "veg",
    spice: "सौम्य",
    spiceLevel: 1,
    popular: true,
    chefSpecial: true,
    prepTime: "१२ मिनिटे",
    image: "images/kothimbir-vadi.jpg",
    description: "तीळ व ओल्या खोबऱ्याची पेरणी करून कुरकुरीत तळलेली अस्सल मराठी कोथिंबीर वडी.",
    keywords: "kothimbir vadi कोथिंबीर वडी",
    variants: [
      { label: "एक प्लेट (६ नग)", price: 120 }
    ]
  },
  {
    id: "chicken-tandoori",
    name: "चिकन तंदुरी कबाब",
    category: "starters",
    type: "nonveg",
    spice: "मध्यम",
    spiceLevel: 2,
    popular: true,
    chefSpecial: false,
    prepTime: "२० मिनिटे",
    image: "images/chicken-tandoori.jpg",
    description: "कोळशाच्या निखाऱ्यावर भाजलेले मऊ व रसरशीत तंदुरी चिकन, कांदा व पुदिना चटणीसोबत.",
    keywords: "chicken tandoori kebab चिकन तंदुरी",
    variants: [
      { label: "हाफ (४ पीस)", price: 260 },
      { label: "फुल (८ पीस)", price: 480 }
    ]
  },
  {
    id: "kolhapuri-mutton",
    name: "कोल्हापुरी मटण तांबडा रस्सा",
    category: "nonveg",
    type: "nonveg",
    spice: "झणझणीत",
    spiceLevel: 3,
    popular: true,
    chefSpecial: true,
    prepTime: "२० मिनिटे",
    image: "images/kolhapuri-mutton.svg",
    description: "कोल्हापुरी कांदा-लसूण मसाल्यातील झणझणीत व तर्रीदार मटण रस्सा.",
    keywords: "kolhapuri mutton rassa मटण रस्सा तांबडा",
    variants: [
      { label: "हाफ हंडी", price: 280 },
      { label: "फुल हंडी", price: 510 }
    ]
  },
  {
    id: "chicken-sukka",
    name: "मालवणी चिकन सुक्का",
    category: "nonveg",
    type: "nonveg",
    spice: "झणझणीत",
    spiceLevel: 3,
    popular: false,
    chefSpecial: true,
    prepTime: "१८ मिनिटे",
    image: "images/chicken-sukka.svg",
    description: "भाजलेले खोबरे, कढीपत्ता आणि मालवणी मसाल्यात परतलेले चमचमीत चिकन सुक्का.",
    keywords: "chicken sukka malvani चिकन सुक्का",
    variants: [
      { label: "हाफ प्लेट", price: 230 },
      { label: "फुल प्लेट", price: 410 }
    ]
  },
  {
    id: "surmai-fry",
    name: "रवा कुरकुरीत सुरमई फ्राय",
    category: "nonveg",
    type: "nonveg",
    spice: "मध्यम",
    spiceLevel: 2,
    popular: true,
    chefSpecial: false,
    prepTime: "१५ मिनिटे",
    image: "images/surmai-fry.svg",
    description: "ताजी सुरमई कोकम व हळद-मसाल्यात मॅरिनेट करून रव्यात खरपूस तळलेली (२ मोठे तुकडे).",
    keywords: "surmai fish fry सुरमई मच्छी",
    variants: [
      { label: "स्टँडर्ड प्लेट (२ तुकडे)", price: 390 }
    ]
  },
  {
    id: "pithla-bhakri",
    name: "झणझणीत पिठलं भाकरी व ठेचा",
    category: "veg",
    type: "veg",
    spice: "झणझणीत",
    spiceLevel: 3,
    popular: true,
    chefSpecial: true,
    prepTime: "१५ मिनिटे",
    image: "images/pithla-bhakri.svg",
    description: "गावरान लसूण-फोडणीचे पिठलं, २ गरम ज्वारीच्या भाकरी, हिरव्या मिरचीचा खरडा ठेचा आणि कांदा.",
    keywords: "pithla bhakri thecha पिठलं भाकरी ठेचा",
    variants: [
      { label: "फुल प्लेट", price: 170 }
    ]
  },
  {
    id: "bharli-vangi",
    name: "गावरान भरली वांगी",
    category: "veg",
    type: "veg",
    spice: "मध्यम",
    spiceLevel: 2,
    popular: false,
    chefSpecial: false,
    prepTime: "१८ मिनिटे",
    image: "images/bharli-vangi.svg",
    description: "दाण्याचा कूट, तीळ, खोबरे आणि काळ्या मसाल्यात शिजवलेली रसरशीत भरली वांगी.",
    keywords: "bharli vangi भरली वांगी",
    variants: [
      { label: "एक बाऊल", price: 190 }
    ]
  },
  {
    id: "paneer-kolhapuri",
    name: "पनीर कोल्हापुरी मसाला",
    category: "veg",
    type: "veg",
    spice: "झणझणीत",
    spiceLevel: 3,
    popular: false,
    chefSpecial: false,
    prepTime: "१६ मिनिटे",
    image: "images/paneer-kolhapuri.svg",
    description: "मऊ ताजे पनीर व भाजलेल्या खड्या मसाल्यांची चमचमीत कोल्हापुरी ग्रेव्ही.",
    keywords: "paneer kolhapuri पनीर कोल्हापुरी",
    variants: [
      { label: "हाफ", price: 180 },
      { label: "फुल", price: 290 }
    ]
  },
  {
    id: "jowar-bhakri",
    name: "ज्वारीची गरमागरम भाकरी",
    category: "rice_bread",
    type: "veg",
    spice: "सौम्य",
    spiceLevel: 0,
    popular: true,
    chefSpecial: false,
    prepTime: "६ मिनिटे",
    image: "images/jowar-bhakri.svg",
    description: "चुलिवरची टम्म फुगलेली गरम ज्वारीची भाकरी, साजूक तूप किंवा लोण्यासोबत.",
    keywords: "jowar bhakri roti ज्वारी भाकरी",
    variants: [
      { label: "साधी भाकरी (१ नग)", price: 35 },
      { label: "तूप भाकरी (१ नग)", price: 45 }
    ]
  },
  {
    id: "masale-bhat",
    name: "लग्नाच्या पंगतीतील मसाले भात",
    category: "rice_bread",
    type: "veg",
    spice: "मध्यम",
    spiceLevel: 1,
    popular: true,
    chefSpecial: true,
    prepTime: "१५ मिनिटे",
    image: "images/masale-bhat.svg",
    description: "तोंडली, काजू, गोडा मसाला व ओल्या नारळाची सजावट असलेला सुगंधित मसाले भात व साजूक तूप.",
    keywords: "masale bhat rice मसाले भात",
    variants: [
      { label: "फुल प्लेट", price: 180 }
    ]
  },
  {
    id: "puran-poli",
    name: "साजूक तुपातील पुरणपोळी",
    category: "desserts",
    type: "veg",
    spice: "गोड",
    spiceLevel: 0,
    popular: true,
    chefSpecial: true,
    prepTime: "१२ मिनिटे",
    image: "images/puran-poli.svg",
    description: "वेलची-जायफळ सुवासिक पुरण भरलेली मऊसूत पोळी, शुद्ध गाईचे साजूक तूप आणि कटाची आमटी.",
    keywords: "puran poli sweet पुरणपोळी गोड",
    variants: [
      { label: "२ पोळ्या + आमटी", price: 150 }
    ]
  },
  {
    id: "solkadhi",
    name: "थंडगार कोकणी सोलकढी",
    category: "desserts",
    type: "veg",
    spice: "सौम्य",
    spiceLevel: 0,
    popular: true,
    chefSpecial: false,
    prepTime: "५ मिनिटे",
    image: "images/solkadhi.svg",
    description: "नारळाचे ताजे दूध, आमसूल (कोकम), लसूण आणि कोथिंबीर घालून तयार केलेली पाचक सोलकढी.",
    keywords: "solkadhi drink सोलकढी पेय",
    variants: [
      { label: "१ ग्लास", price: 70 },
      { label: "५०० मिली बॉटल", price: 160 }
    ]
  }
];
