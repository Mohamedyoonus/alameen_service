/** Raw sample customers. IDs and registration dates are assigned by the seeder. */
export interface CustomerSeed {
  name: string;
  mobile: string;
  email: string;
  address: string;
}

export const CUSTOMER_SEEDS: CustomerSeed[] = [
  { name: "Mohammed Arshad", mobile: "98470 21455", email: "arshad.m@gmail.com", address: "Flat 4B, Crescent Residency, Park Avenue" },
  { name: "Priya Nair", mobile: "99610 33872", email: "priya.nair@outlook.com", address: "12 Lakeview Gardens, Hill Road" },
  { name: "Abdul Rahman K", mobile: "97450 61290", email: "rahman.k@yahoo.com", address: "Building 7, Al Safa Street, Market Area" },
  { name: "Sneha Varghese", mobile: "94470 88213", email: "sneha.varghese@gmail.com", address: "House 21, Rose Villa Lane, Westside" },
  { name: "Imran Sheikh", mobile: "90370 44518", email: "imran.sheikh@gmail.com", address: "Office 305, Business Bay Tower, Central Road" },
  { name: "Fathima Zahra", mobile: "98950 17364", email: "fathima.zahra@gmail.com", address: "Villa 9, Green Meadows, Airport Road" },
  { name: "Rahul Menon", mobile: "81290 55640", email: "rahul.menon@techmail.com", address: "22 Palm Grove Apartments, Beach Road" },
  { name: "Ayesha Siddiqui", mobile: "99470 26831", email: "ayesha.s@gmail.com", address: "Flat 11C, Silver Oak Heights, North Street" },
  { name: "Thomas Mathew", mobile: "94460 70125", email: "thomas.mathew@gmail.com", address: "St. Mary's Lane, Church Road" },
  { name: "Nadeem Akhtar", mobile: "97440 39916", email: "nadeem.akhtar@hotmail.com", address: "Shop 3, City Mall Annex, Station Road" },
  { name: "Anjali Krishnan", mobile: "90480 81277", email: "anjali.k@gmail.com", address: "16 Temple View Road, East Fort" },
  { name: "Yusuf Ibrahim", mobile: "98460 52093", email: "yusuf.ibrahim@gmail.com", address: "Block C, Al Noor Complex, Harbour Road" },
  { name: "Deepa Raghavan", mobile: "99950 64410", email: "deepa.raghavan@gmail.com", address: "8 Sunrise Enclave, College Road" },
  { name: "Hassan Ali", mobile: "95440 17728", email: "hassan.ali@gmail.com", address: "Flat 2A, Pearl Residency, Canal Road" },
  { name: "Kevin D'Souza", mobile: "98860 40391", email: "kevin.dsouza@gmail.com", address: "33 Bayview Terrace, Marine Drive" },
  { name: "Safiya Basheer", mobile: "97470 93356", email: "safiya.basheer@gmail.com", address: "House 5, Jasmine Street, South Colony" },
  { name: "Arjun Pillai", mobile: "94950 28847", email: "arjun.pillai@gmail.com", address: "Unit 12, Infopark Residency, Tech Park Road" },
  { name: "Mariam Joseph", mobile: "90610 77412", email: "mariam.joseph@gmail.com", address: "27 Orchid Lane, Hilltop Gardens" },
  { name: "Bright Future Academy", mobile: "98475 66120", email: "admin@brightfutureacademy.edu", address: "Academy Campus, Education Street" },
  { name: "Zubair Hameed", mobile: "99460 31185", email: "", address: "Near Central Bus Stand, Main Bazaar" },
];
