"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Search, MapPin, Clock, Star, ChevronLeft, ChevronRight, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useDoctors, useSpecialties, localizedSpecialtyName, localizedDoctorSpecialty, type Doctor } from "@/lib/queries";
import { useLang } from "@/lib/lang-context";

const WILAYAS = [
  "Alger","Oran","Constantine","Annaba","Blida","Batna","Tlemcen","Sétif","Béjaïa","Biskra",
  "Mostaganem","Médéa","Tizi Ouzou","Jijel","Skikda","Souk Ahras","Guelma","El Tarf","Khenchela","Oum El Bouaghi",
  "Bordj Bou Arréridj","Bouira","Boumerdès","Mila","Aïn Defla","Tissemsilt","M'Sila","Mascara","Relizane","Saïda",
  "Sidi Bel Abbès","Chlef","Tiaret","Laghouat","Béchar","Naâma","Aïn Témouchent","Illizi","Tamanrasset","Ghardaïa",
  "Ouargla","El Bayadh","Djelfa","El Oued","Adrar","Tindouf","Tipaza","Khemis Miliana","Aïn M'lila","Djanet",
  "Ouled Djellal","Beni Abbès","In Salah","In Guezzam","Touggourt","El M'Ghair","El Meniaa",
];

const WILAYAS_AR = [
  "الجزائر","وهران","قسنطينة","عنابة","البليدة","باتنة","تلمسان","سطيف","بجاية","بسكرة",
  "مستغانم","المدية","تيزي وزو","جيجل","سكيكدة","سوق أهراس","قالمة","الطارف","خنشلة","أم البواقي",
  "برج بوعريريج","البويرة","بومرداس","ميلة","عين الدفلى","تيسمسيلت","المسيلة","معسكر","غليزان","سعيدة",
  "سيدي بلعباس","الشلف","تيارت","الأغواط","بشار","النعامة","عين تموشنت","إليزي","تمنراست","غرداية",
  "ورقلة","البيض","الجلفة","الوادي","أدرار","تندوف","تيبازة","خميس مليانة","عين مليلة","جانت",
  "أولاد جلال","بني عباس","عين صالح","عين قزام","تقرت","المغير","المنيعة",
];

const COMMUNES_BY_WILAYA: Record<string, string[]> = {
  "Alger": ["Alger Centre","Sidi M'Hamed","El Madania","Belouizdad","Bab El Oued","Bologhine","Casbah","Oued Koriche","Bir Mourad Raïs","El Biar","Bouzareah","Birkhadem","El Harrach","Baraki","Oued Smar","Bachdjerrah","Hussein Dey","Kouba","Dar El Beïda","Bab Ezzouar","Ben Aknoun","Dely Ibrahim","Hammamet","Rouiba","Réghaia","Aïn Benian","Staouéli","Zeralda","Mahelma","Rahmania","Souidania","Cheraga","Ouled Fayet","El Achour","Draria","Baba Hassen","Khraicia","Saoula"],
  "Oran": ["Oran","Bir El Djir","Es Sénia","Aïn Türck","Bousfer","El Ançor","Gdyel","Sidi Chami","Hassi Bounif","Hassi Ben Okba","El Karma","Bethioua","Aïn El Kerma","Mers El Kébir","Boutlelis","Tafraoui"],
  "Constantine": ["Constantine","Hamma Bouziane","Ibn Ziad","Zighoud Youcef","Aïn Smara","Didouche Mourad","El Khroub","Beni Hamidane","Messaoud Boudjriou"],
  "Annaba": ["Annaba","El Hadjar","Sidi Amar","Aïn Berda","Cheurfa","Berrahal","El Eulma","Chetaïbi"],
  "Blida": ["Blida","Chréa","Mouzaïa","Soumaa","Meftah","Boufarik","El Afroun","Beni Tamou","Bouinan","Oued El Alleug","Bougara","Chiffa","Hammam Melouane","Ben Khellil","Ouled Yaïch","Beni Mered","Larbaa"],
  "Batna": ["Batna","Ghassira","Maafa","Merouana","Seriana","Menaa","El Madher","Tazoult","Ngaous","Guigba","Inoughissen","Ouyoun El Assafir","Djerma","Bitam","Oued El Ma","Fesdis","El Hassi","Lazrou","Timgad","Boumagueur","Boulhilat","Ouled Aouf","Larbaa","Chemora","Rahbat","Tigherghar","El Djezar","Tkout","Ichemoul","Arris","Aïn Djasser","Ouled Sellem","Chetma","Aïn Touta","Bouzina","Zoui","Taxlent","Djezzar","Gosbat"],
  "Tlemcen": ["Tlemcen","Nedroma","Ghazaouet","Aïn Tallout","Remchi","El Fehoul","Sebdou","Bab El Assa","Dar Yaghmouracene","Fellaoucene","Azails","Terny Beni Hdiel","Bensekrane","Aïn Ghoraba","Chetouane","Mansourah","Béni Mester","Amieur","Aïn Fezza","Ouled Riyah","Bouhlou","Aïn Youcef","Aïn El Hout","Souahlia","Tienet","Sebra","Béni Boussaïd","Hammam Boughrara","Sidi Abdelli","Sénia","Maghnia","Hammam","Ghar Ouled Ammar","Sidi El Hocine","El Aricha","Djebala","Beni Khellad","Aïn Kebira","Aïn Sfiha","Ain Zerga","Sidi Medjahed","Bouihi","Oulad Mimoun"],
  "Sétif": ["Sétif","El Eulma","Aïn Oulmene","Bougaa","Aïn Arnat","Guenzet","Aïn Legraj","Serdj El Ghoul","Salah Bey","Ouled Sabor","Djemila","Aïn Abessa","Béni Mouhli","Guellal","Bir El Arch","Beïda Bordj","Bir Haddada","Hammam Guergour","Tachouda","Babor","Ras El Ma","El Ouricia","Aïn Roua","Boutaleb","Hammam Soukhna","Bousselam","Mezloug","Taya","Draa Kebila","Béni Ourtilane","Oued El Bared","Maouaklane","Tizi N'Bechar"],
  "Béjaïa": ["Béjaïa","Amizour","Feraoun","Taourirt Ighil","Chellata","Tamokra","Timezrit","Souk El Ténine","M'Cisna","Tinebdar","Kherrata","Draa El Gaïd","Beni Djennad","Aokas","Bejaia","Tizi-N'Berber","Ighil Ali","Amalou","Aghribs","Adekar","Akbou","Seddouk","Tazmalt","Aïn Legraj","Ouzellaguen","Bouhamza","Beni Maouche","Chemini","Souk Oufella","Tibane","Toudja","Darguina","Kendira","El-Kseur","Melbou"],
  "Biskra": ["Biskra","Tolga","Ouled Djellal","Sidi Khaled","Foughala","Chetma","El Ghrous","Lichana","Oumache","Branis","El Kantara","Zaatcha","M'Chouneche","Aïn Naga","Djemorah","El Hadjeb","Bordj Ben Azzouz","Sidi Okba","Ourlal","Lioua","Besbes"],
  "Mostaganem": ["Mostaganem","Mesra","Aïn Boudinar","Fornaka","Stidia","Mazagran","Khadra","Sour","Aïn Tadles","Sirat","Hadjadj","Achaacha","Aïn Sidi Cherif"],
  "Médéa": ["Médéa","Berrouaghia","Ksar El Boukhari","El Aissaouia","Chelalet El Adhaoura","Seghouane","El Omaria","Aïn Boucif","Ouled Antar","Sidi Zahar","Aïn El Monastir","Oued El Jemaâ","Si Mahdjoub"],
  "Tizi Ouzou": ["Tizi Ouzou","Draa Ben Khedda","Réfana","Tizi Gheniff","Boghni","Agouni Gueghrane","Maâtkas","Aïn El Hammam","Iferhounène","Ouadhias","Aïn Zaouïa","Mekla","Aïn El Hassania"],
  "Jijel": ["Jijel","El Milia","Taher","Chekfa","El Aouana","Texenna","Settara","El Ancer","Boudria Beni Yadjis","Kaous","Ghebala"],
  "Skikda": ["Skikda","Collo","Azzaba","Tamalous","El Harrouch","Aïn Kechra","Oum Toub","Beni Bechir","El Hadaïk","Salah Bouchaour"],
  "Souk Ahras": ["Souk Ahras","Sedrata","Hanancha","Mechroha","Ouled Moumen","Bir Bouhouche","Ouled Driss","Lahdada"],
  "Guelma": ["Guelma","Bouchegouf","Oued Zenati","Heliopolis","Hamma Bouziane","Hammam Debagh","Ain Ben Beida","Ain Sandel"],
  "El Tarf": ["El Tarf","La Calle","Ben Mehdi","Aïn Assel","Bouteldja","Dréan","El Kala","Lac des Oiseaux"],
  "Khenchela": ["Khenchela","Babar","Aïn Touila","Chechar","Tamza","El Mahmal","Ouled Rechache"],
  "Bordj Bou Arréridj": ["Bordj Bou Arréridj","Ras El Oued","El Hamadia","Aïn Taghrout","Mansoura","Bordj Zemmoura","Khelil","Teniet En-Nasr"],
  "Bouira": ["Bouira","El Asnam","Sour El Ghozlane","Bir Ghbalou","Haizer","Aïn Bessem","El Hachimia","Raouraoua","Chorfa","Kadiria","Zbarbar","Dirah","Aghbalou","Bechloul","Bordj Okhris","M'Chedallah","Aomar","Aït Laaziz","Lakhdaria","Djebahia","Ahl El Ksar"],
  "Boumerdès": ["Boumerdès","Boudouaou","Isser","Khemis El Khechna","Tidjelabine","Thenia","Ouled Moussa","Zemmouri","Si Mustapha","Dellys","Naciria","Ammal","Beni Amrane","Bordj Menaïel","Leghata","Boudouaou El Bahri","Corso"],
  "Mila": ["Mila","Ferdjioua","Chelghoum El Aïd","El Mechira","Grarem Gouga","Oued Seguen","Rouached","Telerghma","Oued Athmenia","Benyahia Abderrahmane"],
  "Aïn Defla": ["Aïn Defla","El Abadia","Aïn Lechiakh","Chorfa","Hassania","Rouina","Tachta Zougagha","El Attaf","Bordj Emir Abdelkader","Miliana","Djouab","Khemis Miliana","Hammam Righa","El Amra","Djendel","Boumedfaa","Tiberkanine","Oued Djemaa","Hoceinia","Tarik Ibn Ziad"],
  "Tissemsilt": ["Tissemsilt","Theniet El Had","Bordj Emir Abdelkader","Lazharia","Lardjem","Khemisti","Maânsebt","Sidi Slimane","Boucaïd"],
  "M'Sila": ["M'Sila","Aïn El Melh","Belaïba","Beni Ilmane","Berhoum","Boussaâda","Khoubana","Maadid","Magra","Sidi Aïssa","Sidi Ameur"],
  "Mascara": ["Mascara","Tighennif","Oued El Abtal","Ghriss","El Hachem","Khalouia","Aïn Feres","Zahana"],
  "Relizane": ["Relizane","Mazouna","Djidiouia","Oued Rhiou","Zemmoura","Aïn Tarik","Yellel","El Matmar"],
  "Saïda": ["Saïda","Aïn El Hadjar","El Hassasna","Ouled Khaled","Moulay Larbi","Sidi Ahmed","Sidi Boubekeur","Aïn Soltane"],
  "Sidi Bel Abbès": ["Sidi Bel Abbès","Tessala","Marhoum","Aïn El Berd","Telagh","Ben Badis","Merine","Sidi Brahim"],
  "Tiaret": ["Tiaret","Frenda","Ksar Chellala","Sougueur","Mechraa Safa","Aïn Dheb","Aïn Kermes","Oued Lilli","Hadjera Zerga"],
  "El Bayadh": ["El Bayadh","Brezina","Aïn Sefra","Naâma","Mecheria","Sfissifa","Tiout"],
  "Djelfa": ["Djelfa","Messaad","Hassi El Euch","Ain Maabed","Selmana","Had Sahary","El Idrissia","Birine","Charef","Brida"],
  "El Oued": ["El Oued","Guemar","Kouinine","Reguiba","Hamraia","Taghzout","Debila","Hassani Abdelkrim","Hassi Khalifa","Taleb Larbi","Still","Douar El Ma","Sidi Aoun","Trifaoui","Magrane","Bayadha","Nakhla","Robbah"],
  "Tindouf": ["Tindouf"],
  "Tipaza": ["Tipaza","Hadjout","Aïn Tagourait","Cherchell","Damous","Gouraya","Fouka","Bou Ismaïl","Khemisti","Aghbal","Ahmer El Aïn","Bou Haroun","El Nador","Koléa"],
  "Khemis Miliana": ["Khemis Miliana"],
  "Aïn M'lila": ["Aïn M'lila"],
  "Djanet": ["Djanet","Bordj El Houasse"],
  "Ouled Djellal": ["Ouled Djellal","Sidi Khaled","Ras El Miaad","Doucen"],
  "Beni Abbès": ["Beni Abbès","Igli","Béchar","Ksabi","Tamtert","Beni Ounif","Abadla","Mougheul","Lahmar","Timoudi","Taghit","El Ouata","Erg Ferradj","Béni Ikhlef"],
  "In Salah": ["In Salah","Foggaret Ezzaouia","In Ghar"],
  "In Guezzam": ["In Guezzam","Tin Zaouatine"],
  "Touggourt": ["Touggourt","Temacine","Megarine","Blidet Amor","El Hadjira","Tebesbest","Nezla","Zaouia El Abidia"],
  "El M'Ghair": ["El M'Ghair","Djamaa","Still","Taibet","Sidi Khelil","El Hadjira","Mih Ouansa"],
  "El Meniaa": ["El Meniaa","Hassi Gara"],
  "Adrar": ["Adrar","Aoulef","Timiaouine","Reggane","In Zghmir","Fenoughil","Zaouiet Kounta","Akabli","Tsabit","Tamest","Tamantit","Tit","Sali"],
  "Chlef": ["Chlef","Ténès","Beni Haoua","Sobha","Aïn Merane","Oued Goussine","Sidi Abderrahmane","Ouled Ben Abdelkader","Chettia","Sidi Akkacha","Ouled Fares","Zekri","Taougrite","El Karimia","Tadjena","Benikerif","El Marsa","Labiod Medjadja","El Main","Abou El Hassan","Boukadir","El Hadjadj","Herenfa","Oum Drou","Sendjas","Oued Sly","Bouzghaia"],
  "Laghouat": ["Laghouat","Ksar El Hirane","Benacer Benchohra","Sidi Makhlouf","Hassi Rmel","Aïn Mahdi","Tadjit","Hassi Delaa","El Assafia","Sebgag","Gueltat Sidi Saad","Aïn Sidi Ali","Brida","El Houaita","Sidi Bouzid","Oued Morra","Oued M'Zi","Aflou","El Haouareb","Tadjmout","El Ghicha"],
  "Oum El Bouaghi": ["Oum El Bouaghi","Aïn Beïda","Aïn M'lila","El Amiria","Souk Naamane","Ksar Sbahi","Zorg","Hanchir Toumghani","El Djazia","Aïn Babouche","Aïn Kercha","Fkirina","Ouled Zouai","Berriche","Bir Chouhada","Dhalaa","Sidi Ziane","Aïn El Bordj","Aïn Fakroun","El Fedjoudj Boughrara Saoudi"],
  "Naâma": ["Naâma","Mécheria","Aïn Sefra","Sfissifa","Moghrar","Kasdir","Tiout"],
  "Aïn Témouchent": ["Aïn Témouchent","Hammam Bouhadjar","Aïn El Arba","El Amria","Aïn Kihal","Beni Saf","Oulhaça El Gheraba","Sidi Safi","Ouled Boudjemaa","Terga","El Malah","Hassi El Ghella"],
  "Illizi": ["Illizi","Djanet","Debdeb","In Amenas"],
  "Tamanrasset": ["Tamanrasset","Abalessa","In Ghar","In Guezzam","Foggaret Ezzaouia","Tazrouk","Tin Zaouatine"],
  "Ghardaïa": ["Ghardaïa","Métlili","El Guerrara","Berriane","Dhayet Bend Dhahoua","Zelfana","El Atteuf","Bounoura","Aïn El Hadjel"],
  "Ouargla": ["Ouargla","Touggourt","Hassi Messaoud","Djamaa","N'Goussa","Témacine","Megarine","El Hedjira","El Alia","Rouissat","Ain Beida","Sidi Slimane"],
  "Béchar": ["Béchar","Beni Ounif","Abadla","Taghit","Igli","Erg Ferradj","El Ouata","Kerzaz","Béni Abbès","Lahmar","Timoudi","Ksabi","Beni Ikhlef","Tamtert","Mougheul"],
};

const COMMUNES_BY_WILAYA_AR: Record<string, string[]> = {
  "الجزائر": ["الجزائر الوسطى","سيدي امحمد","المدنية","بلوزداد","باب الوادي","بولوغين","القصبة","وادي قريش","بئر توتة","تسالة المرجة","الدويرة","ماهلما","رحمانية","سيدي موسى","الشراقة","أولاد فايت","الآخضرية","درارية","بابا حسن","الخرايسية","السحاولة","عين البنيان","بوزريعة","بئر خادم","الحراش","براقي","وادي السمار","بوروبة","حسين داي","القبة","باش جراح","دار البيضاء","باب الزوار","بن عكنون","دالي ابراهيم","البيار","الحميز","حيدرة","محمدية","برج الكيفان","المغارية","بئر مراد رايس","رويبة","المرسى","زرالدة","سطاوالي"],
  "وهران": ["وهران","بئر الجير","السانية","عين الترك","بطيوة","أرزيو","قديل","سيدي الشحمي","وادي تليلات","مسيرغين","عين الكرمة","بوفيح","العنصر","مرسى الكبير","بوتليليس","طفراوي"],
  "قسنطينة": ["قسنطينة","حامة بوزيان","ابن زياد","زيغود يوسف","عين سمارة","ديدوش مراد","الخروب","بني حميدان","مسعود بوجريو"],
  "عنابة": ["عنابة","الحجار","سيدي عمار","عين الباردة","شرفة","بررحال","العلمة","شيطابي"],
  "البليدة": ["البليدة","الشريعة","موزاية","الصومعة","مفتاح","بوفاريك","الأفروع","بني تامو","بوعينان","وادي العلايق","بوقرة","الشفة","حمام ملوان","بن خليل","اولاد يعيش","بني مراد","الأربعاء"],
  "باتنة": ["باتنة","غاسيرة","معافة","مروانة","سريانة","منعة","المدير","تازولت","نقاوس","قيقبة","إينوغيسن","عيون العصافير","جرمة","بيطام","وادي الماء","فسديس","الحاسي","لازرو","تيمقاد","بوماقر","بولحيلات","أولاد عوف","العربعاء","شمورة","رحبة","تيغرغار","الجزار","تكوت","أيشمول","أريس","عين جاسر","أولاد سلام","الشتمة","عين توتة","بوزينة","زوي","تاكسلنت","جزار","قصبات"],
  "تلمسان": ["تلمسان","ندرومة","غزاوات","عين تالوت","رمشي","الفحول","سبدو","باب الأسواق","دار يغمورسن","فلاوسن","عزايل","ترني بني هديل","بن سكران","عين الغرابة","شتوان","منصورة","بني مستار","عامور","عين فزة","أولاد رياح","بوحلو","عين يوسف","عين الحوت","سواحلية","تيانت","سبرة","بني بوسعيد","حمام بوغرارة","سيدي عبد اللي","سينية","مغنية","حمام","غار أولاد عمار","سيدي الحسين","العريشة","جبالة","بني خلاد","عين كبيرة","عين الصفراء","عين زرقة","سيدي مجاهد","بويهي","أولاد ميمون"],
  "سطيف": ["سطيف","العلمة","عين أولمان","بوقاعة","عين ارناة","قنزات","عين لقراج","سرج الغول","صالح باي","أولاد صابر","جميلة","عين عباسة","بني موحلي","ڤلال","بئر العرش","البيضاء برج","بئر حداد","حمام ڤرڤور","تاشودة","بابور","رأس الماء","العوريسية","عين الروعة","بوطالب","حمام السخنة","بوسلام","مزلوق","الطاية","درع القيلة","بني ورتيلان","وادي الباردة","مقرانة","تيزي نبشار"],
  "بجاية": ["بجاية","عميزور","فرعون","تاوريرت","أغيل","تاموكرة","تيمزريت","سوق التنين","مسيسنة","تينبدار","خراطة","دراع القيد","بني جناد","أوقاس","بجاية","تيزي نبربر","إغيل علي","أمالو","أغريب","أدكار","أقبو","سدوك","تازمالت","عين لقراج","أوزلاڤن","بوحمزة","بني موشة","شميني","سوق أوفلا","تيبان","توجة","درڤينة","كنديرة","القصر","مالبو"],
  "بسكرة": ["بسكرة","طولقة","أولاد جلال","سيدي خالد","فوغالة","الشتمة","الغروس","ليشانة","أوماش","براني","القنطرة","زعتشة","مشونش","عين ناقة","جمورة","الحاجب","برج بن عزوز","سيدي عقبة","أورلال","لوة","بسباس"],
  "مستغانم": ["مستغانم","مسرى","عين بودينار","فرناكة","ستيدية","مازغران","خضراء","سور","عين تادلس","سيرات","حجاج","عشعاشة","عين سيدي شريف"],
  "المدية": ["المدية","بررواغية","قصر البخاري","العيساوية","شلالة العذاورة","سڤونان","العمارية","عين بوسيف","أولاد عنتر","سيدي الزهار","عين المناصير","وادي الجمعة","سيدي محجوب"],
  "تيزي وزو": ["تيزي وزو","ذراع بن خدة","رفانة","تيزي ڤنيف","بوغني","أڤوني ڤڤران","معاتقة","عين الحمام","إيفرهونان","الوادياس","عين الزاوية","مقلع","عين الحسنية"],
  "جيجل": ["جيجل","الميلية","الطاهير","شقفة","الأوان","تكسنة","ستارة","الأنصار","بودرية بني يجيس","قاوس","ڤبالة"],
  "سكيكدة": ["سكيكدة","قالو","عزابة","تمالوس","الحروش","عين كشرة","وادي التومة","بني بشير","الهدائق","صالح بوشور"],
  "سوق أهراس": ["سوق أهراس","سدراتة","حنانشة","مشروحة","أولاد موهان","بئر بوهوش","أولاد إدريس","لحدادة"],
  "قالمة": ["قالمة","بوشقوف","وادي زناتي","هيليوبوليس","حامة بوزيان","حمام دبة","عين بن بيضاء","عين سندل"],
  "الطارف": ["الطارف","لاكال","بن مهيدي","عين عصل","بوطلجة","درعان","الكالة","بحيرة الطيور"],
  "خنشلة": ["خنشلة","بابار","عين توتة","شيشار","تامزة","المحمل","أولاد رشاش"],
  "أم البواقي": ["أم البواقي","عين البيضاء","عين مليلة","الأميرية","سوق نعمان","قصر الصبيحي","الزرق","هنشير تومغني","الجازية","عين بابوش","عين كرشة","فكرين","أولاد زواي","بريش","بئر شهداء","ظلعة","سيدي زيان","عين البرج","عين الفكرون","الفجوج بوغرارة سعودي"],
  "برج بوعريريج": ["برج بوعريريج","رأس الوادي","الحمادية","عين تقروت","المنصورة","برج زمورة","خليل","تنيات النصر"],
  "البويرة": ["البويرة","الأصنام","سور الغزلان","بئر غبالو","الحيزر","عين بسام","الحاشمية","روراوة","شرفة","القادرية","زبربر","ديرة","أغبالو","بشلول","برج أخريس","مشدالة","أعمر","آيت لعزيز","الأخضرية","جباحية","أهل القصر"],
  "بومرداس": ["بومرداس","بودواو","اسر","خميس الخشنة","تيجلابين","تنية","أولاد موسى","زموري","سيدي مصطفى","دلس","ناسرية","عمال","بني عمران","برج مناييل","لعقاطة","بودواو البحري","كورسو"],
  "ميلة": ["ميلة","فرجيوة","شلغوم العيد","المشيرة","ڤرارم ڤوڤا","وادي سقان","روشد","تلرمت","وادي العثمانية","بن يحيى عبدالرحمن"],
  "عين الدفلى": ["عين الدفلى","العبادية","عين لشياخ","شرفة","حسانية","رويغة","تشطا الزڤاڤة","العطاف","برج أمير عبد القادر","مليانة","جواب","خميس مليانة","حمام ريغة","العمرة","جندل","بومدفع","تيبركانين","وادي الجمعة","الحوسنية","طارق بن زياد"],
  "تيسمسيلت": ["تيسمسيلت","ثنية الحد","برج أمير عبد القادر","لزهارية","لردجم","خميستي","معنصبة","سيدي سليمان","بوكايد"],
  "المسيلة": ["المسيلة","عين الملح","بلايبة","بني يلمان","برهوم","بوسعادة","خبانة","المعاضيد","مقرة","سيدي عيسى","سيدي عامر"],
  "معسكر": ["معسكر","تيغنيف","وادي العبطل","ڤريس","الحاج علي","خالوية","عين فارس","زهانة"],
  "غليزان": ["غليزان","مازونة","جديوية","وادي رهيو","زمورة","عين طارق","يلل","المطمر"],
  "سعيدة": ["سعيدة","عين الحجر","الحسانة","أولاد خالد","مولاي لعربي","سيدي أحمد","سيدي بوبكر","عين سلطانة"],
  "سيدي بلعباس": ["سيدي بلعباس","تسالة","مرحوم","عين البرد","تلاغ","بن باديس","مرين","سيدي إبراهيم"],
  "الشلف": ["الشلف","تنس","بني هواء","الصبحة","عين مران","وادي قوسين","سيدي عبدالرحمن","أولاد بن عبدالقادر","شطية","سيدي عكاشة","أولاد فارس","الزكري","تاوقريت","القريمية","تاجنة","بنيكريف","المرسى","لبيض مجاجة","الماين","أبو الحسن","بوقادير","الحجاج","هرنفة","أم الدرو","سنجاس","وادي السلي","بوزغاية"],
  "تيارت": ["تيارت","فرندة","قصر الشلالة","سوقر","مشرع الصفا","عين ذهب","عين كرمس","وادي ليلي","الحجرة الزرقاء"],
  "الأغواط": ["الأغواط","قصر الحيران","بناصر بن شهرة","سيدي مخلوف","حاسي رمل","عين الماضي","تاجيت","حاسي الدلاعة","الأصفية","سبقاق","قلتة سيدي سعد","عين سيدي علي","بريدة","الحويطة","سيدي بوزيد","وادي مرة","وادي مزي","أفلو","الهوارب","تاجموت","الغيشة"],
  "بشار": ["بشار","بني ونيف","عبادلة","تاغيت","إيغلي","إرڤ فراج","الواتة","قرزاز","بني عباس","لحمر","تيمودي","قصابي","بني يخلف","تمترت","موغل"],
  "النعامة": ["النعامة","مشرية","عين الصفراء","صفيصفة","مغرار","قاصدير","تيوت"],
  "عين تموشنت": ["عين تموشنت","حمام بوحجر","عين العرب","العامرية","عين كيحل","بني صاف","أولحاظة الغرابة","سيدي سافي","أولاد بوجمعة","تيرقة","الملاح","حاسي الغلة"],
  "إليزي": ["إليزي","جانت","دبداب","عين أمناس"],
  "تمنراست": ["تمنراست","أبالسة","عين قزام","أين غار","فڤارات الزاوية","تازروك","تين زاواتين"],
  "غرداية": ["غرداية","متليلي","الڤرارة","بريان","ضاية بن ضحوة","زلفانة","العطف","بونورة","عين الحجل"],
  "ورقلة": ["ورقلة","تقرت","حاسي مسعود","جامعة","نڤوسة","تماسين","مقارين","الحجيرة","العالية","روويسات","عين البيضاء","سيدي سليمان"],
  "البيض": ["البيض","بريزينة","عين الصفراء","النعامة","مشرية","صفيصفة","تيوت"],
  "الجلفة": ["الجلفة","مسعد","حاسي العش","عين معبد","سلمانة","حد الصحاري","الإدريسية","بيرين","شارف","بريدة"],
  "الوادي": ["الوادي","ڤمار","قوينين","رڤيبة","حمراية","تاغزوت","ديبيلة","حساني عبد الكريم","حاسي خليفة","طالب العربي","ستيل","دوار الماء","سيدي عون","تريفاوي","مڤران","بياضة","نخلة","الرباح"],
  "تندوف": ["تندوف"],
  "تيبازة": ["تيبازة","الحجوط","عين تاقورايت","الشرشال","دموس","ڤوراية","فوكة","بواسماعيل","خميستي","أغبال","أحمر العين","بوهارون","النادور","القليعة"],
  "جانت": ["جانت","برج الحواس"],
  "أولاد جلال": ["أولاد جلال","سيدي خالد","رأس الميعاد","دوسن"],
  "بني عباس": ["بني عباس","إيغلي","بشار","قصابي","تمترت","بني ونيف","عبادلة","موغل","لحمر","تيمودي","تاغيت","الواتة","إرڤ فراج","بني يخلف"],
  "عين صالح": ["عين صالح","فڤارات الزاوية","عين قار"],
  "عين قزام": ["عين قزام","تين زاواتين"],
  "تقرت": ["تقرت","تماسين","المغيرين","بليدة عمر","الحجيرة","تبدبست","نزلة","الزاوية العابدية"],
  "المغير": ["المغير","جامعة","ستيل","الطيبات","سيدي خليل","الحجيرة","مخادمة"],
  "المنيعة": ["المنيعة","حاسي القارة"],
  "أدرار": ["أدرار","أولف","تيمياوين","رقان","عين زقمير","فنوغيل","زاوية كنتة","أقبلي","تسابيت","تامست","تامنطيت","تيط","سالي"],
};

function getCommunesByWilaya(lang: "en" | "fr" | "ar", wilaya: string): string[] {
  if (lang !== "ar") return COMMUNES_BY_WILAYA[wilaya] ?? [];
  const idx = WILAYAS.indexOf(wilaya);
  const arabicKey = idx >= 0 ? WILAYAS_AR[idx] : wilaya;
  return COMMUNES_BY_WILAYA_AR[arabicKey] ?? [];
}

function getWilayas(lang: "en" | "fr" | "ar") {
  return lang === "ar" ? WILAYAS_AR : WILAYAS;
}

function DoctorCard({ doctor, onClick }: { doctor: Doctor; onClick: () => void }) {
  const { t, lang } = useLang();
  const initial = doctor.name.charAt(0).toUpperCase();

  return (
    <div
      onClick={onClick}
      className="group bg-white rounded-2xl border border-gray-100 hover:border-teal-200 hover:shadow-lg transition-all cursor-pointer overflow-hidden"
    >
      <div className="flex items-center gap-4 p-4">
        {/* Avatar */}
        <div className="shrink-0">
          {doctor.avatarUrl ? (
            <img src={doctor.avatarUrl} alt={doctor.name} className="w-16 h-16 rounded-2xl object-cover" />
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-teal-500 to-navy-600 flex items-center justify-center text-white text-xl font-bold shadow-sm">
              {initial}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="font-semibold text-gray-900 group-hover:text-teal-600 transition-colors truncate">
                {doctor.name}
              </h3>
              <p className="text-sm font-medium text-teal-600 mt-0.5">{localizedDoctorSpecialty(doctor, lang)}</p>
              <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
                <MapPin className="w-3 h-3 shrink-0" />{doctor.city}
              </p>
            </div>
            <span className={`shrink-0 px-2.5 py-1 rounded-full text-xs font-semibold ${
              doctor.isDailyLimitReached
                ? "bg-red-50 text-red-600 border border-red-200"
                : doctor.isOpen
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : "bg-gray-50 text-gray-500 border border-gray-200"
            }`}>
              {doctor.isDailyLimitReached ? t("fullyBooked") : doctor.isOpen ? t("open") : t("closed")}
            </span>
          </div>

          {/* Stats row */}
          <div className="flex items-center gap-4 mt-3 pt-3 border-t border-gray-50 flex-wrap">
            <div className="flex items-center gap-1">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span className="text-sm font-semibold text-gray-800">{Number(doctor.rating).toFixed(1)}</span>
              <span className="text-xs text-gray-400">({doctor.reviewCount})</span>
            </div>
            {doctor.isOpen && doctor.estimatedWaitMinutes !== null && (
              <div className="flex items-center gap-1 text-xs text-gray-500">
                <Clock className="w-3 h-3 text-teal-400" />
                ~{doctor.estimatedWaitMinutes}min {t("minWait")}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DoctorsPage() {
  const router = useRouter();
  const navigate = router.push;
  const { t, lang } = useLang();
  const [search, setSearch] = useState("");
  const [specialty, setSpecialty] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("search")) setSearch(params.get("search")!);
    if (params.get("specialty")) setSpecialty(params.get("specialty")!);
  }, []);
  const [wilaya, setWilaya] = useState("");
  const [commune, setCommune] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [page, setPage] = useState(1);

  const { data: specialties } = useSpecialties();
  const communes = wilaya ? getCommunesByWilaya(lang, wilaya) : [];
  const queryParams: Record<string, string> = { page: String(page) };
  if (search) queryParams.search = search;
  if (specialty) queryParams.specialty = specialty;
  if (commune) queryParams.city = commune;
  else if (wilaya) queryParams.city = wilaya;
  if (isOpen) queryParams.isOpen = "true";

  const { data, isLoading } = useDoctors(queryParams);
  const hasFilters = search || specialty || wilaya || commune || isOpen;

  useEffect(() => { setPage(1); }, [search, specialty, wilaya, commune, isOpen]);

  function clearAll() {
    setSearch(""); setSpecialty(""); setWilaya(""); setCommune(""); setIsOpen(false);
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Page header */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-4 lg:px-6 py-6">
          <h1 className="text-xl font-bold text-gray-900 mb-4">{t("findDoctors")}</h1>

          {/* Search + Open Now */}
          <div className="flex gap-2 mb-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder={t("searchDoctorsPlaceholder")}
                className="pl-10 h-10 bg-gray-50 border-gray-200 focus-visible:ring-teal-400"
              />
            </div>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className={`flex items-center gap-1.5 px-4 h-10 rounded-lg text-sm font-medium border transition-all ${
                isOpen
                  ? "bg-teal-600 text-white border-teal-600 shadow-sm"
                  : "bg-white text-gray-600 border-gray-200 hover:border-teal-300 hover:text-teal-600"
              }`}
            >
              <Clock className="w-4 h-4" /> {t("openNow")}
            </button>
          </div>

          {/* Filters row */}
          <div className="flex gap-2 flex-wrap items-center">
            <SlidersHorizontal className="w-4 h-4 text-gray-400 shrink-0" />
            <Select value={specialty || "all"} onValueChange={v => setSpecialty(v === "all" ? "" : v)}>
              <SelectTrigger className="w-44 h-9 text-sm bg-white border-gray-200">
                <SelectValue placeholder={t("allSpecialties")} />
              </SelectTrigger>
              <SelectContent className="max-h-72 overflow-y-auto">
                <SelectItem value="all">{t("allSpecialties")}</SelectItem>
                {(specialties ?? []).map(s => <SelectItem key={s.id} value={s.name}>{localizedSpecialtyName(s, lang)}</SelectItem>)}
              </SelectContent>
            </Select>

            <Select value={wilaya || "all"} onValueChange={v => { const next = v === "all" ? "" : v; setWilaya(next); setCommune(""); }}>
              <SelectTrigger className="w-36 h-9 text-sm bg-white border-gray-200">
                <SelectValue placeholder={t("allWilayas")} />
              </SelectTrigger>
              <SelectContent className="max-h-72 overflow-y-auto">
                <SelectItem value="all">{t("allWilayas")}</SelectItem>
                {getWilayas(lang).map((w, i) => <SelectItem key={w} value={WILAYAS[i]}>{w}</SelectItem>)}
              </SelectContent>
            </Select>

            <Select value={commune || "all"} onValueChange={v => setCommune(v === "all" ? "" : v)} disabled={!wilaya}>
              <SelectTrigger className="w-44 h-9 text-sm bg-white border-gray-200 disabled:opacity-40">
                <SelectValue placeholder={t("allCommunes")} />
              </SelectTrigger>
              <SelectContent className="max-h-72 overflow-y-auto">
                <SelectItem value="all">{t("allCommunes")}</SelectItem>
                {Array.from(new Set(communes)).map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>

            {hasFilters && (
              <button
                onClick={clearAll}
                className="flex items-center gap-1 px-3 h-9 text-xs font-medium text-gray-500 hover:text-red-500 border border-dashed border-gray-200 hover:border-red-200 rounded-lg transition-all"
              >
                <X className="w-3.5 h-3.5" /> {t("clearFilters")}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="max-w-5xl mx-auto px-4 lg:px-6 py-6">
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm font-medium text-gray-500">
            {isLoading ? (
              <span className="inline-block w-24 h-4 bg-gray-200 animate-pulse rounded" />
            ) : (
              <>
                <span className="text-gray-900 font-semibold">{data?.total ?? 0}</span> {t("doctorsFound")}
              </>
            )}
          </p>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="bg-white rounded-2xl border border-gray-100 p-4 flex gap-4 animate-pulse">
                <div className="w-16 h-16 rounded-2xl bg-gray-100 shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-100 rounded w-1/3" />
                  <div className="h-3 bg-gray-100 rounded w-1/4" />
                  <div className="h-3 bg-gray-100 rounded w-1/5" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {(data?.doctors ?? []).flatMap((doc, i) => {
              const card = <DoctorCard key={doc.id} doctor={doc} onClick={() => navigate(`/doctors/${doc.id}`)} />;
              if (i === 2) {
                return [
                  card,
                  <div key="inline-ad" className="relative rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50 to-indigo-50 flex items-center gap-4 px-5 py-4 overflow-hidden">
                    <span className="absolute top-2 right-3 text-[10px] font-medium text-gray-300 uppercase tracking-wider">Sponsored</span>
                    <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center shrink-0">
                      <svg className="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-blue-600 uppercase tracking-wider">Clinique El Azhar · Alger</p>
                      <p className="text-gray-800 font-semibold text-sm mt-0.5">Bilan de santé complet — 3 500 DA</p>
                      <p className="text-gray-500 text-xs mt-0.5 truncate">Analyses, ECG, consultation générale inclus · Résultats en 24h</p>
                    </div>
                    <a href="#" className="shrink-0 text-sm font-semibold text-blue-600 bg-white border border-blue-200 px-4 py-2 rounded-lg hover:bg-blue-50 transition-colors whitespace-nowrap">
                      Réserver
                    </a>
                  </div>,
                ];
              }
              return [card];
            })}
            {data?.doctors.length === 0 && (
              <div className="bg-white rounded-2xl border border-gray-100 text-center py-20">
                <div className="w-14 h-14 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Search className="w-7 h-7 text-gray-300" />
                </div>
                <p className="font-semibold text-gray-700">No doctors found</p>
                <p className="text-sm text-gray-400 mt-1">Try adjusting your filters or search terms</p>
                {hasFilters && (
                  <button onClick={clearAll} className="mt-4 text-sm text-teal-600 hover:text-teal-700 font-medium">
                    Clear all filters
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* Pagination */}
        {data && data.totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 mt-8">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="h-9">
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <span className="text-sm text-gray-600 font-medium">
              {page} / {data.totalPages}
            </span>
            <Button variant="outline" size="sm" disabled={page >= data.totalPages} onClick={() => setPage(p => p + 1)} className="h-9">
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
