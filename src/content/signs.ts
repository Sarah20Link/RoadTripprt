/** Sign school: real US road signs, drawn in art/RoadSign.tsx. */
export type RoadSignId =
  | 'stop' | 'yield' | 'slippery' | 'merge' | 'winding' | 'hill' | 'twoway' | 'roundabout' | 'signal' | 'laneends' | 'rail' | 'nouturn' | 'noleft' | 'noentry' | 'noparking'
  | 'hospital' | 'lodging' | 'camping' | 'food' | 'gas' | 'walkers' | 'school' | 'deer' | 'deadend' | 'clearance' | 'divided' | 'keepright' | 'bike' | 'turn' | 'speed' | 'airport' | 'picnic';
export type RoadSign = { id: RoadSignId; a: string; x: [string, string, string]; fact: string };

const rows: [RoadSignId, string, [string, string, string], string][] = [
  ['stop', 'Stop completely', ['Slow down a little', 'Honk first', 'Road ends'], 'It is the only road sign with eight sides, so you can tell it from behind or under snow.'],
  ['yield', 'Let other traffic go first', ['Stop for one minute', 'Speed up', 'Turn around'], 'Yield signs were yellow until 1971.'],
  ['slippery', 'Slippery when wet', ['Curvy road for a mile', 'Drunk driver ahead', 'Race track'], 'The road is slickest in the first few minutes of rain, when water lifts the oil.'],
  ['merge', 'Traffic is merging', ['One-way street', 'Road splits in two', 'Passing lane'], 'Cars will be joining from the side. Leave them a gap.'],
  ['winding', 'Winding road', ['River ahead', 'Snakes crossing', 'Slippery road'], 'It means three or more curves are coming up.'],
  ['hill', 'Steep hill', ['Truck stop', 'Loading zone', 'Trucks only'], 'Truck drivers shift to a low gear here so their brakes do not overheat.'],
  ['twoway', 'Two-way traffic', ['Elevator ahead', 'Two lanes your way', 'Pass on either side'], 'After this sign, someone may be coming toward you.'],
  ['roundabout', 'Roundabout', ['Recycling center', 'U-turn allowed', 'Dizzy drivers'], 'In the US you always go around it to the right, counterclockwise.'],
  ['signal', 'Traffic light ahead', ['Traffic light is broken', 'Train crossing', 'Parking garage'], 'You see it where a hill or a curve hides the light.'],
  ['laneends', 'A lane is ending', ['Road gets wider', 'Two roads cross', 'Bridge ahead'], 'Time to move over and take turns.'],
  ['rail', 'Railroad crossing ahead', ['Rest stop ahead', 'Do not enter', 'Radio station'], 'A train can take more than a mile to stop, so it always goes first.'],
  ['nouturn', 'No U-turns', ['No turning left', 'Hook for towing', 'No curvy roads'], 'A red circle with a line through it means you may not do this.'],
  ['noleft', 'No left turn', ['Left turn only', 'No right turn', 'Road closed'], 'Some delivery companies plan routes with almost no left turns to save fuel.'],
  ['noentry', 'Do not enter', ['Stop and wait', 'Road work', 'Minus one lane'], 'You would be driving straight at the traffic coming out.'],
  ['noparking', 'No parking', ['Parking garage', 'No passing', 'Pay to park'], 'Red letters on signs like these tell you what you may not do.'],
  ['hospital', 'Hospital', ['Hotel', 'Helicopter pad', 'Highway'], 'Blue signs point to services you might need.'],
  ['lodging', 'A place to sleep', ['Hospital', 'Furniture store', 'Rest stop'], 'There is a hotel or motel at this exit.'],
  ['camping', 'Camping', ['Pyramid', 'Playground', 'Circus'], 'Look for a spot before it gets dark.'],
  ['food', 'Food', ['Knife shop', 'Picnic area', 'Grocery store only'], 'Someone in the back seat has already seen it.'],
  ['gas', 'Gas station', ['Car wash', 'Electric cars only', 'Phone booth'], 'Out West, the next one can be over 100 miles away.'],
  ['walkers', 'People crossing', ['Hiking trail', 'Running race', 'No walking'], 'Slow down and be ready to stop.'],
  ['school', 'School zone', ['Library', 'Two people carpool', 'Playground closed'], 'The five-sided shape is only used for schools.'],
  ['deer', 'Deer may cross', ['Zoo ahead', 'Hunting store', 'Reindeer farm'], 'Deer are most active at dawn and dusk, and where there is one there are often more.'],
  ['deadend', 'The road stops ahead', ['Cemetery', 'Bridge is out', 'Quiet neighborhood'], 'You will have to turn around and come back.'],
  ['clearance', 'Low bridge or tunnel', ['Tall people crossing', 'Speed limit', 'Narrow road'], 'Taller trucks have to find another way. Remember the bikes on your roof.'],
  ['divided', 'Divided highway begins', ['Island ahead', 'Traffic circle', 'Two bridges'], 'A strip in the middle will keep the two directions apart.'],
  ['keepright', 'Keep right', ['Exit now', 'One way', 'Sharp turn'], 'There is something in the middle of the road, and you go around it on the right.'],
  ['bike', 'Bicycles on the road', ['Bike shop', 'No bicycles', 'Motorcycle parking'], 'Give them at least three feet of space.'],
  ['turn', 'Sharp turn to the right', ['Right turn only', 'Exit on the right', 'Road closed'], 'Diamonds warn you. This one says slow down before you turn the wheel.'],
  ['speed', 'The fastest you may drive', ['Route number', 'Miles to the next town', 'The slowest you may drive'], 'The highest speed limit in the US is 85, on a toll road in Texas.'],
  ['airport', 'Airport', ['Low-flying birds', 'Windy area', 'Plane museum'], 'Leave early. Someone always forgets something.'],
  ['picnic', 'Picnic area', ['Table store', 'Sawmill', 'Campfire'], 'The best place for the sandwiches that survived the cooler.'],
];
export const roadSigns: RoadSign[] = rows.map(([id, a, x, fact]) => ({ id, a, x, fact }));
