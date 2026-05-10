async function trigger() {
  console.log('Triggering POST /api/log-meal with invalid JSON...');
  try {
    const response = await fetch('http://127.0.0.1:4000/api/log-meal', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"text": "bread", "userId": "test-user",}' // note the trailing comma
    });
    
    console.log(`Status: ${response.status}`);
    const data = await response.json();
    console.log('Response Data:', JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Fetch Error:', error);
  }
}

trigger();
