"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Eye,
  EyeOff,
  Stethoscope,
  User,
  ChevronLeft,
  HeartPulse,
  MapPin,
  ShieldCheck,
  CalendarCheck,
  Zap,
  ArrowRight,
} from "lucide-react";
import Logo from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/lib/auth-context";
import { useLang } from "@/lib/lang-context";
import { useSpecialties, localizedSpecialtyName } from "@/lib/queries";

const WILAYAS = [
  "Adrar",
  "Chlef",
  "Laghouat",
  "Oum El Bouaghi",
  "Batna",
  "Béjaïa",
  "Biskra",
  "Béchar",
  "Blida",
  "Bouira",
  "Tamanrasset",
  "Tébessa",
  "Tlemcen",
  "Tiaret",
  "Tizi Ouzou",
  "Alger",
  "Djelfa",
  "Jijel",
  "Sétif",
  "Saïda",
  "Skikda",
  "Sidi Bel Abbès",
  "Annaba",
  "Guelma",
  "Constantine",
  "Médéa",
  "Mostaganem",
  "M'Sila",
  "Mascara",
  "Ouargla",
  "Oran",
  "El Bayadh",
  "Illizi",
  "Bordj Bou Arréridj",
  "Boumerdès",
  "El Tarf",
  "Tindouf",
  "Tissemsilt",
  "El Oued",
  "Khenchela",
  "Souk Ahras",
  "Tipaza",
  "Mila",
  "Aïn Defla",
  "Naâma",
  "Aïn Témouchent",
  "Ghardaïa",
  "Relizane",
  "Timimoun",
  "Bordj Badji Mokhtar",
  "Ouled Djellal",
  "Béni Abbès",
  "In Salah",
  "In Guezzam",
  "Touggourt",
  "Djanet",
  "El M'Ghair",
  "El Meniaa",
];

const COMMUNES_BY_WILAYA: Record<string, string[]> = {
  Adrar: [
    "Adrar",
    "Tamest",
    "Charouine",
    "Reggane",
    "In Zghmir",
    "Tit",
    "Kali",
    "Aoulef",
    "Timokten",
    "Aougrout",
    "Talmine",
    "Tsabit",
    "Metarfa",
    "Ouled Ahmed Timmi",
    "Bouda",
    "Aïn Salah",
    "Aïn El Ibel",
    "Foggaret Ezzaouia",
    "Bordj Badji Mokhtar",
    "Timiaouine",
  ],
  Chlef: [
    "Chlef",
    "Ténès",
    "Benairia",
    "El Karimia",
    "Oued Fodda",
    "Ouled Fares",
    "Sidi Akkacha",
    "Boukadir",
    "Beni Haoua",
    "Sendjas",
    "Zeboudja",
    "Beni Rached",
    "Taougrite",
    "Moussadek",
    "El Hadjadj",
    "Aïn Merane",
    "Abou El Hassan",
    "Breira",
    "Herenfa",
    "Ouled Abbes",
    "Sidi Abderrahmane",
    "Chettia",
    "Sidi Lakhdar",
    "El Marsa",
    "Oum Drou",
    "Blad",
    "Rebaïa",
  ],
  Laghouat: [
    "Laghouat",
    "Ksar El Hirane",
    "Benacer Ben Chohra",
    "Sidi Makhlouf",
    "Hassi Delaa",
    "Hassi R'Mel",
    "Aïn Mahdi",
    "Tadjemout",
    "Kheneg",
    "Gueltat Sidi Saad",
    "Aïn Sidi Ali",
    "Beidha",
    "Brida",
    "El Ghicha",
    "Hadj Mechri",
    "Sebgag",
    "Taouila",
    "Oued Morra",
    "Oued M'Zi",
  ],
  "Oum El Bouaghi": [
    "Oum El Bouaghi",
    "Aïn Beïda",
    "Aïn M'lila",
    "El Amiria",
    "Souk Naamane",
    "Aïn Fakroun",
    "Rahia",
    "Fkirina",
    "El Belala",
    "Aïn Kercha",
    "Hanchir Toumghani",
    "Berriche",
    "Dhalaa",
    "El Fedjoudj",
    "Aïn Diss",
    "Fidh El Botma",
    "Zorg",
    "Meskiana",
    "Aïn Babouche",
    "Behir Chergui",
    "Ksar Sbahi",
    "Aïn Zitoun",
    "Aïn Abid",
    "Sigus",
    "Ouled Hamla",
    "Djazia",
  ],
  Batna: [
    "Batna",
    "Ghassira",
    "Maafa",
    "Merouana",
    "Seriana",
    "El Madher",
    "Tazoult",
    "N'Gaous",
    "Aïn Djasser",
    "Ouled Si Slimane",
    "Fesdis",
    "El Hassi",
    "Lazrou",
    "Bitam",
    "Bouhmama",
    "Menaa",
    "El Trèche",
    "Ichemoul",
    "Inoughissen",
    "Ouyoun El Assafir",
    "Djerma",
    "Lemsen",
    "Metkaouak",
    "Boumagueur",
    "Aïn Yagout",
    "Aïn Touta",
    "Tilatou",
    "Rahbat",
    "Tigharghar",
    "Hidoussa",
    "Belezma",
    "Kimmel",
    "Chetma",
    "Oued El Ma",
    "Boulhilat",
    "Djezzar",
    "Arris",
    "T'Kout",
    "Oued Chaaba",
    "Zanat El Beïda",
    "Zana El Beida",
  ],
  Béjaïa: [
    "Béjaïa",
    "Aïn Berda",
    "Aokas",
    "Beni Djellil",
    "Adekar",
    "Akbou",
    "Amalou",
    "Ighram",
    "Aghbalou",
    "Tazmalt",
    "Aïn Legdjem",
    "Chemini",
    "Souk Oufella",
    "Seddouk",
    "Tibane",
    "Taourirt Ighil",
    "Ait Rizine",
    "Chellata",
    "Maâtkas",
    "Sidi Aïch",
    "El Flaye",
    "Beni Maouche",
    "Timezrit",
    "Feraoun",
    "Tifra",
    "Ighil Ali",
    "Fenaïa Ilmaten",
    "Tizi N'Berber",
    "Boukhlifa",
    "Tichy",
    "Oued Ghir",
    "Beni Ksila",
    "Darguina",
    "Kherrata",
    "Tamokra",
    "Souk El Tenine",
    "El Hachimia",
    "Draâ El Gaïd",
    "Beni Melikeche",
    "Tamridjt",
    "Aïn Soltane",
    "Boumehni",
    "Ouzellaguen",
  ],
  Biskra: [
    "Biskra",
    "Branis",
    "El Kantara",
    "Sidi Okba",
    "El Feidh",
    "El Haouch",
    "Chetma",
    "Aïn Zaatout",
    "Lioua",
    "Tolga",
    "Bouchagroune",
    "Ourlal",
    "Mlili",
    "Lichana",
    "Foughala",
    "El Ghrous",
    "Aïn Naga",
    "El Outaya",
    "Doucen",
    "Ras El Miaad",
    "Sidi Khaled",
    "Chaiba",
    "Meziraa",
    "Ain El Beïda",
    "Besbes",
    "Bordj Ben Azzouz",
    "M'Chouneche",
    "Zeribet El Oued",
    "Ouled Djellal",
    "Ech Chaïba",
  ],
  Béchar: [
    "Béchar",
    "Erg Ferradj",
    "Timoudi",
    "Lahmar",
    "Beni Abbès",
    "Ouled Khoudir",
    "Meridja",
    "Igli",
    "Boukais",
    "Rechaïga",
    "Mogheul",
    "Taghit",
    "Kenadsa",
    "Beni Ounif",
    "Abadla",
    "Tamtert",
    "El Ouata",
    "Tabelbala",
  ],
  Blida: [
    "Blida",
    "Chréa",
    "Mouzaïa",
    "Soumaa",
    "Meftah",
    "Boufarik",
    "El Afroun",
    "Khemis Miliana",
    "Beni Tamou",
    "Bouinan",
    "Oued El Alleug",
    "Bougara",
    "Chiffa",
    "Hammam Melouane",
    "Ben Khellil",
    "Larbaa",
    "Ouled Yaïch",
    "Beni Mered",
  ],
  Bouira: [
    "Bouira",
    "El Asnam",
    "Sour El Ghozlane",
    "Bir Ghbalou",
    "Haïzer",
    "Aïn Bessem",
    "El Hachimia",
    "Raouraoua",
    "Chorfa",
    "Kadiria",
    "Zbarbar",
    "Dirah",
    "Aghbalou",
    "Aïn El Hadjar",
    "Bechloul",
    "Bordj Okhris",
    "M'Chedallah",
    "Aomar",
    "Ait Laaziz",
    "Lakhdaria",
    "Djebahia",
    "Ahl El Ksar",
    "Ridane",
    "Dechmia",
    "Taghzout",
    "Mezdour",
    "El Mokrani",
    "Bouderbala",
  ],
  Tamanrasset: [
    "Tamanrasset",
    "Abalessa",
    "In Ghar",
    "In Guezzam",
    "Foggaret Ezzaouia",
    "Tazrouk",
    "Ideles",
    "In Amguel",
  ],
  Tébessa: [
    "Tébessa",
    "El Kouif",
    "El Meridj",
    "Boulhaf Dyr",
    "Bekkaria",
    "Morsott",
    "El Ogla",
    "Thlidjene",
    "Aïn Zerga",
    "Ouenza",
    "El Aouinet",
    "Negrine",
    "Bir El Ater",
    "Guorriguer",
    "Safsaf El Ouesra",
    "Stah Guentis",
    "El Houidjbet",
    "Oum Ali",
    "Bir Mokadem",
    "Cheria",
  ],
  Tlemcen: [
    "Tlemcen",
    "Beni Mester",
    "Aïn Tallout",
    "Remchi",
    "El Fehoul",
    "Sebdou",
    "Beni Snous",
    "Bensekrane",
    "Ain Nehala",
    "Ghazaouet",
    "Souahlia",
    "Msirda Fouaga",
    "Aïn Fezza",
    "Ouled Riyah",
    "Boughirat",
    "Fellaoucene",
    "Aïn Ghoraba",
    "Chetouane",
    "Maghnia",
    "Hammam Boughrara",
    "Sidi Abdelli",
    "Azails",
    "Sidi Medjahed",
    "Bab El Assa",
    "El Gor",
    "Honaine",
    "Tianet",
    "Nedroma",
    "Zenata",
    "Béni Khellad",
    "Aïn Kebira",
    "Dar Yaghmoracen",
    "Bouhlou",
    "Béni Boussaid",
    "Marsa Ben M'Hidi",
    "Souk Tleta",
  ],
  Tiaret: [
    "Tiaret",
    "Mehdia",
    "Musero",
    "Aïn Bouchekif",
    "Sidi Bakhti",
    "Aïn Zarit",
    "Guertoufa",
    "Sidi Ali Mellal",
    "Rahouia",
    "Meghila",
    "Aïn Dheb",
    "Serghine",
    "El Houaita",
    "Djillali Ben Amar",
    "Aïn Kermes",
    "Ksar Chellala",
    "Maamoura",
    "Frenda",
    "Aïn El Hadid",
    "Sougueur",
    "Tagdempt",
    "Naïma",
    "Sidi Hosni",
    "Dahmouni",
    "Hamadia",
    "Takhemaret",
    "Zmalet El Emir Abdelkader",
    "Si Abdelghani",
    "Aïn El Hadjar",
  ],
  "Tizi Ouzou": [
    "Tizi Ouzou",
    "Aïn El Hammam",
    "Akerrou",
    "Ifigha",
    "Aït Aggouacha",
    "Ouacifs",
    "Illoula Oumalou",
    "Yatafen",
    "Beni Ziki",
    "Abi Youcef",
    "Aït Yahia",
    "Aït Yahia Moussa",
    "Iferhounen",
    "Tizi Rached",
    "Zekri",
    "Freha",
    "Souamaa",
    "Beni Aïssi",
    "Beni Zmenzer",
    "Irdjen",
    "Timizart",
    "Ouguenoun",
    "Makouda",
    "Dellys",
    "Azeffoun",
    "Tigzirt",
    "Imsouhal",
    "Draâ El Mizan",
    "Ait Boumahdi",
    "Iferhounène",
    "Aïn Zaouia",
    "Mechtras",
    "Aït Toudert",
    "Ouadhia",
    "Aghribs",
    "Iflissen",
    "Boudjima",
    "Bouzeguène",
    "Aït Chafaa",
    "Larbaâ Nath Irathen",
    "Tizi N'Tlata",
    "Aït Oumalou",
    "Illilten",
    "Tadmaït",
    "Aït Mahmoud",
    "Maâtkas",
    "Aït Bouaddou",
    "Iboudraren",
    "Aït Aïssa Mimoun",
    "Boghni",
    "Draâ Ben Khedda",
    "Azazga",
    "Aghbalou N'Kerdous",
    "Yakouren",
    "Aït Khellili",
  ],
  Alger: [
    "Alger-Centre",
    "Sidi M'Hamed",
    "El Madania",
    "Belouizdad",
    "Bab El Oued",
    "Bologhine",
    "Casbah",
    "Oued Koriche",
    "Birtouta",
    "Tessala El Merdja",
    "Douéra",
    "Mahelma",
    "Rahmania",
    "Souidania",
    "Chéraga",
    "Ouled Fayet",
    "El Achour",
    "Draria",
    "Baba Hassen",
    "Khraïcia",
    "Saoula",
    "Aïn Benian",
    "Bouzaréah",
    "Birkhadem",
    "El Harrach",
    "Baraki",
    "Oued Smar",
    "Bourouba",
    "Hussein Dey",
    "Kouba",
    "Bachdjerrah",
    "Dar El Beïda",
    "Bab Ezzouar",
    "Ben Aknoun",
    "Dély Ibrahim",
    "El Biar",
    "El Hammamet",
    "Hydra",
    "Mohammadia",
    "Bordj El Kiffan",
    "El Magharia",
    "Bir Mourad Raïs",
    "Sidi Moussa",
    "Reghaïa",
    "Aïn Taya",
    "Bordj El Bahri",
    "Birmandreis",
    "El Marsa",
    "Rouiba",
    "Heuraoua",
    "Khraissia",
    "Sidi Abdellah",
    "Staoueli",
    "Zeralda",
    "Attatba",
  ],
  Djelfa: [
    "Djelfa",
    "Moudjebar",
    "El Idrissia",
    "Birine",
    "Aïn Chouhada",
    "Zaccar",
    "El Khemis",
    "Sidi Baizid",
    "Messad",
    "Dar Chioukh",
    "Charef",
    "Selmana",
    "Aïn El Ibel",
    "El Guedid",
    "Had Sahary",
    "Guernini",
    "Sidi Ladjel",
    "Tadmit",
    "Aïn Maabed",
    "El Hassi",
    "Benhar",
    "Deldoul",
    "Sed Rahal",
    "Hassi El Euch",
    "Aïn Oussera",
    "Hassi Bahamou",
    "Douis",
  ],
  Jijel: [
    "Jijel",
    "El Aouana",
    "Ziama Mansouriah",
    "Taher",
    "Emir Abdelkader",
    "Chekfa",
    "El Ancer",
    "Sidi Maarouf",
    "Settara",
    "El Oulouj",
    "Kaous",
    "El Kennar Nouchfi",
    "Ouled Yahia Khedrouche",
    "Ghebala",
    "Bouraoui Belhadef",
    "Djemaa Beni Habibi",
    "Selma Ben Ziada",
    "Texenna",
    "Djimla",
    "Bordj T'har",
    "Boudriaa Ben Yadjis",
    "El Milia",
    "Sidi Abdelaziz",
  ],
  Sétif: [
    "Sétif",
    "Mezloug",
    "El Ouldja",
    "Boutaleb",
    "Tizi N'Bechar",
    "Guellal",
    "Oued El Barad",
    "Taya",
    "Bougaa",
    "Ras El Oued",
    "El Eulma",
    "El Belaa",
    "Zit El Bechar",
    "Guenzet",
    "Aïn Legraj",
    "Ouled Si Ahmed",
    "Arbaoun",
    "Beni Ourtilane",
    "Hammam Guergour",
    "El Hammam",
    "Salah Bey",
    "Ouled Addouane",
    "Khoubane",
    "Aïn Oulmène",
    "Maaouia",
    "Bir El Arch",
    "Bouandas",
    "Aïn Azzal",
    "Hamma",
    "El Ouricia",
    "Chouf Souf",
    "Guedjel",
    "Aïn Arnat",
    "Beni Aziz",
    "Ouled Tebben",
    "Aïn Azel",
    "Bir Haddada",
    "Serdj El Ghoul",
    "Beida Bordj",
    "Medjana",
    "Djemila",
    "Aïn Roua",
  ],
  Saïda: [
    "Saïda",
    "Rebahia",
    "Ouled Khaled",
    "Moulay Larbi",
    "Youb",
    "Aïn El Hadjar",
    "Doui Thabet",
    "El Hassasna",
    "Sidi Boubekeur",
    "El Breidj",
    "Maamoura",
    "Ouled Brahim",
    "Sidi Ahmed",
    "Aïn Soltane",
    "Tircine",
  ],
  Skikda: [
    "Skikda",
    "El Hadaïk",
    "Hamadi Krouma",
    "Azzaba",
    "Djendel Saadi Mohamed",
    "Collo",
    "Kerkera",
    "El Harrouch",
    "Zerdazas",
    "Oued Zhour",
    "Tamalous",
    "Sidi Mezghiche",
    "Ain Charchar",
    "Oum Toub",
    "El Marsa",
    "Beni Zid",
    "Kanoua",
    "Ouled Attia",
    "Bein El Ouiden",
    "Salah Bouchaour",
    "Emdjez Edchich",
    "Beni Bechir",
    "Fil Fila",
    "Beni Oulbane",
    "Ain Zouit",
    "Ouled Hababa",
    "Ramdane Djamel",
    "Bekkouche Lakhdar",
    "Bouchtata",
    "Oued El Berd",
  ],
  "Sidi Bel Abbès": [
    "Sidi Bel Abbès",
    "Tessala",
    "Mezaourou",
    "Bedrabine El Mokta",
    "Sidi Lahcene",
    "Aïn Thrid",
    "Aïn Kada",
    "Redjem Demouche",
    "Telagh",
    "Merine",
    "Aïn El Berd",
    "Sidi Khaled",
    "Tenira",
    "Hassi Dahou",
    "Aïn Adden",
    "Ras El Ma",
    "Mostefa Ben Brahim",
    "Marhoum",
    "Benachiba Chelia",
    "Sidi Ali Benyoub",
    "Boudjebha El Bordj",
    "Djemaâ Lesfar",
    "Ben Badis",
    "Ain Tindamine",
    "Sidi Chaïb",
    "Oued Sefioun",
    "Tabia",
    "Bir El Hammam",
    "Bel Assel",
    "Tilmouni",
  ],
  Annaba: [
    "Annaba",
    "El Bouni",
    "Aïn Berda",
    "Berrahal",
    "El Hadjar",
    "Chetaibi",
    "Seraïdi",
    "Cheurfa",
    "Tréat",
    "Sidi Amar",
  ],
  Guelma: [
    "Guelma",
    "Nechmaya",
    "Oued Zenati",
    "Tamlouka",
    "Bouchegouf",
    "Héliopolis",
    "Hammam Debagh",
    "Aïn Sandel",
    "Ras El Agba",
    "Aïn Ben Beida",
    "Guelaat Bou Sbaa",
    "Oued Fragha",
    "Belkheir",
    "Aïn Larbi",
    "Medjez Sfa",
    "El Fedjoudj",
    "Boumahra Ahmed",
    "Roknia",
    "Bouati Mahmoud",
    "Hammam N'Bail",
    "Dahouara",
    "Khoukhette",
    "Bendjerrah",
    "Djebala",
    "Khezara",
    "Beni Mezline",
    "Bouhachana",
    "Medjez Amar",
    "Sellaoua Announa",
    "El Fredj",
  ],
  Constantine: [
    "Constantine",
    "El Khroub",
    "Aïn Abid",
    "Ben Badis",
    "Mesaoud Boudjriou",
    "Aïn Smara",
    "Hamma Bouziane",
    "Zighoud Youcef",
    "Didouche Mourad",
    "Ibn Badis",
    "Beni Hamidane",
  ],
  Médéa: [
    "Médéa",
    "Ain Boucif",
    "El Omaria",
    "Oum El Djalil",
    "Hassaine",
    "Tablat",
    "Chelalet El Adhaoura",
    "Ouzera",
    "Ouled Maaref",
    "Ben Chicao",
    "Aïn El Anseur",
    "Sidi Zahar",
    "El Hamdania",
    "Sidi Naamane",
    "Boghari",
    "Bouchrahil",
    "Draa Essamar",
    "Ouled Brahim",
    "Tamzoughte",
    "Beni Slimane",
    "Aziz",
    "Moudjbar",
    "El Aissaouia",
    "Ouamri",
    "Si Mahmed",
    "Mezerana",
    "Ain El Bourdim",
    "Ouled Hellal",
    "Berrouaghia",
    "Chahbounia",
    "Bir Ben Laabed",
    "Rebaia",
    "Oued Harbil",
    "El Adjiba",
    "El Bakhti",
    "Derrag",
    "Ouled Antar",
    "Saneg",
    "Sedraia",
    "Ksar El Boukhari",
    "Souadjil",
    "Sidi Damed",
    "Tafraout",
    "Aïn Ouksir",
    "Maghraoua",
  ],
  Mostaganem: [
    "Mostaganem",
    "Aïn Nouissy",
    "Mazagran",
    "Safsaf",
    "Mesra",
    "Aïn Boudinar",
    "Fornaka",
    "Stidia",
    "Kheïr Eddine",
    "El Hassiane",
    "Achaacha",
    "Hadjadj",
    "Ain Tedles",
    "Oued El Krouf",
    "Aïn Sidi Cherif",
    "Sidi Belattar",
    "Ouled Maallah",
    "Krouf",
    "Mansourah",
    "Hassi Mameche",
    "Sidi Ali",
    "Bouguirat",
    "Sirat",
    "Sidi Lakhdar",
    "Souaflia",
    "Touahria",
    "Essafha",
  ],
  "M'Sila": [
    "M'Sila",
    "El Hamel",
    "Aïn El Melh",
    "Khoubane",
    "Ouanougha",
    "Magra",
    "Berhoum",
    "Medjedel",
    "Sidi Ameur",
    "Djebel Messaad",
    "Boussaâda",
    "Sidi M'Hamed",
    "Ouled Mansour",
    "Ben Zerguergoune",
    "Aïn El Rich",
    "Hammam Dalaa",
    "Belaïba",
    "Bou Saâda",
    "Sidi Aïssa",
    "Aïn El Hadjel",
    "Beni Ilmane",
    "Ain Fares",
    "Souamaâ",
    "El Houamed",
    "Chellal",
    "Dehamcha",
    "Maadid",
    "Dehahna",
    "Ben Daoud",
    "Ouled Addi Guebala",
    "Ouled Sidi Ibrahim",
  ],
  Mascara: [
    "Mascara",
    "Bou Hanifia",
    "El Ghomri",
    "Tizi",
    "Aïn Fares",
    "Khalouia",
    "Matemore",
    "Beniane",
    "El Bordj",
    "Froha",
    "Zahana",
    "Oued El Abtal",
    "Hachem",
    "El Gaada",
    "Mocta Douz",
    "Maoussa",
    "Ghomri",
    "Ferraguig",
    "El Keurt",
    "Sidi Abdelmoumen",
    "Tighennif",
    "Gharrous",
    "Ghriss",
    "El Menaouer",
    "Sidi Abdeldjebbar",
    "Mamounia",
    "Nesmoth",
    "Oggaz",
    "Aïn El Hadjar",
    "Hacine",
    "Sig",
    "Guerdjoum",
    "El Hachem",
    "Mohammadia",
    "Sidi Khaled",
  ],
  Ouargla: [
    "Ouargla",
    "N'Goussa",
    "Rouissat",
    "El Alia",
    "Hassi Messaoud",
    "Blidet Amor",
    "Sidi Khouiled",
    "Touggourt",
    "Temacine",
    "Megarine",
    "Beni Thour",
    "El Borma",
    "El Hadjira",
    "Taibet",
    "Tebesbest",
    "Nezla",
    "Zaouia El Abidia",
  ],
  Oran: [
    "Oran",
    "Sidi El Bachir",
    "Es Senia",
    "El Kerma",
    "Bir El Djir",
    "Hassi Bounif",
    "Aïn El Turk",
    "Mers El Kébir",
    "El Ançor",
    "Béthioua",
    "Marsat El Hadjadj",
    "Aïn El Kerma",
    "Gdyel",
    "Sidi Chahmi",
    "El Hassi",
    "Oued Tlelat",
    "Tafraoui",
    "Sidi Ben Yebka",
    "Boufatis",
    "Messerghin",
    "Ben Freha",
    "Arzew",
    "Hassi Ben Okba",
    "Sidi Lakhdar",
  ],
  "El Bayadh": [
    "El Bayadh",
    "Rogassa",
    "Sidi Slimane",
    "Boualem",
    "El Abiodh Sidi Cheikh",
    "Aïn El Orak",
    "Arbaouat",
    "Brezina",
    "Ghassoul",
    "Krakda",
    "El Mehara",
    "Chellala",
    "El Bnoud",
    "Bouktoub",
    "Aïn Tarik",
    "Stitten",
    "Sidi Ameur",
    "El Khiredj",
  ],
  Illizi: ["Illizi", "Djanet", "In Amenas", "Bordj Omar Driss"],
  "Bordj Bou Arréridj": [
    "Bordj Bou Arréridj",
    "Rabta",
    "Tixter",
    "Bordj Ghdir",
    "Bir Kasdali",
    "Medjana",
    "Aïn Tesra",
    "El Hamadia",
    "El Achir",
    "Colla",
    "Djaafra",
    "Bordj Zemoura",
    "El Anseur",
    "Ras El Oued",
    "Aïn Taghrout",
    "Tassameurt",
    "El Ach",
    "Haraza",
    "Mansoura",
    "Ouled Dahmane",
    "Tefreg",
    "Belimour",
    "Hasnaoua",
  ],
  Boumerdès: [
    "Boumerdès",
    "Boudouaou",
    "Isser",
    "Khemis El Khechna",
    "El Kharrouba",
    "Tidjelabine",
    "Chabet El Ameur",
    "Thenia",
    "Ouled Moussa",
    "Zemmouri",
    "Si Mustapha",
    "Dellys",
    "Afir",
    "Baghlia",
    "Souk El Had",
    "Naciria",
    "Djinet",
    "Ammal",
    "Beni Amrane",
    "Bordj Menaïel",
    "Aghbalou",
    "Ouled Hedadj",
    "Leghata",
  ],
  "El Tarf": [
    "El Tarf",
    "Ben Mhidi",
    "Lac des Oiseaux",
    "El Aioun",
    "Bouteldja",
    "Hammam Beni Salah",
    "Raml Souk",
    "Zerizer",
    "El Kala",
    "Aïn El Assel",
    "Chefia",
    "Echatt",
    "Souarekh",
    "Dréan",
    "Besbes",
    "Boutheldja",
  ],
  Tindouf: ["Tindouf", "Oum El Assel"],
  Tissemsilt: [
    "Tissemsilt",
    "Lardjem",
    "Theniet El Had",
    "Khemisti",
    "Aïn Bouchekif",
    "Sidi Slimane",
    "Sidi Lantri",
    "Bordj Bou Naâma",
    "Melaab",
    "Boucaid",
    "El Meslem",
    "Lazharia",
    "Ammari",
    "Sidi Boutouchent",
    "Béni Chaïb",
    "Ouled Bessem",
  ],
  "El Oued": [
    "El Oued",
    "Robbah",
    "Oued El Alenda",
    "Bayadha",
    "Nakhla",
    "Guemar",
    "Kouinine",
    "Reguiba",
    "Hamraia",
    "Taghzout",
    "Douar El Maamoura",
    "Still",
    "Taï Biche",
    "Ourmas",
    "Mih Ouansa",
    "El Ogla",
    "Sidi Aoun",
    "Trifaoui",
    "Magrane",
    "Hassani Abdelkrim",
    "Guemache",
    "El Hadjira",
    "Mekhadma",
    "Debila",
    "Sidi Khélil",
  ],
  Khenchela: [
    "Khenchela",
    "Baghaï",
    "El Hamma",
    "Kais",
    "Khirane",
    "Msara",
    "El Mahmal",
    "Tamza",
    "Ensigha",
    "Chechar",
    "Bouhmama",
    "Taouzient",
    "Remila",
    "Babar",
    "Aïn Touila",
    "Djellal",
    "El Oueldja",
    "Ouled Rechache",
  ],
  "Souk Ahras": [
    "Souk Ahras",
    "Sedrata",
    "Hanancha",
    "Mechroha",
    "Ouled Driss",
    "Tiffech",
    "Ragouba",
    "Bir Bouhouche",
    "Aïn Soltane",
    "Khedara",
    "Mdaourouche",
    "Aïn Zana",
    "Oued Keberit",
    "Aïn Zouit",
    "El Aouinet",
    "Taoura",
    "Ouled Moumen",
    "Zaarouria",
    "Terraguelt",
    "Tessala",
    "Sidi Fredj",
  ],
  Tipaza: [
    "Tipaza",
    "Menaceur",
    "Larhat",
    "Douaouda",
    "Bourkika",
    "Cherchell",
    "Hadjout",
    "Aïn Tagourait",
    "Nador",
    "Koléa",
    "Ahriche",
    "Messelmoune",
    "Bou Ismaïl",
    "Ahmar El Aïn",
    "Fouka",
    "Sidi Rached",
    "Gouraya",
    "Sidi Ghilès",
    "Aghbal",
    "Chaïba",
    "Damous",
    "Meurad",
  ],
  Mila: [
    "Mila",
    "Ferdjioua",
    "Chelghoum Laïd",
    "Grarem Gouga",
    "Tadjenanet",
    "El Ayadi",
    "Aïn Mellaha",
    "Benyahia Abderrahmane",
    "Hamala",
    "Oued Seguen",
    "El Mechira",
    "Aïn Benyahia",
    "Rouached",
    "Aïn Tine",
    "Oued Endja",
    "Yahia Beni Guecha",
    "Teleghma",
    "Tassoust",
    "Minar Zarza",
    "Sidi Khelifa",
    "Ahmed Rachedi",
    "El Fedjoudj",
    "Bouhatem",
    "Terrai Bainen",
    "El Ouldja",
  ],
  "Aïn Defla": [
    "Aïn Defla",
    "El Abadia",
    "Aïn Lechiekh",
    "Chorfa",
    "Hassania",
    "Rouina",
    "Tachta Zougagha",
    "Bathia",
    "El Attaf",
    "Bordj Emir Abdelkader",
    "Miliana",
    "Ain Lechiakh",
    "El Amra",
    "Djouab",
    "Khemis Miliana",
    "Hammam Righa",
    "El Hamdania",
    "Sidi Lakhdar",
    "Mekhatria",
    "Oued Djemaa",
    "Djendel",
    "Boumedfaa",
    "Bir Ould Khelifa",
    "Tiberkanine",
    "Hoceinia",
    "Tarik Ibn Ziad",
  ],
  Naâma: [
    "Naâma",
    "Mecheria",
    "Aïn Sefra",
    "Tiout",
    "Sfissifa",
    "Moghrar",
    "Assela",
    "Djeniene Bourezg",
    "El Biodh",
    "Ain Ben Khelil",
    "Kraakda",
    "Kasdir",
  ],
  "Aïn Témouchent": [
    "Aïn Témouchent",
    "El Malah",
    "Mesra",
    "El Emir Abdelkader",
    "Sidi Ben Adda",
    "Aïn Larbaa",
    "Chentouf",
    "Ouled Kihal",
    "Hammam Bouhadjar",
    "Sidi Safi",
    "Beni Saf",
    "Oulhaca El Gheraba",
    "El Amria",
    "Bouzedjar",
    "Hassasna",
    "Terga",
    "Ain El Arbaa",
    "Ain Kihal",
    "Ain Tolba",
  ],
  Ghardaïa: [
    "Ghardaïa",
    "Berriane",
    "Guerrara",
    "Bounoura",
    "El Atteuf",
    "Zelfana",
    "Metlili",
    "Dhaya",
    "El Meniaa",
    "Hassi Gara",
    "Hassi Fehal",
    "Sebseb",
    "Mansoura",
    "El Guerrara",
    "Aïn El Hadjadj",
  ],
  Relizane: [
    "Relizane",
    "Ramka",
    "Ain Tarek",
    "Yellel",
    "Sidi Saada",
    "Djidiouia",
    "Mendes",
    "Aïn El Djazaïr",
    "Ouled El Djouher",
    "Sidi Lazreg",
    "Ouerán",
    "Sidi M'Hamed Ben Aouda",
    "El Hamadna",
    "El Ouldja",
    "Ammi Moussa",
    "Beni Zentis",
    "Had Chkala",
    "El Matmar",
    "Lahlef",
    "Mediouna",
    "Ahmour",
    "Oued Essalem",
    "Zemmoura",
    "Mazouna",
    "Zemmora",
    "Oued Rhiou",
    "Sidi M'Hamed Ben Ali",
    "Bendaoud",
    "Kalaa",
  ],
  Timimoun: [
    "Timimoun",
    "Ouled Saïd",
    "Charouine",
    "Aougrout",
    "Talmine",
    "Deldoul",
    "Aïn Echehid",
    "Metarfa",
    "Ouled Aïssa",
    "Fenoughil",
  ],
  "Bordj Badji Mokhtar": ["Bordj Badji Mokhtar", "Timiaouine"],
  "Ouled Djellal": ["Ouled Djellal", "Sidi Khaled", "Ras El Miaad", "Doucen"],
  "Béni Abbès": [
    "Béni Abbès",
    "Kerzaz",
    "Béni Ikhlef",
    "Oulad Khodeïr",
    "Tabelbala",
    "El Ouata",
    "Tamtert",
  ],
  "In Salah": ["In Salah", "Foggaret Ezzaouia", "In Ghar"],
  "In Guezzam": ["In Guezzam", "Tin Zaouatine"],
  Touggourt: [
    "Touggourt",
    "Temacine",
    "Megarine",
    "Blidet Amor",
    "El Hadjira",
    "Tebesbest",
    "Nezla",
    "Zaouia El Abidia",
  ],
  Djanet: ["Djanet", "Bordj El Houasse"],
  "El M'Ghair": [
    "El M'Ghair",
    "Djamaa",
    "Sidi Khalled",
    "Still",
    "Taibet",
    "El Hadjira",
    "Mih Ouansa",
  ],
  "El Meniaa": ["El Meniaa", "Hassi Gara", "Hassi Fehal"],
};

const DEFAULT_COMMUNES = ["Centre-ville"];
const BLOOD_TYPES = ["A+", "A−", "B+", "B−", "O+", "O−", "AB+", "AB−"];

const SELECT_CLS =
  "mt-1 w-full h-10 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400 focus:border-transparent transition-colors";

function BrandPanel({ subtitle }: { subtitle: string }) {
  return (
    <div className="hidden lg:flex flex-col justify-between bg-navy-700 relative overflow-hidden p-10">
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 80%, #2B7FE8 0%, transparent 50%), radial-gradient(circle at 80% 20%, #1CC9A4 0%, transparent 45%)",
        }}
      />
      <div
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage: "radial-gradient(circle, #fff 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />
      <div className="relative">
        <Logo className="text-3xl mb-10" inverted />
        <h2 className="text-3xl font-bold text-white leading-snug mb-3">
          Algeria's Smart
          <br />
          Healthcare Platform
        </h2>
        <p className="text-white/60 text-sm leading-relaxed">{subtitle}</p>
      </div>
      <div className="relative space-y-4">
        {[
          {
            Icon: Zap,
            color: "text-amber-400",
            bg: "bg-amber-400/10",
            text: "Real-time queue tracking",
          },
          {
            Icon: ShieldCheck,
            color: "text-mint-400",
            bg: "bg-mint-400/10",
            text: "Verified doctors across 58 wilayas",
          },
          {
            Icon: CalendarCheck,
            color: "text-sky-400",
            bg: "bg-sky-400/10",
            text: "Instant appointment booking",
          },
        ].map(({ Icon, color, bg, text }) => (
          <div key={text} className="flex items-center gap-3">
            <div
              className={`w-9 h-9 rounded-xl ${bg} flex items-center justify-center shrink-0`}
            >
              <Icon className={`w-4 h-4 ${color}`} />
            </div>
            <span className="text-sm text-white/75">{text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function LoginPage() {
  const { login } = useAuth();
  const { t } = useLang();
  const router = useRouter();
  const navigate = router.push;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!email.trim()) {
      setError("Email is required");
      return;
    }
    if (!password) {
      setError("Password is required");
      return;
    }
    setLoading(true);
    try {
      const user = await login(email.trim(), password);
      if (user.role === "doctor") navigate("/dashboard/doctor");
      else if (user.role === "admin") navigate("/dashboard/admin");
      else navigate("/profile");
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Login failed. Please check your credentials.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid lg:grid-cols-2 overflow-hidden" style={{ height: "calc(100dvh - 4rem)" }}>
      <BrandPanel subtitle="Sign in to manage your appointments, track queue status, and connect with your doctor." />
      {/* Form panel */}
      <div className="flex flex-col items-center justify-center px-6 py-4 lg:py-12 bg-gray-50 overflow-y-auto">
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <div className="lg:hidden text-center mb-4">
            <Logo className="text-xl" />
          </div>

          <div className="mb-5 lg:mb-8">
            <h1 className="text-2xl font-bold text-gray-900 text-center">
              {t("welcomeBack")}
            </h1>
            <p className="text-gray-500 text-sm mt-1 text-center">{t("signInDesc")}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-xl border border-red-100 flex items-start gap-2">
                <span className="shrink-0 mt-0.5">⚠</span> {error}
              </div>
            )}

            <div>
              <Label
                htmlFor="email"
                className="text-sm font-medium text-gray-700"
              >
                {t("email")}
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                className="mt-1.5 h-11 bg-white border-gray-200 focus-visible:ring-teal-400"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <Label
                  htmlFor="password"
                  className="text-sm font-medium text-gray-700"
                >
                  {t("password")}
                </Label>
              </div>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  className="h-11 pr-11 bg-white border-gray-200 focus-visible:ring-teal-400"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full h-11 bg-teal-600 hover:bg-teal-700 font-semibold shadow-sm rounded-xl text-sm"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  Signing in…
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  {t("signIn")} <ArrowRight className="w-4 h-4" />
                </span>
              )}
            </Button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-4 lg:mt-6">
            {t("noAccount")}{" "}
            <button
              onClick={() => navigate("/register")}
              className="text-teal-600 font-semibold hover:text-teal-700 transition-colors"
            >
              {t("createOne")}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const { register: registerUser } = useAuth();
  const { t, lang } = useLang();
  const router = useRouter();
  const navigate = router.push;

  const [step, setStep] = useState<1 | 2>(1);
  const [role, setRole] = useState<"patient" | "doctor">("patient");
  const [firstName, setFirstName] = useState("");
  const [familyName, setFamilyName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [birthdate, setBirthdate] = useState("");
  const [sex, setSex] = useState<"male" | "female" | "">("");
  const [bloodType, setBloodType] = useState("");
  const [wilaya, setWilaya] = useState("");
  const [commune, setCommune] = useState("");
  const [allergies, setAllergies] = useState("");
  const [chronicConditions, setChronicConditions] = useState("");
  const [specialtyId, setSpecialtyId] = useState<number | "">("");
  const [doctorWilaya, setDoctorWilaya] = useState("");
  const [doctorCommune, setDoctorCommune] = useState("");
  const [clinicName, setClinicName] = useState("");
  const [clinicAddress, setClinicAddress] = useState("");
  const [clinicPhone, setClinicPhone] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { data: specialties } = useSpecialties();
  const patientCommunes = wilaya
    ? (COMMUNES_BY_WILAYA[wilaya] ?? DEFAULT_COMMUNES)
    : DEFAULT_COMMUNES;
  const doctorCommunes = doctorWilaya
    ? (COMMUNES_BY_WILAYA[doctorWilaya] ?? DEFAULT_COMMUNES)
    : DEFAULT_COMMUNES;

  function validateStep1(): string | null {
    if (!firstName.trim()) return "First name is required";
    if (!familyName.trim()) return "Family name is required";
    if (!email.trim()) return "Email is required";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      return "Please enter a valid email address";
    if (!phone.trim()) return "Phone number is required";
    if (!password) return "Password is required";
    if (password.length < 6) return "Password must be at least 6 characters";
    return null;
  }

  function handleStep1Continue(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const err = validateStep1();
    if (err) {
      setError(err);
      return;
    }
    setStep(2);
  }

  async function submitRegistration() {
    setLoading(true);
    try {
      const fullName = `${firstName.trim()} ${familyName.trim()}`;
      await registerUser({
        name: fullName,
        email: email.trim(),
        password,
        phone: phone.trim(),
        role,
        ...(role === "patient"
          ? {
              birthdate: birthdate || undefined,
              sex: (sex as "male" | "female") || undefined,
              bloodType: bloodType || undefined,
              wilaya: wilaya || undefined,
              commune: commune || undefined,
              allergies: allergies.trim() || undefined,
              chronicConditions: chronicConditions.trim() || undefined,
            }
          : {
              specialtyId: specialtyId !== "" ? Number(specialtyId) : undefined,
              wilaya: doctorWilaya || undefined,
              commune: doctorCommune || undefined,
              clinicName: clinicName.trim() || undefined,
              clinicAddress: clinicAddress.trim() || undefined,
              clinicPhone: clinicPhone.trim() || undefined,
            }),
      });
      navigate(role === "doctor" ? "/dashboard/doctor" : "/profile");
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Registration failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  function handleStep2Submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (role === "doctor") {
      if (!specialtyId) {
        setError("Please select your medical specialty");
        return;
      }
      if (!doctorWilaya) {
        setError("Please select your wilaya");
        return;
      }
      if (!doctorCommune) {
        setError("Please select your commune");
        return;
      }
    }
    submitRegistration();
  }

  return (
    <div className="grid lg:grid-cols-2 overflow-hidden" style={{ height: "calc(100dvh - 4rem)" }}>
      <BrandPanel subtitle="Join thousands of patients and doctors already using Reserva across Algeria." />
      {/* Form panel */}
      <div className="flex flex-col items-center justify-center px-6 py-3 lg:py-12 bg-gray-50 overflow-y-auto">
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <div className="lg:hidden text-center mb-3">
            <Logo className="text-xl" />
          </div>

          <div className="mb-3 lg:mb-6">
            <h1 className="text-2xl font-bold text-gray-900 text-center">
              {t("createAccount")}
            </h1>
            <p className="text-gray-500 text-sm mt-1 text-center">{t("joinToday")}</p>
          </div>

          {/* Step indicator */}
          <div className="flex items-center justify-center gap-2 mb-4 lg:mb-7">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all ${step >= 1 ? "bg-teal-600 border-teal-600 text-white" : "border-gray-200 text-gray-400"}`}>1</div>
            <div className={`w-10 h-0.5 rounded-full transition-colors ${step >= 2 ? "bg-teal-500" : "bg-gray-200"}`} />
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all ${step >= 2 ? "bg-teal-600 border-teal-600 text-white" : "border-gray-200 text-gray-400"}`}>2</div>
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-xl border border-red-100 mb-5 flex items-start gap-2">
              <span className="shrink-0 mt-0.5">⚠</span> {error}
            </div>
          )}

          {step === 1 && (
            <form onSubmit={handleStep1Continue} className="space-y-4">
              {/* Role selector */}
              <div className="grid grid-cols-2 gap-2">
                {(["patient", "doctor"] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRole(r)}
                    className={`flex items-center justify-center gap-2 py-3 rounded-xl border-2 font-medium text-sm transition-all ${
                      role === r
                        ? "border-teal-500 bg-teal-50 text-teal-700 shadow-sm"
                        : "border-gray-200 text-gray-500 bg-white hover:border-gray-300"
                    }`}
                  >
                    {r === "doctor" ? (
                      <Stethoscope className="w-4 h-4" />
                    ) : (
                      <User className="w-4 h-4" />
                    )}
                    {t(r)}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label
                    htmlFor="reg-first"
                    className="text-sm font-medium text-gray-700"
                  >
                    {t("firstName")}
                  </Label>
                  <Input
                    id="reg-first"
                    placeholder="Ahmed"
                    className="mt-1.5 bg-white border-gray-200 focus-visible:ring-teal-400"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    autoComplete="given-name"
                  />
                </div>
                <div>
                  <Label
                    htmlFor="reg-family"
                    className="text-sm font-medium text-gray-700"
                  >
                    {t("familyName")}
                  </Label>
                  <Input
                    id="reg-family"
                    placeholder="Benali"
                    className="mt-1.5 bg-white border-gray-200 focus-visible:ring-teal-400"
                    value={familyName}
                    onChange={(e) => setFamilyName(e.target.value)}
                    autoComplete="family-name"
                  />
                </div>
              </div>

              <div>
                <Label
                  htmlFor="reg-email"
                  className="text-sm font-medium text-gray-700"
                >
                  {t("email")}
                </Label>
                <Input
                  id="reg-email"
                  type="email"
                  placeholder="you@example.com"
                  className="mt-1.5 bg-white border-gray-200 focus-visible:ring-teal-400"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                />
              </div>

              <div>
                <Label
                  htmlFor="reg-phone"
                  className="text-sm font-medium text-gray-700"
                >
                  {t("phone")}
                </Label>
                <Input
                  id="reg-phone"
                  type="tel"
                  placeholder="+213 5XX XXX XXX"
                  className="mt-1.5 bg-white border-gray-200 focus-visible:ring-teal-400"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  autoComplete="tel"
                />
              </div>

              <div>
                <Label
                  htmlFor="reg-password"
                  className="text-sm font-medium text-gray-700"
                >
                  {t("password")}
                </Label>
                <div className="relative mt-1.5">
                  <Input
                    id="reg-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Min. 6 characters"
                    className="pr-11 bg-white border-gray-200 focus-visible:ring-teal-400"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full h-11 bg-teal-600 hover:bg-teal-700 font-semibold shadow-sm rounded-xl mt-2"
              >
                {t("continueBtn")} <ArrowRight className="w-4 h-4 ml-1.5" />
              </Button>
            </form>
          )}

          {step === 2 && role === "doctor" && (
            <form onSubmit={handleStep2Submit} className="space-y-4">
              <div className="flex items-center gap-2 py-3 px-4 bg-teal-50 border border-teal-100 rounded-xl mb-1">
                <Stethoscope className="w-4 h-4 text-teal-600 shrink-0" />
                <span className="text-sm font-semibold text-teal-800">
                  Professional Information
                </span>
              </div>

              <div>
                <Label htmlFor="reg-clinic-name" className="text-sm font-medium text-gray-700">
                  Nom du cabinet
                </Label>
                <Input
                  id="reg-clinic-name"
                  placeholder="Clinique El Yosr"
                  className="mt-1.5 bg-white border-gray-200 focus-visible:ring-teal-400"
                  value={clinicName}
                  onChange={(e) => setClinicName(e.target.value)}
                />
              </div>

              <div>
                <Label htmlFor="reg-clinic-phone" className="text-sm font-medium text-gray-700">
                  Téléphone du cabinet
                </Label>
                <Input
                  id="reg-clinic-phone"
                  type="tel"
                  placeholder="023 XX XX XX"
                  className="mt-1.5 bg-white border-gray-200 focus-visible:ring-teal-400"
                  value={clinicPhone}
                  onChange={(e) => setClinicPhone(e.target.value)}
                />
              </div>

              <div>
                <Label htmlFor="reg-clinic-address" className="text-sm font-medium text-gray-700">
                  Adresse exacte du cabinet
                </Label>
                <Input
                  id="reg-clinic-address"
                  placeholder="Hai Ennasr, Rue des Frères Bouadou, Blida 09000"
                  className="mt-1.5 bg-white border-gray-200 focus-visible:ring-teal-400"
                  value={clinicAddress}
                  onChange={(e) => setClinicAddress(e.target.value)}
                />
              </div>

              <div>
                <Label
                  htmlFor="reg-specialty"
                  className="text-sm font-medium text-gray-700"
                >
                  Medical Specialty
                </Label>
                <select
                  id="reg-specialty"
                  value={specialtyId}
                  onChange={(e) =>
                    setSpecialtyId(e.target.value ? Number(e.target.value) : "")
                  }
                  className={SELECT_CLS}
                >
                  <option value="">Select your specialty</option>
                  {(specialties ?? []).map((s) => (
                    <option key={s.id} value={s.id}>
                      {localizedSpecialtyName(s, lang)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <Label
                  htmlFor="reg-doctor-wilaya"
                  className="text-sm font-medium text-gray-700 flex items-center gap-1"
                >
                  <MapPin className="w-3 h-3" /> {t("wilaya")}
                </Label>
                <select
                  id="reg-doctor-wilaya"
                  value={doctorWilaya}
                  onChange={(e) => {
                    setDoctorWilaya(e.target.value);
                    setDoctorCommune("");
                  }}
                  className={SELECT_CLS}
                >
                  <option value="">{t("selectWilaya")}</option>
                  {WILAYAS.map((w, i) => (
                    <option key={w} value={w}>
                      {String(i + 1).padStart(2, "0")} — {w}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <Label
                  htmlFor="reg-doctor-commune"
                  className="text-sm font-medium text-gray-700"
                >
                  {t("commune")}
                </Label>
                <select
                  id="reg-doctor-commune"
                  value={doctorCommune}
                  onChange={(e) => setDoctorCommune(e.target.value)}
                  className={SELECT_CLS}
                  disabled={!doctorWilaya}
                >
                  <option value="">{t("selectCommune")}</option>
                  {doctorCommunes.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-3 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setStep(1);
                    setError("");
                  }}
                  className="flex items-center gap-1 h-11"
                >
                  <ChevronLeft className="w-4 h-4" /> {t("back")}
                </Button>
                <Button
                  type="submit"
                  disabled={loading}
                  className="flex-1 h-11 bg-teal-600 hover:bg-teal-700 font-semibold shadow-sm rounded-xl"
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                      Creating…
                    </span>
                  ) : (
                    t("createAccount")
                  )}
                </Button>
              </div>
            </form>
          )}

          {step === 2 && role === "patient" && (
            <form onSubmit={handleStep2Submit} className="space-y-4">
              <div className="flex items-center gap-2 py-3 px-4 bg-teal-50 border border-teal-100 rounded-xl mb-1">
                <HeartPulse className="w-4 h-4 text-teal-600 shrink-0" />
                <span className="text-sm font-semibold text-teal-800">
                  {t("medicalInfo")}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label
                    htmlFor="reg-birthdate"
                    className="text-sm font-medium text-gray-700"
                  >
                    {t("birthdate")}
                  </Label>
                  <Input
                    id="reg-birthdate"
                    type="date"
                    className="mt-1.5 bg-white border-gray-200 focus-visible:ring-teal-400"
                    value={birthdate}
                    onChange={(e) => setBirthdate(e.target.value)}
                    max={new Date().toISOString().split("T")[0]}
                  />
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-700">
                    {t("sex")}
                  </Label>
                  <div className="flex gap-2 mt-1.5">
                    {(["male", "female"] as const).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setSex(s)}
                        className={`flex-1 py-2 rounded-lg border-2 text-sm font-medium transition-all ${sex === s ? "border-teal-500 bg-teal-50 text-teal-700" : "border-gray-200 bg-white text-gray-500 hover:border-gray-300"}`}
                      >
                        {t(s)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label
                    htmlFor="reg-blood"
                    className="text-sm font-medium text-gray-700"
                  >
                    {t("bloodType")}
                  </Label>
                  <select
                    id="reg-blood"
                    value={bloodType}
                    onChange={(e) => setBloodType(e.target.value)}
                    className={SELECT_CLS}
                  >
                    <option value="">{t("selectBloodType")}</option>
                    {BLOOD_TYPES.map((bt) => (
                      <option key={bt} value={bt}>
                        {bt}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label
                    htmlFor="reg-wilaya"
                    className="text-sm font-medium text-gray-700"
                  >
                    {t("wilaya")}
                  </Label>
                  <select
                    id="reg-wilaya"
                    value={wilaya}
                    onChange={(e) => {
                      setWilaya(e.target.value);
                      setCommune("");
                    }}
                    className={SELECT_CLS}
                  >
                    <option value="">{t("selectWilaya")}</option>
                    {WILAYAS.map((w, i) => (
                      <option key={w} value={w}>
                        {String(i + 1).padStart(2, "0")} — {w}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <Label
                  htmlFor="reg-commune"
                  className="text-sm font-medium text-gray-700"
                >
                  {t("commune")}
                </Label>
                <select
                  id="reg-commune"
                  value={commune}
                  onChange={(e) => setCommune(e.target.value)}
                  className={SELECT_CLS}
                  disabled={!wilaya}
                >
                  <option value="">{t("selectCommune")}</option>
                  {patientCommunes.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <Label
                  htmlFor="reg-allergies"
                  className="text-sm font-medium text-gray-700"
                >
                  {t("allergies")}{" "}
                  <span className="text-gray-400 font-normal text-xs">
                    ({t("optional")})
                  </span>
                </Label>
                <Textarea
                  id="reg-allergies"
                  placeholder={t("allergiesPlaceholder")}
                  className="mt-1.5 resize-none bg-white border-gray-200 focus-visible:ring-teal-400"
                  rows={2}
                  value={allergies}
                  onChange={(e) => setAllergies(e.target.value)}
                />
              </div>

              <div>
                <Label
                  htmlFor="reg-chronic"
                  className="text-sm font-medium text-gray-700"
                >
                  {t("chronicConditions")}{" "}
                  <span className="text-gray-400 font-normal text-xs">
                    ({t("optional")})
                  </span>
                </Label>
                <Textarea
                  id="reg-chronic"
                  placeholder={t("chronicConditionsPlaceholder")}
                  className="mt-1.5 resize-none bg-white border-gray-200 focus-visible:ring-teal-400"
                  rows={2}
                  value={chronicConditions}
                  onChange={(e) => setChronicConditions(e.target.value)}
                />
              </div>

              <div className="flex gap-3 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setStep(1);
                    setError("");
                  }}
                  className="flex items-center gap-1 h-11"
                >
                  <ChevronLeft className="w-4 h-4" /> {t("back")}
                </Button>
                <Button
                  type="submit"
                  disabled={loading}
                  className="flex-1 h-11 bg-teal-600 hover:bg-teal-700 font-semibold shadow-sm rounded-xl"
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                      Creating…
                    </span>
                  ) : (
                    t("createAccount")
                  )}
                </Button>
              </div>
            </form>
          )}

          <p className="text-center text-sm text-gray-500 mt-6">
            {t("alreadyHaveAccount")}{" "}
            <button
              onClick={() => navigate("/login")}
              className="text-teal-600 font-semibold hover:text-teal-700 transition-colors"
            >
              {t("signIn")}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
