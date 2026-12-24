import { F, S, T, U } from './lib.mjs';

export default {
  id: 'architecture',
  title: 'Architecture: Arches, Domes and Wind Towers',
  titleAr: 'العمارة',
  desc: 'How arches and domes carry weight, what muqarnas are, how mosque plans are organised, and how builders cooled houses without machines.',
  order: 44,
  icon: 'mihrab',
  track: 'Golden Age',
  sources: [
    ['ar-arch', 'Wikipedia: Pointed arch', 'https://en.wikipedia.org/wiki/Pointed_arch'],
    ['ar-muq', 'Wikipedia: Muqarnas', 'https://en.wikipedia.org/wiki/Muqarnas'],
    ['ar-wind', 'Wikipedia: Windcatcher', 'https://en.wikipedia.org/wiki/Windcatcher'],
    ['ar-sinan', 'Wikipedia: Mimar Sinan', 'https://en.wikipedia.org/wiki/Mimar_Sinan'],
    ['ar-cord', 'Wikipedia: Mosque-Cathedral of Cordoba', 'https://en.wikipedia.org/wiki/Mosque%E2%80%93Cathedral_of_C%C3%B3rdoba'],
    ['ar-girih', 'P. J. Lu and P. J. Steinhardt, Decagonal and quasi-crystalline tilings in medieval Islamic architecture, Science 315 (2007)', 'https://doi.org/10.1126/science.1135491'],
    ['ar-mosque', 'Wikipedia: Mosque', 'https://en.wikipedia.org/wiki/Mosque'],
    ['ar-taj', 'Wikipedia: Taj Mahal', 'https://en.wikipedia.org/wiki/Taj_Mahal'],
    ['ar-dome', 'Wikipedia: Dome', 'https://en.wikipedia.org/wiki/Dome'],
    ['ar-kashi', 'MacTutor: Al-Kashi', 'https://mathshistory.st-andrews.ac.uk/Biographies/Al-Kashi/'],
    ['ar-rock', 'Wikipedia: Dome of the Rock', 'https://en.wikipedia.org/wiki/Dome_of_the_Rock'],
    ['ar-ottoman', 'Wikipedia: Early Ottoman architecture', 'https://en.wikipedia.org/wiki/Early_Ottoman_architecture'],
  ],
  units: [
    U('How an arch carries weight', [
      F('In which kind of force does stone work best?', 'Compression', [2, 3, 7], 'ar-arch'),
      F('Which force tries to pull a material apart?', 'Tension', [1, 3, 7], 'ar-arch'),
      F('Which sideways push at the base of an arch must be resisted?', 'Thrust', [7, 1, 2], 'ar-arch'),
      F('Which wedge-shaped block is a unit of an arch ring?', 'Voussoir', [5, 6, 20], 'ar-arch'),
      F('Which central block locks the arch at its top?', 'Keystone', [4, 6, 18], 'ar-arch'),
      F('Which support at the side of an arch absorbs its thrust?', 'Buttress', [5, 20, 4], 'ar-arch'),
      F('Which force pulls every part of a structure downward?', 'Gravity', [2, 1, 3], 'ar-arch'),
      S('How a masonry arch is built', ['Build a temporary wooden frame in the shape of the arch', 'Lay voussoirs up from both sides', 'Place the keystone at the top', 'Remove the frame so the arch carries itself'], 'The arch is weak until the keystone is placed, so the frame carries it until then.', 'ar-arch'),
      T('Why an arch can span a gap', [
        'A flat stone beam across a gap bends and cracks because the lower face is pulled apart. An arch turns the load into compression along the curve, where stone is strong.',
        'The price is thrust at the base. A builder must give the feet something solid to push against, such as thick walls or buttresses.',
      ], [
        ['Why does a stone beam crack under load?', 'Its lower face is stretched', ['Its upper face is stretched', 'Its two ends are too heavy'], 'Stone resists compression well and tension poorly.'],
        ['What must an arch builder provide?', 'Support against the sideways thrust at the feet', ['A heavier keystone to press the arch down', 'A stone beam across the top of the arch'], 'Thrust is the cost of the arch.'],
      ], 'ar-arch'),
    ]),
    U('Kinds of arch', [
      F('Which arch is drawn from two arcs that meet at a point?', 'Pointed arch', [11, 12, 13], 'ar-arch'),
      F('Which arch is a half circle?', 'Round arch', [10, 12, 13], 'ar-arch'),
      F('Which arch is wider than a half circle at its widest point and narrows toward the foot?', 'Horseshoe arch', [11, 13, 10], 'ar-cord'),
      F('Which low, wide arch is drawn from four arcs, two on each side?', 'Four-centred arch', [12, 11, 10], 'ar-arch'),
      T('Two tiers of arches', [
        'The builders of the Great Mosque of Cordoba reused old Roman columns, which were too short for a high hall. So they set one arch above another.',
      ], [
        ['What problem did the second tier solve?', 'It raised the roof although the columns were short', ['It let one row of columns carry a stone dome', 'It let the hall do without any columns'], 'The extra height lets in air and light, and the weight still comes down on slim columns.'],
      ], 'ar-cord'),
      F('Who began the Great Mosque of Cordoba around 785?', 'Abd al-Rahman I', [28, 22, 24], 'ar-cord'),
      T('Red and white', [
        'In Cordoba each arch is built with red brick and pale stone in turn.',
      ], [
        ['Besides looking fine, what does this pattern show you?', 'Each wedge-shaped block that makes up the arch', ['The way that worshippers should face', 'The age of each column under the arch'], 'The wedges are called voussoirs. Here the colours make the structure visible.'],
      ], 'ar-cord'),
      T('Why a pointed arch is flexible', [
        'A round arch rises to half its width. A pointed arch can be drawn from two centres, so its height can be raised or lowered while the span stays the same.',
        'This helps when arches of different spans must reach the same height. It also directs the load more steeply downward, so less thrust goes sideways.',
      ], [
        ['What is one advantage of a pointed arch?', 'Its height can vary at the same span', ['It has no sideways thrust at all', 'It can be built without wedges'], 'Two centres give freedom to shape it.'],
        ['What effect does steeper load direction have?', 'Less sideways thrust', ['More sideways thrust', 'No effect on forces'], 'The steeper the curve at the foot, the more load goes straight down.'],
      ], 'ar-arch'),
    ]),
    U('Domes', [
      F('Which small arch or niche, built across a corner, helps a round dome sit on a square room?', 'Squinch', [19, 20, 6], 'ar-dome'),
      F('Which curved triangle of masonry carries a dome onto a square plan?', 'Pendentive', [18, 20, 4], 'ar-dome'),
      F('Which part is the round wall that holds a dome?', 'Drum', [18, 19, 6], 'ar-dome'),
      F('Which Jerusalem building from 691 or 692 has a famous golden dome?', 'Dome of the Rock', [23, 29, 31], 'ar-rock'),
      F('Who designed the Suleymaniye Mosque and the Selimiye Mosque?', 'Sinan', [28, 24, 15], 'ar-sinan'),
      F('Which Ottoman mosque in Edirne is considered Sinan\'s masterpiece?', 'Selimiye', [21, 31, 29], 'ar-sinan'),
      F('Who commissioned the Taj Mahal, whose main tomb was finished in 1648?', 'Shah Jahan', [22, 15, 28], 'ar-taj'),
      S('From a square room to a dome', ['Build four walls on a square plan', 'Add squinches or pendentives at the corners', 'Form a circular ring above them', 'Raise the dome on the ring'], 'The corner pieces are the transition from a square to a circle.', 'ar-dome'),
      T('Square below, circle above', [
        'A room is easiest to lay out on a square, but a dome is easiest as a circle. The corner supports solve the mismatch. A squinch fills the corner with an arch or niche. A pendentive curves inward from the corner.',
        'Sinan used a main dome supported by half-domes and thick piers, which opened the interior into a single space.',
      ], [
        ['What problem do squinches and pendentives solve?', 'Fitting a round dome onto a square room', ['Carrying a flat roof over a round room', 'Lifting the walls to the height of a tower'], 'They change the square to a circle.'],
        ['What did Sinan\'s half-domes do?', 'Help carry the main dome and open the interior', ['Hide the main dome from people outside', 'Replace the outer walls and the windows'], 'They share the load and widen the space.'],
      ], 'ar-sinan'),
    ]),
    U('Muqarnas and pattern', [
      F('Which honeycomb-like vaulting is built of many small niches?', 'Muqarnas', [50, 45, 48], 'ar-muq'),
      F('Who included a method to compute muqarnas in a book of 1427?', 'al-Kashi', [22, 15, 24], 'ar-kashi'),
      F('Which Spanish palace in Granada has famous muqarnas ceilings?', 'The Alhambra', [31, 23, 21], 'ar-muq'),
      T('Five shapes behind the stars', [
        'In 2007 Lu and Steinhardt argued that from about 1200 many star patterns were laid out with a set of five tile shapes, not with ruler and compass alone.',
      ], [
        ['Why would tiles help a craftsman?', 'Large patterns could be laid out without small errors adding up', ['A pattern could be laid without any plan at the start', 'Every building could be given exactly the same wall'], 'The shapes are called girih tiles. How widely they were used is still discussed.'],
      ], 'ar-girih'),
      F('Which 1453 shrine in Isfahan has a pattern studied for near-quasicrystal order?', 'Darb-i Imam', [29, 23, 21], 'ar-girih'),
      T('Turning a star', [
        'Take an eight-pointed star and turn it a little at a time. At some turns it looks exactly as it did before.',
      ], [
        ['What is the smallest turn that brings it back?', '45 degrees', ['60 degrees', '90 degrees'], '360 divided by 8 is 45. This is called eight-fold symmetry.'],
      ], 'ar-girih'),
      T('Cells that stack into a vault', [
        'A muqarnas vault is made of many small cells stacked in tiers. Each tier projects slightly beyond the one below, so a flat ceiling or a corner becomes a field of tiny niches.',
        'Builders drew muqarnas as plans on paper first. A plan shows each cell as a flat shape, and a craftsman reads upward from the plan to the stack. This is why al-Kashi could treat them as a mathematical problem.',
      ], [
        ['How is a muqarnas vault built?', 'Small cells in tiers, each projecting beyond the one below', ['One large block, carved after it is set in place', 'Long beams, laid flat from one wall to the other'], 'The tiers make the stepped honeycomb shape.'],
        ['What tool lets a mason build one?', 'A drawn plan that shows each cell', ['A mould the size of the whole vault', 'A set of weights hung from the top'], 'The plan is the key to the three-dimensional form.'],
      ], 'ar-kashi'),
      T('Tiles and a surprise', [
        'Lu and Steinhardt studied the pattern at the Darb-i Imam shrine in Isfahan in 2007. They argued that its builders used a set of tile shapes to make a nearly perfect quasicrystal pattern, one that is ordered but does not repeat at regular steps.',
        'Their claim concerns this pattern, not every patterned wall. Scholars continue to discuss how the builders worked.',
      ], [
        ['What did the 2007 paper claim?', 'Builders used a tile set to make a nearly perfect quasicrystal pattern', ['Builders worked out the modern theory of quasicrystals in writing', 'Builders drew every line on the wall with a compass alone'], 'The claim is about one shrine.'],
      ], 'ar-girih'),
    ]),
    U('Parts of a mosque', [
      F('Which wall of a mosque faces Mecca?', 'Qibla wall', [36, 37, 39], 'ar-mosque'),
      F('Which niche in the qibla wall marks the direction of prayer?', 'Mihrab', [37, 38, 39], 'ar-mosque'),
      F('Which raised stair-pulpit is used for the Friday sermon?', 'Minbar', [36, 39, 38], 'ar-mosque'),
      F('Which open courtyard lies at the centre of many mosques?', 'Sahn', [36, 35, 39], 'ar-mosque'),
      F('Which tall tower is used to call people to prayer?', 'Minaret', [37, 38, 36], 'ar-mosque'),
      F('Which plan has a prayer hall with many columns in rows?', 'Hypostyle', [41, 42, 43], 'ar-mosque'),
      F('Which plan has four vaulted halls opening onto a courtyard?', 'Four-iwan', [40, 42, 43], 'ar-mosque'),
      F('Which plan does Sinan\'s Selimiye Mosque in Edirne follow?', 'Central dome', [41, 40, 43], 'ar-mosque'),
      F('Which early Ottoman plan, seen in Bursa, sets side rooms beside a domed hall?', 'T-plan', [40, 42, 41], 'ar-ottoman'),
      T('A plan that suits a purpose', [
        'A mosque needs space for a row of worshippers facing one direction. A hypostyle hall with columns gives a flexible floor that can be extended by adding bays. A central dome gives one large room with a clear view of the front.',
        'Plans differ with climate, materials and region, but the qibla wall, the mihrab and the courtyard recur.',
      ], [
        ['Why is a hypostyle hall easy to extend?', 'More bays of columns can be added', ['Its dome can be made wider', 'Its walls carry no weight'], 'Rows can grow outward.'],
        ['What features recur across mosque plans?', 'The qibla wall, mihrab and courtyard', ['One large dome and four minarets', 'Four iwans around a pool'], 'Plans vary but these parts keep returning.'],
      ], 'ar-mosque'),
    ]),
    U('Cooling without machines', [
      F('Which Persian word names a wind tower?', 'Badgir', [48, 49, 46], 'ar-wind'),
      F('Which word, used in Egypt, names a wind scoop on a roof?', 'Malqaf', [50, 45, 49], 'ar-wind'),
      T('A town of towers', [
        'Yazd stands in the dry middle of Iran. Hot days, cool nights and a steady breeze shaped its houses, and many have tall wind towers.',
      ], [
        ['Why do the towers rise above the roofs?', 'The wind is faster and less dusty higher up', ['The air is always warmer higher up', 'The sun heats the top of the tower less'], 'The opening catches the breeze and sends it down into the rooms.'],
      ], 'ar-wind'),
      F('Which conical building stored ice in Persia?', 'Yakhchal', [49, 45, 50], 'ar-wind'),
      F('Which underground channel carried water from foothills to dry plains?', 'Qanat', [48, 46, 45], 'ar-wind'),
      F('Which wooden lattice window gives shade, air and privacy?', 'Mashrabiya', [46, 27, 49], 'ar-wind'),
      S('How a wind tower cools a room', ['Wind strikes the tower opening', 'Air is guided down into the building', 'Warm air in the rooms rises and leaves', 'Cooler air replaces it'], 'In still air, hot air rising out of the tower can also draw cooler air in.', 'ar-wind'),
      T('A fountain in the courtyard', [
        'In a hot dry region a courtyard with a pool or fountain cools the air by evaporation. Water absorbs heat as it turns to vapour, so the air around it falls in temperature.',
        'A shaded courtyard, thick walls and narrow streets also keep heat out. Together they make a small climate system.',
      ], [
        ['Why does water cool the air in a courtyard?', 'Evaporation takes in heat', ['Water is always cold', 'It reflects the moon'], 'Evaporation uses heat from the air.'],
        ['What else keeps heat out?', 'Thick walls and shade', ['Large glass windows', 'Dark paint'], 'Mass delays heat and shade blocks the sun.'],
      ], 'ar-wind'),
    ]),
  ],
};
