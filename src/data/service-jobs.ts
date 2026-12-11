import type { DeviceType, ServiceStatus } from "@/types";

/**
 * Raw sample service jobs. Timing is expressed relative to "now" so the
 * dashboard always shows recent activity, whatever day the demo is opened.
 */
export interface ServiceJobSeed {
  customer: number;
  type: DeviceType;
  brand: string;
  model: string;
  serial: string;
  accessories: string[];
  otherAccessories?: string;
  complaint: string;
  condition: string;
  damage: string;
  notes: string;
  /** Index into TECHNICIAN_SEEDS, or null when unassigned. */
  technician: number | null;
  status: ServiceStatus;
  daysAgo: number;
  /** Hour of day the device was received (24h, fractional). */
  hour: number;
  /** Hours after receipt that work started. */
  startH?: number;
  /** Hours after receipt that the job was marked ready. */
  readyH?: number;
  /** Hours after receipt that the device was delivered. */
  deliveredH?: number;
  serviceNotes?: string[];
}

export const SERVICE_JOB_SEEDS: ServiceJobSeed[] = [
  // ---------- Received ----------
  {
    customer: 0, type: "laptop", brand: "Dell", model: "Inspiron 15 3520", serial: "8JX4KQ3",
    accessories: ["Charger / Adapter"],
    complaint: "Laptop is very slow and takes more than 5 minutes to boot. Customer suspects a virus and wants Windows reinstalled with a data backup.",
    condition: "Powers on normally", damage: "Minor scratches on the top lid",
    notes: "Back up Documents and Desktop folders before OS reinstall.",
    technician: 4, status: "received", daysAgo: 0, hour: 10.25,
  },
  {
    customer: 1, type: "laptop", brand: "HP", model: "Pavilion 14-dv2014TU", serial: "5CD2341K7L",
    accessories: ["Charger / Adapter", "Laptop Bag"],
    complaint: "Keyboard keys (E, R, T and 5) stopped working after a tea spill two days ago.",
    condition: "Liquid exposure reported", damage: "Sticky residue around the keyboard area",
    notes: "Customer requests a quote before replacing the keyboard.",
    technician: null, status: "received", daysAgo: 0, hour: 11.5,
  },
  {
    customer: 18, type: "desktop", brand: "Assembled / Custom Build", model: "Core i5 12th Gen Office PC", serial: "N/A",
    accessories: ["Power Cable"],
    complaint: "System restarts randomly while working and sometimes beeps on startup. Lab PC used by staff.",
    condition: "Restarts / shuts down randomly", damage: "None visible",
    notes: "Academy has three more systems with the same issue and may bring them later.",
    technician: 2, status: "received", daysAgo: 1, hour: 15,
  },
  {
    customer: 6, type: "laptop", brand: "Lenovo", model: "ThinkPad E14 Gen 4", serial: "PF3K9X2M",
    accessories: ["Charger / Adapter"],
    complaint: "Display flickers and shows horizontal lines when the screen is tilted.",
    condition: "Powers on normally", damage: "Hinge cover cracked on the left side",
    notes: "",
    technician: 3, status: "received", daysAgo: 1, hour: 17.25,
  },
  {
    customer: 19, type: "desktop", brand: "HP", model: "ProDesk 400 G7 SFF", serial: "8CC1042XYZ",
    accessories: ["Power Cable", "Keyboard", "Mouse"],
    complaint: "No power. Fan does not spin when the power button is pressed. There was a power outage last night.",
    condition: "Not powering on", damage: "None visible",
    notes: "Possible SMPS failure.",
    technician: null, status: "received", daysAgo: 2, hour: 12,
  },
  {
    customer: 9, type: "laptop", brand: "Asus", model: "VivoBook 15 X1502ZA", serial: "N4NRKD012345",
    accessories: ["Charger / Adapter"],
    complaint: "Wi-Fi disconnects every few minutes and Bluetooth is not detected.",
    condition: "Powers on normally", damage: "None visible",
    notes: "",
    technician: 6, status: "received", daysAgo: 4, hour: 10,
  },

  // ---------- In progress ----------
  {
    customer: 2, type: "laptop", brand: "Dell", model: "Latitude 5420", serial: "4HT7KQ3",
    accessories: ["Charger / Adapter", "Laptop Bag"],
    complaint: "Laptop is not charging. Battery shows 0% while plugged in.",
    condition: "Powers on normally", damage: "DC jack area is loose",
    notes: "Office laptop — needed urgently.",
    technician: 0, status: "in_progress", daysAgo: 1, hour: 9.75, startH: 3,
    serviceNotes: ["DC jack is loose and charging IC is suspected. Testing with a known good adapter."],
  },
  {
    customer: 3, type: "laptop", brand: "Apple", model: "MacBook Air M1 (A2337)", serial: "FVFDK2XYQ6L4",
    accessories: ["Charger / Adapter", "Original Box"],
    complaint: "Screen cracked after a fall; display shows black spots and lines.",
    condition: "Powers on – no display", damage: "Cracked LCD, dent on the bottom right corner",
    notes: "Customer approved screen replacement.",
    technician: 3, status: "in_progress", daysAgo: 2, hour: 11, startH: 4,
    serviceNotes: ["Display assembly ordered from supplier, expected in 2 days."],
  },
  {
    customer: 4, type: "laptop", brand: "Lenovo", model: "IdeaPad Gaming 3 15ACH6", serial: "PF2WX8LM",
    accessories: ["Charger / Adapter"],
    complaint: "Overheats and shuts down while gaming. Fan noise is very loud.",
    condition: "Restarts / shuts down randomly", damage: "None visible",
    notes: "Clean fans and replace thermal paste.",
    technician: 1, status: "in_progress", daysAgo: 3, hour: 14.5, startH: 5,
    serviceNotes: ["Heatsink clogged with dust. Cleaning and repasting in progress."],
  },
  {
    customer: 7, type: "laptop", brand: "HP", model: "Victus 15-fa0031dx", serial: "5CG2291JHF",
    accessories: ["Charger / Adapter", "Mouse"],
    complaint: "No display on startup; power LED is on and Caps Lock blinks three times.",
    condition: "Powers on – no display", damage: "None visible",
    notes: "",
    technician: 0, status: "in_progress", daysAgo: 3, hour: 16, startH: 20,
    serviceNotes: ["Blink code indicates a memory failure. Testing RAM modules."],
  },
  {
    customer: 10, type: "desktop", brand: "Dell", model: "OptiPlex 3080 MT", serial: "7XK4Q63",
    accessories: ["Power Cable"],
    complaint: "Hard disk makes a clicking sound and Windows shows 'Repairing disk errors'. Important accounting files are on the drive.",
    condition: "Boots with errors", damage: "None visible",
    notes: "Data recovery is the priority. Do not format the drive.",
    technician: 4, status: "in_progress", daysAgo: 5, hour: 10.5, startH: 2,
    serviceNotes: [
      "HDD has bad sectors. Cloning to a new SSD using sector-by-sector recovery.",
      "About 92% of the data recovered so far.",
    ],
  },
  {
    customer: 11, type: "laptop", brand: "Acer", model: "Aspire 7 A715-42G", serial: "NHQBFSI00213",
    accessories: ["Charger / Adapter"],
    complaint: "Laptop is completely dead after charging with a different adapter.",
    condition: "Dead – no response", damage: "None visible",
    notes: "Customer used a non-original 65W adapter.",
    technician: 1, status: "in_progress", daysAgo: 6, hour: 12.25, startH: 24,
    serviceNotes: ["Short on the main power rail. Motherboard-level repair required."],
  },
  {
    customer: 14, type: "desktop", brand: "Assembled / Custom Build", model: "Ryzen 7 5800X Gaming PC", serial: "N/A",
    accessories: ["Power Cable", "HDMI / VGA Cable"],
    complaint: "PC boots but the GPU is not detected; no output from the graphics card.",
    condition: "Powers on – no display", damage: "None visible",
    notes: "Customer wants the GPU stress-tested after the fix.",
    technician: 2, status: "in_progress", daysAgo: 8, hour: 13, startH: 6,
    serviceNotes: ["GPU works on another board. Checking the PCIe slot on the motherboard."],
  },
  {
    customer: 16, type: "laptop", brand: "Microsoft", model: "Surface Laptop 4", serial: "0F2A3B4C5D",
    accessories: ["Charger / Adapter"],
    complaint: "Touchpad is not responding and the battery drains within two hours.",
    condition: "Powers on normally", damage: "Slight swelling near the touchpad",
    notes: "Battery may be swollen — handle carefully.",
    technician: 5, status: "in_progress", daysAgo: 11, hour: 11.75, startH: 3,
    serviceNotes: ["Battery is swollen and pressing on the touchpad. Replacement battery ordered."],
  },

  // ---------- Ready for delivery ----------
  {
    customer: 0, type: "desktop", brand: "HP", model: "Pavilion Desktop TP01", serial: "4CE1234ABC",
    accessories: ["Power Cable"],
    complaint: "Windows does not boot — stuck on 'Preparing Automatic Repair'.",
    condition: "Boots with errors", damage: "None visible",
    notes: "",
    technician: 4, status: "ready", daysAgo: 3, hour: 10, startH: 2, readyH: 30,
    serviceNotes: ["Corrupted boot records repaired. SSD health is OK.", "Windows updates installed and tested."],
  },
  {
    customer: 5, type: "laptop", brand: "Asus", model: "ZenBook 14 UX425EA", serial: "L9N0CV03X111",
    accessories: ["Charger / Adapter", "Laptop Bag"],
    complaint: "Hinge is broken; the screen wobbles and the lid does not close properly.",
    condition: "Powers on normally", damage: "Left hinge broken, bezel cracked near the hinge",
    notes: "",
    technician: 3, status: "ready", daysAgo: 4, hour: 15.5, startH: 5, readyH: 52,
    serviceNotes: ["Hinge and bezel replaced. Lid alignment checked."],
  },
  {
    customer: 8, type: "laptop", brand: "Dell", model: "Vostro 3510", serial: "9QW8ER7",
    accessories: ["Charger / Adapter"],
    otherAccessories: "16GB DDR4 RAM stick (customer supplied)",
    complaint: "Upgrade request: install 16GB RAM and a 512GB SSD, and migrate existing data.",
    condition: "Powers on normally", damage: "None visible",
    notes: "Customer supplied the RAM; SSD from store.",
    technician: 5, status: "ready", daysAgo: 6, hour: 12, startH: 4, readyH: 28,
    serviceNotes: ["SSD installed and data cloned. RAM upgraded to 16GB."],
  },
  {
    customer: 12, type: "laptop", brand: "Lenovo", model: "Yoga Slim 7 14ITL05", serial: "PF2ABCD1",
    accessories: ["Charger / Adapter"],
    complaint: "Speakers crackle and there is no sound from the left speaker.",
    condition: "Powers on normally", damage: "None visible",
    notes: "",
    technician: 0, status: "ready", daysAgo: 7, hour: 17, startH: 20, readyH: 70,
    serviceNotes: ["Left speaker replaced; audio driver reinstalled."],
  },
  {
    customer: 17, type: "laptop", brand: "HP", model: "EliteBook 840 G6", serial: "5CG9876TRW",
    accessories: ["Charger / Adapter"],
    complaint: "Forgot the BIOS password; cannot change boot settings.",
    condition: "Powers on normally", damage: "Scratches on the palm rest",
    notes: "Customer provided the purchase invoice as proof of ownership.",
    technician: 1, status: "ready", daysAgo: 9, hour: 11, startH: 6, readyH: 48,
    serviceNotes: ["Ownership verified. BIOS reset completed and password removed."],
  },
  {
    customer: 18, type: "desktop", brand: "Lenovo", model: "ThinkCentre M70s", serial: "MJ0F1234",
    accessories: ["Power Cable", "Keyboard", "Mouse"],
    complaint: "Front USB ports are not working and the system is very slow.",
    condition: "Powers on normally", damage: "None visible",
    notes: "",
    technician: 2, status: "ready", daysAgo: 13, hour: 14, startH: 3, readyH: 50,
    serviceNotes: ["Front panel USB header reconnected; RAM upgraded to 8GB with customer approval."],
  },

  // ---------- Delivered ----------
  {
    customer: 1, type: "laptop", brand: "HP", model: "15s-fq5111TU", serial: "5CD3021MNB",
    accessories: ["Charger / Adapter"],
    complaint: "Windows activation error and MS Office does not open.",
    condition: "Powers on normally", damage: "None visible",
    notes: "",
    technician: 4, status: "delivered", daysAgo: 2, hour: 10, startH: 1, readyH: 5, deliveredH: 26,
    serviceNotes: ["Activation fixed and Office repaired."],
  },
  {
    customer: 6, type: "desktop", brand: "Dell", model: "Inspiron 3910", serial: "D3910X45",
    accessories: ["Power Cable", "Keyboard", "Mouse", "Monitor"],
    complaint: "No display on the monitor although the system powers on.",
    condition: "Powers on – no display", damage: "None visible",
    notes: "",
    technician: 2, status: "delivered", daysAgo: 5, hour: 12.5, startH: 3, readyH: 27, deliveredH: 50,
    serviceNotes: ["Faulty RAM slot identified; module moved and tested for 4 hours."],
  },
  {
    customer: 2, type: "laptop", brand: "Dell", model: "Latitude 3420", serial: "3HX9PL2",
    accessories: ["Charger / Adapter"],
    complaint: "Keyboard replacement — several keys are broken.",
    condition: "Powers on normally", damage: "Missing keycaps (A, S, Ctrl)",
    notes: "",
    technician: 0, status: "delivered", daysAgo: 9, hour: 11, startH: 2, readyH: 26, deliveredH: 74,
    serviceNotes: ["Keyboard replaced and all keys tested."],
  },
  {
    customer: 3, type: "laptop", brand: "Apple", model: "MacBook Pro 13 (A2338)", serial: "C02FK3XYQ05D",
    accessories: ["Charger / Adapter"],
    complaint: "Battery service recommended; battery drains within one hour.",
    condition: "Powers on normally", damage: "None visible",
    notes: "",
    technician: 5, status: "delivered", daysAgo: 16, hour: 15, startH: 4, readyH: 52, deliveredH: 76,
    serviceNotes: ["Battery replaced; cycle count reset and calibrated."],
  },
  {
    customer: 5, type: "desktop", brand: "HP", model: "All-in-One 24-df1033", serial: "8CC0457QWE",
    accessories: ["Power Cable", "Keyboard", "Mouse"],
    complaint: "Touchscreen is not responding and performance is slow.",
    condition: "Powers on normally", damage: "None visible",
    notes: "",
    technician: 3, status: "delivered", daysAgo: 24, hour: 10.5, startH: 3, readyH: 75, deliveredH: 98,
    serviceNotes: ["Touch controller cable reseated; HDD replaced with SSD."],
  },
  {
    customer: 7, type: "laptop", brand: "Asus", model: "TUF Gaming F15 FX506LH", serial: "M3NRCX04A812",
    accessories: ["Charger / Adapter", "Laptop Bag"],
    complaint: "Fan makes a grinding noise.",
    condition: "Powers on normally", damage: "None visible",
    notes: "",
    technician: 1, status: "delivered", daysAgo: 38, hour: 13, startH: 2, readyH: 26, deliveredH: 49,
    serviceNotes: ["CPU fan replaced."],
  },
  {
    customer: 9, type: "laptop", brand: "Lenovo", model: "IdeaPad 3 15ITL6", serial: "PF2KL0M9",
    accessories: ["Charger / Adapter"],
    complaint: "Water spilled on the laptop and it does not turn on.",
    condition: "Liquid exposure reported", damage: "Corrosion visible under the keyboard",
    notes: "",
    technician: 1, status: "delivered", daysAgo: 52, hour: 9.5, startH: 1, readyH: 98, deliveredH: 122,
    serviceNotes: ["Ultrasonic cleaning done; two MOSFETs replaced.", "Keyboard replaced due to liquid damage."],
  },
  {
    customer: 11, type: "desktop", brand: "Assembled / Custom Build", model: "Intel Core i3 Home PC", serial: "N/A",
    accessories: ["Power Cable"],
    complaint: "Virus infection, pop-up ads and browser redirects.",
    condition: "Powers on normally", damage: "None visible",
    notes: "",
    technician: 4, status: "delivered", daysAgo: 71, hour: 16, startH: 2, readyH: 22, deliveredH: 30,
    serviceNotes: ["Malware removed; browsers reset and antivirus installed."],
  },
  {
    customer: 12, type: "laptop", brand: "Acer", model: "Swift 3 SF314-43", serial: "NXAB1SI0045",
    accessories: ["Charger / Adapter"],
    complaint: "Screen replacement — cracked display.",
    condition: "Powers on normally", damage: "Cracked screen",
    notes: "",
    technician: 3, status: "delivered", daysAgo: 96, hour: 12, startH: 3, readyH: 75, deliveredH: 99,
    serviceNotes: ["Display panel replaced."],
  },
  {
    customer: 16, type: "laptop", brand: "Dell", model: "XPS 13 9310", serial: "7Y2LKQ3",
    accessories: ["Charger / Adapter"],
    complaint: "Laptop does not detect the SSD after a BIOS update.",
    condition: "Boots with errors", damage: "None visible",
    notes: "",
    technician: 7, status: "delivered", daysAgo: 128, hour: 11, startH: 2, readyH: 30, deliveredH: 52,
    serviceNotes: ["BIOS rolled back and SATA mode corrected."],
  },
];
