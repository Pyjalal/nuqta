import { F, S, T, U } from './lib.mjs';

export default {
  id: 'mechanics',
  title: 'Mechanics: Valves, Pumps and Clocks',
  titleAr: 'الميكانيكا',
  desc: 'The Banu Musa\'s valves, al-Jazari\'s pumps and water clocks, and the machine parts that still run the world.',
  order: 43,
  icon: 'gear',
  track: 'Golden Age',
  sources: [
    ['me-jazari', 'Wikipedia: The Book of Knowledge of Ingenious Mechanical Devices', 'https://en.wikipedia.org/wiki/Book_of_Knowledge_of_Ingenious_Mechanical_Devices'],
    ['me-banu', 'MacTutor: The Banu Musa brothers', 'https://mathshistory.st-andrews.ac.uk/Biographies/Banu_Musa/'],
    ['me-taqi', 'Wikipedia: Taqi al-Din Muhammad ibn Ma\'ruf', 'https://en.wikipedia.org/wiki/Taqi_al-Din_Muhammad_ibn_Ma%27ruf'],
    ['me-water', 'Wikipedia: Water clock', 'https://en.wikipedia.org/wiki/Water_clock'],
    ['me-siphon', 'Wikipedia: Siphon', 'https://en.wikipedia.org/wiki/Siphon'],
    ['me-bid', 'Wikipedia: Book of Ingenious Devices', 'https://en.wikipedia.org/wiki/Book_of_Ingenious_Devices'],
    ['me-khaz', 'Wikipedia: Al-Khazini', 'https://en.wikipedia.org/wiki/Al-Khazini'],
    ['me-crank', 'Wikipedia: Crank (mechanism)', 'https://en.wikipedia.org/wiki/Crank_(mechanism)'],
    ['me-jayrun', 'Wikipedia: Jayrun Water Clock', 'https://en.wikipedia.org/wiki/Jayrun_Water_Clock'],
  ],
  units: [
    U('Water, air and pressure', [
      F('Which bent tube, once filled, carries liquid over the rim of a vessel and drains it?', 'Siphon', [2, 4, 3], 'me-siphon'),
      F('Which part stops flow in one direction and lets it pass in the other?', 'Valve', [3, 4, 1], 'me-bid'),
      F('Which part rises with the water level and can shut an inlet?', 'Float', [2, 4, 36], 'me-bid'),
      F('Which tight-fitting part slides inside a cylinder to push water or air?', 'Piston', [3, 36, 35], 'me-jazari'),
      F('Which Greek engineer of Alexandria wrote the Pneumatica on air and water devices?', 'Hero', [6, 7, 27], 'me-bid'),
      F('Which Greek scholar of Byzantium also wrote on pneumatic devices?', 'Philo', [5, 7, 47], 'me-bid'),
      F('Which scholar of Merv wrote the Book of the Balance of Wisdom around 1121?', 'al-Khazini', [47, 27, 48], 'me-khaz'),
      S('How a siphon starts', ['Fill the tube with liquid', 'Close the ends and place one end in the full vessel', 'Lower the other end below the liquid surface', 'Open both ends so liquid flows over the bend'], 'Once started, the liquid column keeps flowing while the outlet is lower than the surface.', 'me-siphon'),
      T('Why a machine with no motor can still move water', [
        'A siphon needs no pump. Once the tube is full, the liquid keeps moving over the highest point as long as the outlet is lower than the surface in the vessel.',
        'Machine builders such as Hero and later the Banu Musa used such facts about weight and pressure to make devices that act by themselves.',
      ], [
        ['What keeps a siphon running?', 'The outlet is lower than the liquid surface', ['The outlet is higher than the surface', 'The tube is wider at the top'], 'The height difference drives the flow.'],
        ['What do the builders use to act without a motor?', 'Facts about weight and pressure', ['Springs wound up by hand', 'Heat from a hidden fire'], 'Understanding pressure lets a design do work on its own.'],
      ], 'me-siphon'),
    ]),
    U('The Banu Musa\'s book of devices', [
      T('A book of clever devices', [
        'Around 850 the Banu Musa described about a hundred devices: fountains, lamps and trick vessels. Many of them work without anyone touching them.',
      ], [
        ['What links most of these devices?', 'They control themselves with valves, floats and siphons', ['They are driven by steam engines', 'They are weapons for a siege'], 'The Arabic title is Kitab al-hiyal, the Book of Ingenious Devices.'],
      ], 'me-bid'),
      T('Before and after', [
        'The Banu Musa wrote their Book of Ingenious Devices around 850. Al-Jazari finished his own book in 1206.',
      ], [
        ['About how long was there between the two books?', '350 years', ['150 years', '550 years'], '1206 minus 850 is 356. Al-Jazari knew of earlier makers and built on their work.'],
      ], 'me-bid'),
      T('Where the work was done', [
        'The Banu Musa worked in the capital of the Abbasid caliphs, where books in Greek were being bought and translated.',
      ], [
        ['How did this place help engineers?', 'They could read earlier Greek work on air and water devices', ['They had the only river in the region', 'They were not allowed to build anything new'], 'The city was Baghdad. Engineers there read Hero and Philo, and went further.'],
      ], 'me-bid'),
      T('Why describe a hundred devices?', [
        'Many devices in the book are small changes on one idea: a different valve, a different float, a different result.',
      ], [
        ['What can a reader learn from many close variations?', 'Which part causes which effect', ['How to avoid using valves', 'That every device is the same'], 'Changing one part at a time shows what that part does.'],
      ], 'me-bid'),
      T('Standing on earlier books', [
        'The Banu Musa began from two Greek writers on air and water devices, Hero and Philo. Many other devices in their book seem to be their own.',
      ], [
        ['What is the fairest description of the book?', 'It builds on Greek work and adds much that is new', ['It is only a translation from Greek', 'It owes nothing to anyone'], 'Donald Hill wrote that the brothers went well beyond Hero and Philo.'],
      ], 'me-bid'),
      T('A caliph as guardian', [
        'When Musa ibn Shakir died, the caliph took charge of his three sons\' education in Baghdad.',
      ], [
        ['Which caliph was this?', 'Al-Ma\'mun', ['Harun al-Rashid', 'Al-Mansur'], 'Al-Ma\'mun later gave them work in his circle of scholars.'],
      ], 'me-banu'),
      T('The lamp that looks after itself', [
        'An oil lamp goes dim as its wick burns down and its oil sinks. The Banu Musa describe a lamp that pushes up its own wick and tops up its own oil.',
      ], [
        ['What makes such a lamp possible?', 'The falling oil level moves a part that sets off the change', ['The heat of the flame turns a small wheel', 'The wick is long enough to burn all night'], 'The change that causes the problem also starts the cure.'],
      ], 'me-bid'),
      T('One level, all day', [
        'A trough must stay full while animals drink from it. A float sits on the water and is joined to the valve that lets water in.',
      ], [
        ['The animals drink. What happens next?', 'The float sinks and the valve opens', ['The float rises and the valve opens', 'The float sinks and the valve closes'], 'When the level is back, the float rises and closes the valve again.'],
      ], 'me-bid'),
      T('A book to be copied', [
        'The book gives each device with a plain description of its parts and how they fit. Many of the devices are fountains and vessels that act automatically.',
        'A description such as this lets a craftsman make the device without the author in the room, which is why the book was copied again and again.',
      ], [
        ['Why was the book useful to craftsmen?', 'It describes parts and assembly clearly', ['It gives finished machines without parts', 'It tells stories about old inventors'], 'Clear description lets others repeat the work.'],
        ['What kind of devices are many of them?', 'Fountains and vessels that act automatically', ['Engines for attacking city walls', 'Clocks that are driven by weights'], 'Many use valves and siphons.'],
      ], 'me-bid'),
    ]),
    U('Feedback: valves that decide', [
      T('Watching its own result', [
        'A heater switches off when the room is warm and on when it is cold. Its result, the warmth, controls what it does next.',
      ], [
        ['What is this called?', 'Feedback', ['Friction', 'Leverage'], 'A float valve does the same with a water level.'],
      ], 'me-bid'),
      T('When to stop', [
        'A cistern fills after it has been emptied. A float inside is joined to the inlet valve.',
      ], [
        ['What would happen if the float were stuck at the bottom?', 'The inlet would stay open and the cistern would overflow', ['The inlet would never open', 'The water would stop at the right level'], 'A float at the bottom tells the valve that the cistern is empty.'],
      ], 'me-bid'),
      T('The same idea at home', [
        'Lift the lid of a toilet cistern and you may see a floating arm. It drops when you flush and rises as water comes in.',
      ], [
        ['What does the arm do when it reaches the top?', 'It shuts the inlet', ['It opens the inlet', 'It empties the cistern'], 'It is a float valve, the same idea the Banu Musa used.'],
      ], 'me-bid'),
      T('One way only', [
        'A pump lifts water up a pipe in strokes. Between strokes, the water would fall straight back.',
      ], [
        ['Which part prevents this?', 'A non-return valve', ['A longer handle', 'A wider pipe'], 'It opens when water pushes up and is pressed shut when water tries to go back.'],
      ], 'me-bid'),
      T('Why a cone?', [
        'The Banu Musa used cone-shaped plugs that sit in a matching cone-shaped hole.',
      ], [
        ['What happens to the seal when liquid pushes the cone into the hole?', 'It gets tighter', ['It gets looser', 'It does not change'], 'The harder the push, the closer the two surfaces sit. Later engineers used conical valves too.'],
      ], 'me-bid'),
      T('A sensor with no numbers', [
        'A float has no scale and no pointer. It only moves up and down.',
      ], [
        ['How does it "tell" a machine the water level?', 'Its height is the level, and it moves the valve directly', ['It sinks when the water is full and stops the flow', 'It grows heavier as the water rises around it'], 'The measuring part and the acting part are joined, so no one has to read anything.'],
      ], 'me-bid'),
      S('How a float valve keeps a level', ['The water level drops', 'The float sinks and opens the inlet', 'Water flows in and the level rises', 'The float rises and closes the inlet'], 'The level corrects itself, with no one watching it.', 'me-bid'),
      T('A thermostat before electricity', [
        'A device that senses a quantity and acts to keep it steady uses feedback. A float valve senses the water level and closes or opens an inlet. The Banu Musa describe such valves in their book.',
        'The same idea is in a boiler regulator, an oven thermostat and a cruise control. The sensor changes, the principle does not.',
      ], [
        ['What is the sensor in a float valve?', 'The float', ['The inlet', 'The vessel wall'], 'The float senses the level and moves the valve.'],
        ['What do an oven thermostat and a float valve share?', 'They sense a quantity and adjust to keep it steady', ['They run without taking any energy at all', 'They have to be reset by hand each time'], 'Feedback is the shared principle.'],
      ], 'me-bid'),
    ]),
    U('Al-Jazari\'s book', [
      F('Which engineer finished an illustrated book of 50 machines in 1206?', 'al-Jazari', [47, 48, 7], 'me-jazari'),
      T('Working for a court', [
        'Al-Jazari was chief engineer at a palace in Upper Mesopotamia. The ruler asked him to write his machines down.',
      ], [
        ['Which dynasty did he serve?', 'The Artuqids', ['The Umayyads', 'The Fatimids'], 'The Artuqids ruled around Diyar Bakr and Mardin. The Umayyads and Fatimids ruled elsewhere.'],
      ], 'me-jazari'),
      T('A lifetime in one book', [
        'Al-Jazari completed his book in 1206, after many years of building machines. It was finished near the end of his life.',
      ], [
        ['Why is a book by a working engineer valuable?', 'It records what worked in practice, with sizes and steps', ['It explains only the theory behind the machines', 'It proves that every machine in it was new'], 'He tells the reader how the parts were made and tested.'],
      ], 'me-jazari'),
      T('Fifty machines', [
        'Al-Jazari\'s book describes 50 machines, each with drawings and steps. A drawing shows the whole machine, and separate drawings show single parts.',
      ], [
        ['Why draw the parts separately?', 'A maker can see shapes that the full drawing hides', ['To fill more pages', 'So that the machine cannot be copied'], 'Workshop drawings still do this today.'],
      ], 'me-jazari'),
      T('Sorting by purpose', [
        'Al-Jazari put his machines into six groups. There are clocks, vessels, devices for washing, fountains, water-raising machines, and a last group of mixed devices.',
      ], [
        ['What is he sorting by?', 'What the machine is for', ['How much it costs', 'The year it was built'], 'A reader who needs to raise water can go straight to that group.'],
      ], 'me-jazari'),
      T('Lifting water', [
        'A field lies above the river that should water it. Al-Jazari describes five machines for this problem.',
      ], [
        ['What must every such machine do?', 'Use a source of power to raise water against gravity', ['Make water flow uphill without power', 'Turn river water into rain'], 'Animals or a flowing river supplied the power.'],
      ], 'me-jazari'),
      T('Two jobs in one machine', [
        'Al-Jazari\'s largest devices mark the passing hours with moving parts, such as doors that open one by one.',
      ], [
        ['What must keep an even pace inside?', 'The flow of water', ['The number of doors', 'The colour of the water'], 'If the flow is steady, the parts move at equal times.'],
      ], 'me-jazari'),
      T('A craftsman writes down his craft', [
        'Al-Jazari says in his book that he worked for the rulers of Diyar Bakr for many years and wrote down what he had learned. He gives measurements, materials and the order in which parts are made.',
        'He also describes how to test a device. The book is a manual for a workshop, not only a description for readers.',
      ], [
        ['What kind of book is it?', 'A manual that a workshop can follow', ['A history of famous inventors', 'A price list for buying machines'], 'It gives measurements and the order of work.'],
        ['Why describe how to test a device?', 'So the maker knows whether it works as designed', ['So the buyer can guess how it was made', 'So the maker can leave out the drawings'], 'Testing is how a design is accepted or fixed.'],
      ], 'me-jazari'),
    ]),
    U('Pumps and cranks', [
      F('Which pair of linked parts turns a full rotation into a smooth back-and-forth stroke?', 'Crank and connecting rod', [39, 4, 2], 'me-crank'),
      F('Which specially shaped piece on a turning axle pushes a rod up at a chosen moment?', 'Cam', [39, 4, 35], 'me-jazari'),
      T('Work in both directions', [
        'A simple pump moves water only when the piston goes one way. Al-Jazari\'s pump has two pistons facing opposite ways on one moving rod.',
      ], [
        ['What is the gain?', 'One side pushes water while the other side draws it in', ['Both sides push water at the same moment', 'Both sides rest at the same moment'], 'Water leaves on both halves of the stroke, so the flow is steadier.'],
      ], 'me-jazari'),
      T('From round to straight', [
        'A wheel turns round and round. A piston must slide in and out of its cylinder.',
      ], [
        ['What does the pump need between the two?', 'A linkage that changes turning into sliding', ['A larger wheel that turns more slowly', 'A tank that is higher than the river'], 'A crank with a connecting rod is one such linkage.'],
      ], 'me-jazari'),
      F('Which wheel with teeth passes motion to another wheel?', 'Gear', [36, 35, 4], 'me-jazari'),
      T('Two valves, two jobs', [
        'A piston pump has one valve where water comes in and one where it leaves.',
      ], [
        ['The piston pushes water out. Which valve must be shut?', 'The inlet valve', ['The outlet valve', 'Both valves'], 'If the inlet stayed open, the water would go back into the well.'],
      ], 'me-jazari'),
      T('Power from the river itself', [
        'One of al-Jazari\'s pumps stands over a flowing river. A wheel dips into the current.',
      ], [
        ['What drives the pump?', 'The river turning the wheel', ['A person pulling a rope', 'Steam from a fire'], 'The river gives the power to lift some of its own water.'],
      ], 'me-jazari'),
      S('One cycle of a piston pump', ['The piston is drawn back and the inlet valve opens', 'Water enters the cylinder', 'The piston is pushed forward and the inlet valve shuts', 'The outlet valve opens and water is forced out'], 'The two valves make the water move one way only.', 'me-jazari'),
      T('The crank and the history of the engine', [
        'The crank-and-connecting-rod arrangement changes rotation to straight-line motion. A sawmill carved in stone at Hierapolis shows one already in the 3rd century. Al-Jazari used it in two of his water-raising machines, and his book explains how it works.',
        'The same arrangement sits inside a car engine in reverse: straight pistons drive a rotating crankshaft. A small piece of design can have a very long life.',
      ], [
        ['What does a crank and connecting rod do?', 'Converts rotation to back-and-forth motion', ['Stores turning motion for later use', 'Makes a wheel turn at a steady speed'], 'In a pump the wheel turns and the piston slides.'],
        ['What is the arrangement in a car engine?', 'The same linkage working in reverse', ['A cam pressing on a spring', 'A siphon filled with fuel'], 'Pistons push and the crankshaft turns.'],
      ], 'me-crank'),
    ]),
    U('Clocks driven by water', [
      T('Time as water', [
        'In one kind of water clock, water drips into a vessel with marks on its side. In another, it drips out.',
      ], [
        ['What does the clock really measure?', 'How much water has moved', ['How warm the water is', 'How heavy the vessel was when empty'], 'If the flow is steady, equal amounts of water mean equal times.'],
      ], 'me-water'),
      T('What must stay the same', [
        'A water clock has no control on its flow. In the first hour the water falls by ten marks. In the last hour it falls by only six.',
      ], [
        ['What went wrong?', 'The flow slowed as the level dropped', ['The last hour was shorter', 'The water became warmer'], 'A clock needs a steady flow, so the level above the outlet has to be kept steady.'],
      ], 'me-water'),
      T('Pressure and depth', [
        'Make two holes in a tall can of water, one near the top and one near the bottom.',
      ], [
        ['From which hole does the water shoot out faster?', 'The bottom one', ['The top one', 'Both the same'], 'Deeper water has more weight above it, so more pressure. A full tank flows faster for the same reason.'],
      ], 'me-water'),
      F('Which engineer of Damascus described a clock at the Jayrun gate in 1203?', 'Ridwan ibn al-Sa\'ati', [27, 48, 7], 'me-jayrun'),
      F('Which Ottoman scholar described a steam-driven spit in 1551?', 'Taqi al-Din', [27, 47, 7], 'me-taqi'),
      T('The castle clock', [
        'Al-Jazari\'s castle clock was over three metres high. It showed the zodiac and the paths of the sun and moon, and doors opened to mark each hour. It could be reset each day.',
      ], [
        ['Why reset it each day?', 'Daytime was split into twelve hours, and days change in length', ['Water flows more slowly in the light than in the dark', 'The clock had no marks for the hours of the night'], 'A summer daytime hour was longer than a winter one.'],
      ], 'me-jazari'),
      T('The problem every water clock has', [
        'Water leaves a full tank faster than a nearly empty one, so a plain tank would make the hours run faster at first and slower later.',
        'Clockmakers answered with a float valve that keeps the tank at one level, and with a regulated outflow. Al-Jazari\'s clocks use floats and sinking bowls to control the flow.',
      ], [
        ['Why does a plain tank make a poor clock?', 'It empties faster when full and slower when low', ['It empties more slowly when it is full', 'It loses most of its water to the air'], 'The pressure at the outlet falls as the water level falls.'],
        ['How do clockmakers fix this?', 'Keep the water level constant with a float valve', ['Add more water by hand every minute', 'Use a larger window'], 'A constant level gives a constant flow.'],
      ], 'me-water'),
      T('Steam and a spit', [
        'In 1551 Taqi al-Din described a device in which a jet of steam turned a wheel that rotated a roasting spit. Hero of Alexandria had spun a ball with steam long before. Here the steam turns something useful.',
        'It was a demonstration, not an engine that drove factories. Its importance is that someone saw that moving steam can turn a wheel.',
      ], [
        ['What did steam do in Taqi al-Din\'s device?', 'It turned a wheel that rotated a spit', ['It lifted a weight that pulled a rope', 'It pushed a piston that pumped water'], 'The jet strikes the blades of a wheel.'],
        ['How should we describe its importance?', 'An early demonstration of steam doing work', ['The first engine used in a factory', 'The first time anyone boiled water for power'], 'It was a small device that showed a principle.'],
      ], 'me-taqi'),
    ]),
  ],
};
