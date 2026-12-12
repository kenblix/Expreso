'use strict';
/* ==========================================================================
   EXPRESO by RIT Enterprise: site content
   --------------------------------------------------------------------------
   This is the one file to edit for day-to-day changes:
     1  CONFIG   contact details, social links, image paths, form endpoint
     2  MODELS   specifications, features, colours, spare parts
     3  FAQS     questions and answers
   The behaviour lives in app.js and the look in ../css/styles.css.

   Placeholders: any value wrapped in [square brackets] is shown on the site
   as a quiet "to be added" marker until you replace it with real text.
   ========================================================================== */

/* 1 CONFIG ---------------------------------------------------------------- */
const CONFIG = {
  whatsapp: '919163968140',            // digits only: country code + number
  phoneDisplay: '+91 91639 68140',
  phoneTel: '+919163968140',
  email: 'ritenterprise.ev@gmail.com',
  address: 'Moubesia, Uluberia, Howrah, Maubesia, West Bengal, India, Pin: 711215',
  mapLink: 'https://maps.app.goo.gl/PPAi8zKh5y2uNBPBA',
  instagram: 'https://www.facebook.com/EXPRESO.Official?mibextid=wwXIfr&rdid=1uFfw0JvglQKV8RH&share_url=https%3A%2F%2Fwww.facebook.com%2Fshare%2F18uhQomXqj%2F%3Fmibextid%3DwwXIfr',                       // full URL, e.g. https://instagram.com/yourhandle
  facebook: 'https://www.facebook.com/EXPRESO.Official?mibextid=wwXIfr&rdid=1uFfw0JvglQKV8RH&share_url=https%3A%2F%2Fwww.facebook.com%2Fshare%2F18uhQomXqj%2F%3Fmibextid%3DwwXIfr',                        // full URL

  /* Optional. Paste a form-handling URL (Formspree, Getform, your own API...)
     and enquiry forms will POST their fields there as JSON. Leave empty and
     visitors get their enquiry ready to send by WhatsApp or email instead. */
  formEndpoint: 'https://formspree.io/f/moeweggy',

  images: {
    /* main vehicle photos (transparent cut-outs) */
    cargoVehicle: 'assets/cargo.webp',
    passengerVehicle: 'assets/passenger.webp',

    /* colour-specific photos: same vehicle and angle, one per colour in the
       order listed under `colors` for each model. Leave '' until available. */
    cargoColor1: '', cargoColor2: '', cargoColor3: '', cargoColor4: '',
    passengerColor1: '', passengerColor2: '', passengerColor3: '', passengerColor4: '',

    /* spare part photos (per model; passenger photos to be added) */
    cargoPartController: 'assets/partController.webp',
    cargoPartRims: 'assets/partRims.webp',
    cargoPartMotor: 'assets/partMotor.webp',
    cargoPartDifferential: 'assets/partDifferential.webp',
    cargoPartSuspension: 'assets/partSuspension.webp',
    cargoPartLeafSprings: 'assets/partLeafSprings.webp',
    passengerPartController: '',
    passengerPartMotor: '',
    passengerPartRims: '',
    passengerPartBrakes: '',
    passengerPartSuspension: '',
    passengerPartDifferential: '',

    /* optional gallery: a "Gallery" section appears on a model page as soon
       as at least one of its six photos is filled in */
    cargoGallery1: '', cargoGallery2: '', cargoGallery3: '',
    cargoGallery4: '', cargoGallery5: '', cargoGallery6: '',
    passengerGallery1: '', passengerGallery2: '', passengerGallery3: '',
    passengerGallery4: '', passengerGallery5: '', passengerGallery6: ''
  }
};

const GALLERY_LABELS = {
  passenger: ['Front view', 'Side view', 'Rear view', 'Seating / interior', 'Detail close-up', 'On the road'],
  cargo: ['Front view', 'Side view', 'Rear view', 'Cargo bed', 'Detail close-up', 'Loaded and working']
};

/* Swatch colours are only used to draw the little colour dots. */
const SWATCHES = {
  'Red': '#C93A32', 'Blue': '#2552C4', 'Navy Blue': '#1C2B5E',
  'Black': '#1C1B19', 'Silver': '#C4C7CB'
};

/* 2 MODELS ---------------------------------------------------------------- */
/* `values` holds confirmed figures. Any label listed in `groups` / `keySpecs`
   without a value shows a quiet "TBC" marker until you add it here. */
const MODELS = {

  'passenger-rickshaw': {
    key: 'passenger', n: 'Model 1', short: 'Passenger rickshaw',
    name: 'Standard Passenger Electric Rickshaw',
    nameHTML: 'Standard Passenger<br>Electric Rickshaw',
    tag: 'Model 1 · Passenger', ghost: 'Passenger',
    other: 'cargo-loader',
    vehicleImage: 'passengerVehicle',
    vehicleAlt: 'EXPRESO standard passenger electric rickshaw',
    tint: 'sage',
    colors: ['Red', 'Blue', 'Silver', 'Black'],
    blurb: 'A practical electric passenger rickshaw designed for everyday local transportation, featuring a 1,000 W motor, seating for 5 passengers and multiple battery options.',

    overview: [
      'The Standard Passenger Electric Rickshaw is designed for everyday passenger transportation, offering a practical solution for local routes and continuous travel.',
      'Powered by a 1,250 W electric motor and equipped with seating for up to 5 passengers, it brings together essential performance, passenger capacity and functional design for daily operation.',
      'Assembled by RIT Enterprise under the EXPRESO brand, this model is suited to individual operators, local transport businesses and fleet buyers.'
    ],
    designedFor: [
      'Local passenger routes',
      'Last-mile passenger transport',
      'Owner-operators and fleet buyers'
    ],

    keySpecs: ['Seating capacity', 'Motor power', 'Battery type', 'Range per charge', 'Charging time', 'Warranty'],

    groups: [
      ['Capacity and size', ['Seating capacity', 'Overall dimensions (L × W × H)', 'Ground clearance']],
      ['Powertrain', ['Motor power', 'Controller', 'Top speed', 'Gradeability']],
      ['Chassis', ['Brakes', 'Suspension', 'Tyres', 'Body colours']],
      ['Battery and charging', ['Battery type', 'Battery capacity', 'Range per charge', 'Charging time', 'Charger']],
      ['Warranty and service', ['Warranty', 'Battery warranty', 'Service support']]
    ],

    values: {
      'Seating capacity': '5 passengers',
      'Ground clearance': '210 mm',
      'Overall dimensions (L × W × H)': '2795 × 995 × 1790 mm (9.17 × 3.26 × 5.87 ft)',

      'Motor power': '1250 W',
      'Controller': '1250 Watt Sine Wave',
      'Top speed': '45 KMPH',
      'Gradeability': 'Up to 20°',

      'Brakes': 'Drum Brakes',
      'Suspension': 'Telescopic front & leaf spring rear',
      'Tyres': '3.75 - 12',
      'Body colours': '4 color variants',

      'Battery type': 'Lithium-ion / Lead-acid',
      'Battery capacity': '48/60 V',
      'Range per charge': '100-120 km',
      'Charging time': '4-6 hours',
      'Charger': 'SMPS',

      'Warranty': '1 Year',
      'Battery warranty': 'Upto 5 Years',
      'Service support': '6 Months free service'
    },

    features: [
      {
        t: 'Seats up to 5 passengers',
        d: 'Designed to accommodate up to 5 passengers, making it suitable for everyday local transportation and short-distance passenger routes.'
      },
      {
        t: '1250 W electric motor',
        d: 'Powered by a 1,250 W electric motor, providing electric drive for regular passenger transportation.'
      },
      {
        t: '1250 W sine wave controller',
        d: 'Equipped with a 1250 W sine wave controller to regulate power delivery between the battery and electric motor.'
      },
      {
        t: 'Lithium-ion and lead-acid battery options',
        d: 'Compatible with lithium-ion and lead-acid battery options, allowing buyers to enquire about the configuration that suits their requirements.'
      },
      {
        t: 'Four body colour options',
        d: 'Available in Red, Blue, Silver and Black, offering four colour choices.'
      },
      {
        t: 'Warranty and service support',
        d: 'Includes a 1-year vehicle warranty, battery warranty of up to 5 years and 6 months of free service support.'
      }
    ],

    /* per-model spare parts for Standard Passenger Electric Rickshaw (independent from cargo loader) */
    parts: [
      {
        name: 'Controller',
        image: 'passengerPartController',
        note: '1250W sine wave controller that regulates power flow from the battery to the motor.'
      },
      {
        name: 'Motor',
        image: 'passengerPartMotor',
        note: '1250W electric drive motor designed for everyday passenger transportation.'
      },
      {
        name: 'Tyres & rims',
        image: 'passengerPartRims',
        note: '3.75 - 12 wheel and tyre assembly for everyday passenger vehicle operation.'
      },
      {
        name: 'Brakes',
        image: 'passengerPartBrakes',
        note: 'Drum brake assembly designed to provide controlled stopping during everyday operation.'
      },
      {
        name: 'Front suspension',
        image: 'passengerPartSuspension',
        note: 'Telescopic front suspension system designed to absorb road irregularities and improve ride comfort.'
      },
      {
        name: 'Rear leaf springs',
        image: 'passengerPartDifferential',
        note: 'Leaf spring rear suspension system designed to support the vehicle and absorb road impacts.'
      }
    ]
  },

  'cargo-loader': {
    key: 'cargo', n: 'Model 2', short: 'EXPRESO 2.0',
    name: 'EXPRESO 2.0 Cargo Loader',
    nameHTML: 'EXPRESO 2.0<br>Cargo Loader',
    tag: 'Model 2 · Cargo', ghost: 'Cargo',
    other: 'passenger-rickshaw',
    vehicleImage: 'cargoVehicle',
    vehicleAlt: 'EXPRESO 2.0 electric cargo loader',
    tint: 'sand',
    colors: ['Red', 'Blue', 'Navy Blue', 'Black'],
    photoColor: 'Blue',        /* the main photo above shows the blue variant */
    blurb: 'An electric cargo loader built to carry up to 1,000 kg on local routes, with a 2,000 W sine wave motor and 100 – 120 km of range on a full charge.',

    overview: [
      'Meet the EXPRESO 2.0, an electric cargo loader designed around the demands of everyday goods transportation.',
      'With a 1,000 kg maximum loading capacity, a 2,000W sine wave motor and a spacious cargo platform, it offers a practical solution for businesses that need to move goods across local routes.',
      'Assembled by RIT Enterprise under the EXPRESO brand, the EXPRESO 2.0 brings together carrying capacity, functional design and an electric drivetrain in one commercial three-wheeler.'
    ],
    designedFor: [
      'Local goods and parcel transport',
      'Traders and small businesses',
      'Fleet and bulk buyers'
    ],

    keySpecs: ['Payload capacity', 'Cargo bed size (L × W)', 'Motor power', 'Battery type', 'Range per charge', 'Charging time'],

    /* NOTE: the original groups left out several confirmed values (curb weight,
       passenger capacity, gear system, parking brake, front / rear suspension,
       battery voltage, cabin, lighting, security, electrical protection), so
       they never appeared. They are now listed here. */
    groups: [
      ['Load and size', [
        'Payload capacity', 'Curb weight', 'Passenger capacity', 'Cargo bed size (L × W)',
        'Cargo body type', 'Overall dimensions (L × W × H)', 'Ground clearance'
      ]],
      ['Powertrain', ['Motor power', 'Controller', 'Gear system', 'Top speed', 'Gradeability']],
      ['Chassis', ['Brakes', 'Parking brake', 'Front suspension', 'Rear suspension', 'Tyres', 'Body colours']],
      ['Battery and charging', ['Battery type', 'Battery voltage', 'Battery capacity', 'Range per charge', 'Charging time', 'Charger']],
      ['Cabin, safety and electrics', ['Cabin and protection', 'Lighting', 'Security', 'Electrical protection']],
      ['Warranty and service', ['Warranty', 'Battery warranty', 'Service support']]
    ],

    values: {
      'Payload capacity': '1000 kg',
      'Curb weight': '300 kg',
      'Passenger capacity': '2 persons',
      'Cargo bed size (L × W)': '1800 × 1300 mm\n(5.91 × 4.27 ft)',
      'Cargo body type': 'Open body',
      'Overall dimensions (L × W × H)': '3300 × 1380 × 1460 mm (10.83 × 4.53 × 4.79 ft)',
      'Ground clearance': '230 mm',

      'Motor power': '2000 W, sine wave',
      'Controller': '24-tube',
      'Top speed': '50 km/h',
      'Gradeability': 'Up to 25°',
      'Gear system': '180 rear axle with gear shifting',

      'Brakes': 'Rear drum brake',
      'Parking brake': 'Heavy-duty hand brake',
      'Front suspension': '43 mm external spring shock absorber',
      'Rear suspension': 'Leaf spring and double hook spring',
      'Tyres': '500-12 (front and rear)',
      'Body colours': '4 colour variants',

      'Battery type': 'Lithium-ion / Lead-acid',
      'Battery voltage': '60 V / 72 V compatible',
      'Battery capacity': '60/72 V',
      'Range per charge': '100 – 120 km',
      'Charging time': '5 – 7 hours',
      'Charger': 'SMPS',

      'Cabin and protection': 'Heavy-duty iron roof, front windshield glass and wiper',
      'Lighting': 'Full LED: headlight, indicators, 3-colour tail lights',
      'Security': 'Remote key system',
      'Electrical protection': 'MCB and power converter',

      'Warranty': '1 Year',
      'Battery warranty': 'Upto 5 Years',
      'Service support': '6 Months free service'
    },

    features: [
      {
        t: '1000 kg max loading capacity',
        d: 'Carries up to 1,000 kg on a 5.91 × 4.27 ft cargo bed, sized for everyday goods and parcel loads.'
      },
      {
        t: '2000 W sine wave motor',
        d: 'Paired with a 24-tube controller for a 50 km/h top speed and climbing of up to 25° inclines.'
      },
      {
        t: '100 – 120 km range per charge',
        d: 'Suited to a full day of local runs, and recharges in 5 – 7 hours.'
      },
      {
        t: 'Full LED lighting system',
        d: 'Headlight, indicators and 3-colour tail lights for better visibility and signalling on the road.'
      },
      {
        t: 'Remote key security',
        d: 'A remote key system for added security and easy operation.'
      },
      {
        t: 'Heavy-duty iron roof, windshield and wiper',
        d: 'Shields the driver from sun and rain, with a front windshield and wiper for clear visibility in wet weather.'
      }
    ],

    /* per-model spare parts for EXPRESO 2.0 Cargo Loader */
    parts: [
      {
        name: 'Controller',
        image: 'cargoPartController',
        note: 'Regulates power flow from the battery to the motor, and is the unit that governs speed and acceleration.'
      },
      {
        name: 'Rims',
        image: 'cargoPartRims',
        note: 'Steel wheel rims in the 500-12 size, built to carry the load of a fully loaded cargo vehicle.'
      },
      {
        name: 'Motor',
        image: 'cargoPartMotor',
        note: 'The drive motor that powers the vehicle, available as a replacement for EXPRESO three-wheelers.'
      },
      {
        name: 'Differential',
        image: 'cargoPartDifferential',
        note: 'Splits power between the rear wheels so the vehicle can turn smoothly under load.'
      },
      {
        name: 'Suspension',
        image: 'cargoPartSuspension',
        note: 'Shock absorbers that smooth out rough roads and protect both the vehicle and its cargo.'
      },
      {
        name: 'Leaf springs',
        image: 'cargoPartLeafSprings',
        note: 'Heavy-duty rear springs that support the cargo bed and carry the load on every trip.'
      }
    ]
  }
};

/* 3 FAQS ------------------------------------------------------------------ */
/* Answers may contain HTML. [Square-bracket text] is shown as a placeholder. */
const FAQS = [
  {
    q: 'Is delivery or financing available?',
    a: 'Yes, we provide delivery and financing options.'
  },
  {
    q: 'Which vehicle models are available?',
    a: 'EXPRESO currently offers two models: the Standard Passenger Electric Rickshaw and the EXPRESO 2.0 Cargo Loader. See <a href="#models">Explore Models</a> for each one.'
  },
  {
    q: 'Do you take wholesale or bulk orders?',
    a: 'Yes. Wholesale, bulk and business enquiries are welcome. Use the <a href="#business">business enquiry form</a> with your location, the model you want and the quantity you expect.'
  },
  {
    q: 'How do I become a dealer or distributor?',
    a: 'Send a dealer or distributorship enquiry through the <a href="#business">business enquiry form</a>. RIT Enterprise will contact you to discuss next steps.'
  },
  {
    q: 'How can an individual customer buy a vehicle?',
    a: 'Message us on WhatsApp, call, or send the short retail enquiry form. We reply with details on the model you choose.'
  },
  {
    q: 'How do I contact EXPRESO?',
    a: 'Phone: <span data-bind="phoneDisplay"></span>. WhatsApp: use the green button on any page. Email: <span data-bind="email"></span>. Shop location: <a data-bind="address" data-map-link></a>.'
  },
  {
    q: 'Who is behind EXPRESO?',
    a: 'EXPRESO is a brand of RIT Enterprise, based in West Bengal, India. RIT Enterprise imports components and assembles complete electric three-wheelers under the EXPRESO brand.'
  },
  {
    q: 'What does each model cost?',
    a: 'For current pricing, please send an enquiry or reach out to us.'
  },
  {
    q: 'What warranty and after-sales support do you offer?',
    a: 'EXPRESO vehicles come with a 1-year warranty, battery warranty of up to 5 years, and 6 months of free service support. For more details, please contact us.'
  }
];
