import type { FoundItem, PickupDesk } from '../src/types/lostAndFound.ts';

export interface ServerFoundItem extends FoundItem {
  hiddenVerificationFact: string;
  exactLocationNote: string;
}

export const PICKUP_DESKS: PickupDesk[] = [
  {
    name: 'Main Union Desk',
    building: 'Student Union',
    room: 'Suite 104, East Concourse',
    hours: 'Mon–Fri 8:00 AM – 8:00 PM · Sat 10:00 AM – 4:00 PM',
    phone: '(555) 234-8100',
  },
  {
    name: 'Main Library Desk',
    building: 'Alder Main Library',
    room: 'Ground Floor Security & Circulation',
    hours: 'Daily 7:30 AM – 11:00 PM',
    phone: '(555) 234-8142',
  },
  {
    name: 'Science Library Desk',
    building: 'Science Commons',
    room: 'Lobby Intake Counter, Room 110',
    hours: 'Mon–Fri 8:00 AM – 7:00 PM',
    phone: '(555) 234-8188',
  },
  {
    name: 'Campus Safety Office',
    building: 'North Quad Annex',
    room: '24/7 Dispatch Window',
    hours: 'Open 24 hours (Keys, IDs & High-Value Items)',
    phone: '(555) 234-8911',
  },
  {
    name: 'Athletic Front Desk',
    building: 'Recreation Center',
    room: 'Main Turnstile Reception',
    hours: 'Mon–Sun 6:00 AM – 10:00 PM',
    phone: '(555) 234-8215',
  },
];

export const INITIAL_FOUND_ITEMS: ServerFoundItem[] = [
  {
    id: 'LF-2310',
    title: 'Charcoal Slim Laptop Commuter Bag',
    category: 'Bags & Packs',
    color: 'Charcoal / Dark Matte',
    brandOrMarks: 'Unmarked woven tag, dark gunmetal dual zippers',
    description:
      'Matte ballistic nylon commuter backpack with padded 15-inch notebook sleeve and ergonomic mesh shoulder straps.',
    locationFound: 'Student Union Atrium',
    dropoffDesk: 'Main Union Desk',
    dateFound: '2026-12-05',
    status: 'Available',
    imageUrl: '/src/assets/images/found_charcoal_laptop_bag_1796628217275.jpg',
    finderName: 'Maya T. (Union Staff)',
    verificationQuestion:
      'To confirm ownership, what small item was left inside the front organizer pocket, or describe the zipper/strap hardware?',
    hiddenVerificationFact:
      'Front organizer pocket contains a spare USB-A adapter/dongle; padded 15-inch laptop sleeve; matte black/charcoal ballistic nylon with twin gunmetal zippers and light gray interior lining.',
    exactLocationNote:
      'Found resting under the east-side charging bench near the Student Union atrium staircase and logged immediately at Main Union Desk (Suite 104).',
  },
  {
    id: 'LF-2314',
    title: 'White Wireless Earbuds in Gray Silicone Sleeve',
    category: 'Electronics',
    color: 'White case / Slate gray silicone sleeve',
    brandOrMarks: 'Scuffed dark silicone shell with metal clip',
    description:
      'Compact true-wireless earbuds inside a white charging case wrapped in a matte charcoal protective silicone cover.',
    locationFound: 'Science Commons 2F Study Pods',
    dropoffDesk: 'Science Library Desk',
    dateFound: '2026-12-05',
    status: 'Available',
    imageUrl: '/src/assets/images/found_wireless_earbuds_case_1796628218206.jpg',
    finderName: 'Devon R.',
    verificationQuestion:
      'Describe the clip/attachment on the protective silicone sleeve and any wear marks or case color.',
    hiddenVerificationFact:
      'Attached to an oval matte brass carabiner clip; dark gray/charcoal scuffed silicone sleeve over a white flip-top charging case with USB-C port at the bottom.',
    exactLocationNote:
      'Picked up from Study Pod 2B on the 2nd floor of Science Commons by the printer alcove and turned in to Science Library Desk (Room 110).',
  },
  {
    id: 'LF-2318',
    title: 'Slate-Blue Vacuum Insulated Flask',
    category: 'Drinkware',
    color: 'Slate Blue / Brushed Silver',
    brandOrMarks: 'Two weathered outdoor stickers near base',
    description:
      '24oz powder-coated stainless steel insulated water bottle with a brushed silver screw cap.',
    locationFound: 'Recreation Center Court 2',
    dropoffDesk: 'Athletic Front Desk',
    dateFound: '2026-12-06',
    status: 'Available',
    imageUrl: '/src/assets/images/found_blue_insulated_bottle_1796628218492.jpg',
    finderName: 'Coach Morales',
    verificationQuestion:
      'Name the text or artwork on the stickers near the bottom of the bottle, or describe the cap style.',
    hiddenVerificationFact:
      'Two round outdoor stickers near the bottom: "Wilderness Co." (green mountain/compass) and "Outdoor Bound" (orange pine tree); brushed stainless steel screw cap with top loop.',
    exactLocationNote:
      'Left on the wooden bleacher bench beside Basketball Court 2 and stored behind the Athletic Front Desk turnstiles.',
  },
  {
    id: 'LF-2321',
    title: 'Tortoiseshell Acetate Eyeglasses & Felt Pouch',
    category: 'Eyewear & Apparel',
    color: 'Amber Tortoiseshell / Charcoal Felt',
    brandOrMarks: 'Wool felt fold-over pouch with snap button',
    description:
      'Classic tortoiseshell prescription glasses with metal nose pads, found beside a soft charcoal wool felt pouch.',
    locationFound: 'Main Library 3F Quiet Zone',
    dropoffDesk: 'Main Library Desk',
    dateFound: '2026-12-04',
    status: 'Available',
    imageUrl: '/src/assets/images/found_tortoiseshell_glasses_1796628218162.jpg',
    finderName: 'Hannah K.',
    verificationQuestion:
      'Describe the frame shape/material and the button or closure on the felt pouch.',
    hiddenVerificationFact:
      'Round-square amber tortoiseshell acetate frames with silver/clear nose pads; charcoal gray wool felt envelope pouch with a round antique brass snap button.',
    exactLocationNote:
      'Found on carrel desk #34 near the north windows of Main Library 3F Quiet Zone and brought to Ground Floor Circulation.',
  },
  {
    id: 'LF-2325',
    title: 'Indigo Denim Trucker Jacket with Crest Patch',
    category: 'Eyewear & Apparel',
    color: 'Medium-Wash Indigo Blue',
    brandOrMarks: 'Embroidered shield crest patch on chest pocket',
    description:
      'Well-worn medium-wash denim jean jacket with silver shank buttons and an embroidered crest sewn onto the left chest pocket.',
    locationFound: 'Engineering Hall Lecture B',
    dropoffDesk: 'Main Union Desk',
    dateFound: '2026-12-04',
    status: 'Available',
    imageUrl: '/src/assets/images/found_indigo_denim_jacket_1796628218150.jpg',
    finderName: 'Tariq S.',
    verificationQuestion:
      'What colors or wording appear on the embroidered crest patch on the left chest pocket?',
    hiddenVerificationFact:
      'Red-and-gold shield crest patch reading "EST. 1968 CAMPUS" with a lion emblem sewn onto the left chest flap pocket; silver metal shank buttons.',
    exactLocationNote:
      'Draped over the back of seat E-12 in Engineering Hall Lecture B after the 2:00 PM seminar; dropped off at Main Union Desk.',
  },
  {
    id: 'LF-2329',
    title: 'Brass Keys, White Proximity Card & Leather Fob',
    category: 'Keys & IDs',
    color: 'Brass / White / Black Leather',
    brandOrMarks: 'Stitched black leather tag with embossed text',
    description:
      'Steel split-ring keychain with two brass residential keys, a plain white plastic RFID proximity access card, and a stitched black leather tag.',
    locationFound: 'North Quad Bike Rack',
    dropoffDesk: 'Campus Safety Office',
    dateFound: '2026-12-06',
    status: 'Available',
    imageUrl: '/src/assets/images/found_campus_keychain_fob_1796628218655.jpg',
    finderName: 'Officer Vance',
    verificationQuestion:
      'What dorm/room text is stamped on the black leather key fob, or name the key brands?',
    hiddenVerificationFact:
      'Black leather fob embossed "DORM 304" with a key icon; two brass keys stamped "Master" (KW1) and "Schlage" (1141); blank white plastic RFID proximity card.',
    exactLocationNote:
      'Recovered from the gravel path next to the North Quad covered bike rack and secured in the 24/7 Campus Safety Office lockbox.',
  },
  {
    id: 'LF-2332',
    title: 'Rechargeable Graphing Calculator (TI-84 Plus CE)',
    category: 'Electronics',
    color: 'Matte Black',
    brandOrMarks: 'Small handwritten initials on back cover',
    description:
      'Thin color-screen scientific graphing calculator with slide-on hard faceplate and subtle corner mark on the battery door.',
    locationFound: 'Math & Physics Annex 104',
    dropoffDesk: 'Science Library Desk',
    dateFound: '2026-12-03',
    status: 'Available',
    finderName: 'Prof. Lin',
    verificationQuestion:
      'What initials or tape color are on the back battery cover of the calculator?',
    hiddenVerificationFact:
      'Initials "M.K." written lightly with faint yellow tape residue on the lower-right corner of the back battery door.',
    exactLocationNote:
      'Left on the front chalkboard ledge in Math & Physics Annex Room 104 after Calculus II; held at Science Library Desk.',
  },
  {
    id: 'LF-2336',
    title: 'Burgundy Ribbed Merino Wool Scarf',
    category: 'Eyewear & Apparel',
    color: 'Deep Burgundy / Wine Red',
    brandOrMarks: 'Care tag removed, twisted fringe ends',
    description:
      'Soft wine-red ribbed knit winter scarf left folded on a corner café booth.',
    locationFound: 'Campus Coffee Pavilion',
    dropoffDesk: 'Main Union Desk',
    dateFound: '2026-12-05',
    status: 'Available',
    finderName: 'Elena G.',
    verificationQuestion:
      'Confirm the knit texture, fringe detail, or whether the woven brand tag is still attached.',
    hiddenVerificationFact:
      'Deep burgundy/wine-red ribbed merino knit with twisted fringe ends and the woven brand/care tag cleanly snipped off.',
    exactLocationNote:
      'Found folded on the corner booth bench opposite the espresso bar in Campus Coffee Pavilion and transferred to Main Union Desk.',
  },
  {
    id: 'LF-2340',
    title: '65W USB-C Laptop Power Brick & Aluminum Hub',
    category: 'Electronics',
    color: 'Matte White / Space Gray',
    brandOrMarks: 'Braided gray 2m Type-C cable with Velcro strap',
    description:
      'Compact GaN wall charger connected to a braided gray USB-C cord and a slim aluminum multi-port HDMI/USB-A dongle.',
    locationFound: 'Engineering Hall Lab 212',
    dropoffDesk: 'Science Library Desk',
    dateFound: '2026-12-06',
    status: 'Available',
    finderName: 'Nadia B.',
    verificationQuestion:
      'Confirm the cable wrapping style or which ports are on the attached aluminum dongle.',
    hiddenVerificationFact:
      '2-meter braided gray USB-C cable secured with a black Velcro wrap; space-gray aluminum hub featuring HDMI and dual USB-A ports.',
    exactLocationNote:
      'Unplugged from workstation #7 in Engineering Hall Lab 212 and handed to Science Library Desk (Room 110).',
  },
  {
    id: 'LF-2344',
    title: 'Hardcover Organic Chemistry Textbook (Annotated)',
    category: 'Books & Study',
    color: 'Navy & White Cover',
    brandOrMarks: 'Pastel sticky-note chapter flags along top edge',
    description:
      '8th edition undergraduate organic chemistry hardcover book with color-coded study tabs and neat pencil annotations.',
    locationFound: 'Main Library 2F Reading Room',
    dropoffDesk: 'Main Library Desk',
    dateFound: '2026-12-02',
    status: 'Available',
    finderName: 'Library Page Team',
    verificationQuestion:
      'Confirm the edition number, type of page flags, or style of notes inside.',
    hiddenVerificationFact:
      '8th edition navy-and-white hardcover with pastel pink/blue/yellow sticky-note chapter tabs along the top edge and neat pencil reaction mechanism margin notes.',
    exactLocationNote:
      'Left on the long oak reading table in Main Library 2F Reading Room and placed behind Main Library Ground Floor Circulation.',
  },
  {
    id: 'LF-2349',
    title: 'Olive Canvas Tote with Spiral Grid Notebook',
    category: 'Bags & Packs',
    color: 'Olive Green',
    brandOrMarks: 'Botanical fern illustration printed on front',
    description:
      'Heavyweight cotton canvas shoulder carryall holding an A5 spiral engineering pad and two gel pens.',
    locationFound: 'Humanities Courtyard Bench',
    dropoffDesk: 'Main Union Desk',
    dateFound: '2026-12-05',
    status: 'Available',
    finderName: 'Priya N.',
    verificationQuestion:
      'Confirm the printed illustration on the bag or what stationery items were inside.',
    hiddenVerificationFact:
      'Screen-printed botanical fern illustration on olive cotton canvas; inside is an A5 spiral grid notebook and two black 0.5mm gel pens.',
    exactLocationNote:
      'Found on the stone bench under the oak tree in Humanities Courtyard and turned in to Main Union Desk.',
  },
  {
    id: 'LF-2353',
    title: 'Minimalist Stainless Watch on Cognac Leather Strap',
    category: 'Eyewear & Apparel',
    color: 'Brushed Silver / Saddle Brown',
    brandOrMarks: 'White dial without numerals, subtle bezel scratch',
    description:
      '38mm brushed silver analog wristwatch with slim baton indices and a well-broken-in brown calfskin strap.',
    locationFound: 'Athletic Locker Room B',
    dropoffDesk: 'Athletic Front Desk',
    dateFound: '2026-12-01',
    status: 'Claim Pending',
    finderName: 'Locker Attendant',
    verificationQuestion:
      'Where on the bezel is the subtle scratch located, or describe the dial markers and strap color?',
    hiddenVerificationFact:
      '38mm brushed stainless case with a subtle scratch near the 4 o’clock bezel, white dial without numerals (slim silver baton indices), and cognac/saddle brown leather strap.',
    exactLocationNote:
      'Found on top of locker #42 inside Athletic Locker Room B and secured at the Athletic Front Desk safe.',
    claimInfo: {
      claimantName: 'Jordan P.',
      submittedAt: '2026-12-06',
      verificationSummary: 'Confirmed 4 o’clock bezel scratch and baton dial.',
    },
    chatMessages: [
      {
        id: 'msg-seed-1',
        sender: 'system',
        text: 'Ownership verified. This chat is limited strictly to the item’s location and physical description and disables automatically after handoff.',
        timestamp: '10:15 AM',
      },
      {
        id: 'msg-seed-2',
        sender: 'finder',
        text: 'Watch was found on top of locker #42 in Locker Room B and is held at the Athletic Front Desk.',
        timestamp: '10:15 AM',
      },
    ],
    chatClosed: false,
    maxUserMessages: 3,
  },
];
