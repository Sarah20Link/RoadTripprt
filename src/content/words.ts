/** Motel mix-up: the answer in capitals, and the clue painted under the sign. */
export type Word = { id: string; a: string; clue: string; kid?: boolean };
const rows: [string, string][] = [
  ['VACANCY', 'What a tired driver hopes the sign says'], ['HIGHWAY', 'You are on one'], ['DINER', 'Pie, coffee, a booth by the window'], ['CANYON', 'A very grand hole'],
  ['SUNSET', 'Best seen through the windshield'], ['PICNIC', 'Lunch, but on a blanket'], ['TUNNEL', 'Straight through the mountain'], ['BRIDGE', 'It gets you over the river'],
  ['SUITCASE', 'Sit on it to close it'], ['POSTCARD', 'Wish you were here'], ['PANCAKE', 'Comes in a stack'], ['CACTUS', 'Do not hug it'],
  ['TRAILER', 'It follows you everywhere'], ['COMPASS', 'It always knows where north is'], ['CAMPFIRE', 'Marshmallows required'], ['DETOUR', 'Not the way you planned'],
  ['HOTEL', 'Tiny soaps live here'], ['TICKET', 'You need one, or you get one'], ['DESERT', 'Hot, dry and missing an S'], ['MOUNTAIN', 'Your ears may pop'],
  ['BACKPACK', 'Luggage with straps'], ['AIRPORT', 'Shoes off, laptops out'], ['WAFFLE', 'Syrup collects in the squares'], ['CARAVAN', 'A bedroom on wheels'],
  ['LAGOON', 'Calm blue water'], ['PASSPORT', 'The photo is always bad'], ['SEATBELT', 'Click'], ['MILKSHAKE', 'Two straws, please'],
  ['HARBOR', 'Where the boats park'], ['GLACIER', 'A river in slow motion'], ['PRAIRIE', 'Grass all the way to the sky'], ['ORCHARD', 'Pick your own'],
  ['FERRY', 'Your car goes on a boat'], ['LIGHTHOUSE', 'Ships look out for it'], ['VOLCANO', 'A mountain with a temper'], ['JUNCTION', 'Decisions, decisions'],
  ['LUGGAGE', 'It never fits the first time'], ['SCENERY', 'Look up from your phone'], ['BILLBOARD', 'The biggest page on the road'], ['MOTORCYCLE', 'Two wheels and a lot of noise'],
  ['ROCKSLIDE', 'Watch for it below the cliffs'], ['SNACKS', 'Gone before the first exit'], ['TOLLBOOTH', 'Stop and pay'], ['WINDMILL', 'It turns when the breeze does'],
  ['BINOCULARS', 'Makes far away look close'], ['PLAYLIST', 'Someone always skips a song'], ['HORIZON', 'You can never drive to it'], ['SADDLE', 'A seat for a horse'],
  ['GRANOLA', 'Crunchy trail breakfast'], ['CAVERN', 'Bats love it in here'], ['CREEK', 'Smaller than a river'], ['WATERFALL', 'A river that jumped'],
  ['BUFFALO', 'Big, shaggy and in no hurry'], ['COWBOY', 'Boots, hat and a horse'], ['RAINBOW', 'After the storm'], ['SOUVENIR', 'The magnet you buy on day one'],
  ['LEMONADE', 'Sold at a stand by the road'], ['HAMMOCK', 'A bed between two trees'], ['RACCOON', 'It wants your picnic'], ['PARADE', 'Marching bands and floats'],
  ['WAGON', 'How pioneers traveled'], ['ISLAND', 'Water on every side'], ['KAYAK', 'It reads the same both ways'], ['TORNADO', 'It took Dorothy to Oz'],
  ['ARCADE', 'Bring all your quarters'], ['MARSHMALLOW', 'Toast it, do not burn it'], ['SUNGLASSES', 'For when the road is bright'], ['FLASHLIGHT', 'You need it to find the tent'],
  ['SANDWICH', 'Best eaten at a rest stop'], ['CARAMEL', 'Sticky, golden and sweet'], ['GEYSER', 'Old Faithful is one'], ['MOCCASIN', 'A soft leather shoe'],
];

/** For little ones. */
const easy: [string, string][] = [
  ['CAR', 'You are sitting in one'], ['COW', 'It says moo'], ['SUN', 'It is big, bright and hot'], ['BUS', 'It takes kids to school'],
  ['TREE', 'It has leaves'], ['FROG', 'It says ribbit'], ['DUCK', 'It says quack'], ['STAR', 'It twinkles at night'],
  ['BEAR', 'It sleeps all winter'], ['MOON', 'Look up at night'], ['MAP', 'It shows you the way'], ['BOAT', 'It floats'],
  ['FISH', 'It swims'], ['ROAD', 'Cars drive on it'], ['CAKE', 'It has candles on your birthday'], ['LION', 'It roars'],
  ['HAT', 'It goes on your head'], ['BIRD', 'It sings in a tree'], ['SNOW', 'White and cold'], ['TENT', 'You sleep in it at camp'],
];
export const words: Word[] = [
  ...rows.map(([a, clue], i) => ({ id: `wo${i + 1}`, a, clue })),
  ...easy.map(([a, clue], i) => ({ id: `wo${901 + i}`, a, clue, kid: true })),
];
