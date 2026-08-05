// Structured list of universities in Ghana

export interface University {
  name: string;
  shortName: string;
  type: 'technical' | 'public' | 'private';
  location: string;
}

export const GHANA_UNIVERSITIES: University[] = [
  // Technical Universities (all are public)
  { name: "Accra Technical University", shortName: "ATU", type: "technical", location: "Accra" },
  { name: "Kumasi Technical University", shortName: "KsTU", type: "technical", location: "Kumasi" },
  { name: "Koforidua Technical University", shortName: "KTU", type: "technical", location: "Koforidua" },
  { name: "Cape Coast Technical University", shortName: "CCTU", type: "technical", location: "Cape Coast" },
  { name: "Takoradi Technical University", shortName: "TTU", type: "technical", location: "Takoradi" },
  { name: "Ho Technical University", shortName: "HTU", type: "technical", location: "Ho" },
  { name: "Sunyani Technical University", shortName: "STU", type: "technical", location: "Sunyani" },
  { name: "Tamale Technical University", shortName: "TaTU", type: "technical", location: "Tamale" },
  { name: "Bolgatanga Technical University", shortName: "BTU", type: "technical", location: "Bolgatanga" },
  { name: "Dr. Hilla Limann Technical University", shortName: "DbTU", type: "technical", location: "Wa" },

  // Public Universities (General/Traditional)
  { name: "University of Ghana", shortName: "UG", type: "public", location: "Legon, Accra" },
  { name: "Kwame Nkrumah University of Science and Technology", shortName: "KNUST", type: "public", location: "Kumasi" },
  { name: "University of Cape Coast", shortName: "UCC", type: "public", location: "Cape Coast" },
  { name: "University of Professional Studies, Accra", shortName: "UPSA", type: "public", location: "Accra" },
  { name: "University of Education, Winneba", shortName: "UEW", type: "public", location: "Winneba" },
  { name: "University for Development Studies", shortName: "UDS", type: "public", location: "Tamale" },
  { name: "University of Mines and Technology", shortName: "UMaT", type: "public", location: "Tarkwa" },
  { name: "University of Energy and Natural Resources", shortName: "UENR", type: "public", location: "Sunyani" },
  { name: "University of Health and Allied Sciences", shortName: "UHAS", type: "public", location: "Ho" },
  { name: "University of Environment and Sustainable Development", shortName: "UESD", type: "public", location: "Somanya" },
  { name: "Akenten Appiah-Menka University of Skills Training and Entrepreneurial Development", shortName: "AAMUSTED", type: "public", location: "Kumasi/Mampong" },
  { name: "Simon Diedong Dombo University of Business and Integrated Development Studies", shortName: "SDD-UBIDS", type: "public", location: "Wa" },
  { name: "C. K. Tedam University of Technology and Applied Sciences", shortName: "CKT-UTAS", type: "public", location: "Navrongo" },
  { name: "Ghana Institute of Management and Public Administration", shortName: "GIMPA", type: "public", location: "Accra" },
  { name: "University of Media, Arts and Communication", shortName: "UniMAC", type: "public", location: "Accra" },

  // Private Universities
  { name: "Ashesi University", shortName: "Ashesi", type: "private", location: "Berekuso" },
  { name: "Central University", shortName: "Central", type: "private", location: "Miotso" },
  { name: "Valley View University", shortName: "Valley View", type: "private", location: "Oyibi" },
  { name: "Pentecost University", shortName: "Pentecost", type: "private", location: "Accra" },
  { name: "Methodist University Ghana", shortName: "Methodist", type: "private", location: "Accra" },
  { name: "Catholic University of Ghana", shortName: "Catholic", type: "private", location: "Fiapre" },
  { name: "Presbyterian University, Ghana", shortName: "Presbyterian", type: "private", location: "Abetifi" },
  { name: "Wisconsin International University College", shortName: "Wisconsin", type: "private", location: "Accra" },
  { name: "Regent University College of Science and Technology", shortName: "Regent", type: "private", location: "Accra" },
  { name: "Academic City University College", shortName: "Academic City", type: "private", location: "Accra" },
  { name: "Lancaster University Ghana", shortName: "Lancaster", type: "private", location: "East Legon" },
  { name: "Webster University Ghana", shortName: "Webster", type: "private", location: "East Legon" },
  { name: "Radford University College", shortName: "Radford", type: "private", location: "Accra" },
  { name: "All Nations University", shortName: "All Nations", type: "private", location: "Koforidua" },
  { name: "Knutsford University College", shortName: "Knutsford", type: "private", location: "Accra" },
  { name: "Islamic University College, Ghana", shortName: "Islamic", type: "private", location: "East Legon" },
  { name: "BlueCrest College", shortName: "BlueCrest", type: "private", location: "Accra" },
  { name: "Mountcrest University College", shortName: "Mountcrest", type: "private", location: "Accra" },
  { name: "Zenith University College", shortName: "Zenith", type: "private", location: "Accra" }
];
