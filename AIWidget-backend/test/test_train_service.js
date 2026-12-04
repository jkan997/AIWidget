const { TrainService } = require('./TrainService');

async function test() {
  const trainService = new TrainService();

  console.log('--- 1. Testing getStations() ---');
  const stations = trainService.getStations();
  console.log(`Loaded ${stations.length} stations.`);
  if (stations.length === 0) throw new Error('No stations loaded');
  console.log('Sample station:', stations[0]);

  console.log('\n--- 2. Testing getClosestStation() ---');
  // Coordinates near Gdynia Główna: 54.5189, 18.5305
  const closest = trainService.getClosestStation(54.5189, 18.5305);
  console.log('Closest to [54.5189, 18.5305]:', closest);
  if (!closest || !closest.name) throw new Error('Closest station failed');

  console.log('\n--- 3. Testing getDirectDestinations() ---');
  const direct = await trainService.getDirectDestinations('Gdynia Główna');
  console.log(`Direct destinations for Gdynia Główna:`, direct.direct_destinations ? direct.direct_destinations.slice(0, 5) : direct);
  if (!direct || !direct.direct_destinations || direct.direct_destinations.length === 0) {
    throw new Error('Direct destinations returned empty');
  }

  console.log('\n--- 4. Testing getTrainConnection() ---');
  // From Gdynia (54.5189, 18.5305) to Gdańsk Główny (54.3520, 18.6466)
  const connection = await trainService.getTrainConnection(54.5189, 18.5305, 54.3520, 18.6466);
  console.log('Connection search result:');
  console.log('Request:', connection.request);
  console.log('Polregio Search ID:', connection['polregio-search-id']);
  console.log(`Routes found: ${connection.routes ? connection.routes.length : 0}`);
  if (connection.routes && connection.routes.length > 0) {
    console.log('First route summary:', {
      name: connection.routes[0].name,
      depTime: connection.routes[0].depTime,
      arrTime: connection.routes[0].arrTime,
      duration: connection.routes[0].duration,
      segments: connection.routes[0].segments.length
    });
    if (connection.routes[0].segments.length > 0) {
      console.log('First segment:', connection.routes[0].segments[0]);
    }
  }

  console.log('\nALL TESTS PASSED SUCCESSFULLY!');
}

test().catch(err => {
  console.error('Test failed:', err);
  process.exit(1);
});
