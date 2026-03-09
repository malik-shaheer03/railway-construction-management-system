// Simple test for Railway MySQL connection
const mysql = require('mysql2');

console.log('🔍 Testing NEW Railway MySQL Connection...\n');

const config = {
  host: 'hopper.proxy.rlwy.net',
  user: 'root',
  password: 'KHoeSppmEKcHgeUcfiiRjWqLymDvLuZG',
  database: 'railway',
  port: 27714,
  connectTimeout: 30000 // 30 seconds timeout
};

console.log('Connection Configuration:');
console.log('Host:', config.host);
console.log('Port:', config.port);
console.log('Database:', config.database);
console.log('\n⏳ Attempting connection...\n');

const connection = mysql.createConnection(config);

connection.connect((err) => {
  if (err) {
    console.error('❌ CONNECTION FAILED!\n');
    console.error('Error Code:', err.code);
    console.error('Error Message:', err.message);
    process.exit(1);
  }

  console.log('✅ CONNECTION SUCCESSFUL!\n');
  
  // Test query
  connection.query('SELECT 1 + 1 AS result', (error, results) => {
    if (error) {
      console.error('❌ Query failed:', error.message);
      connection.end();
      process.exit(1);
    }
    
    console.log('✅ Database is working! Test query result:', results[0].result);
    
    // List tables
    connection.query('SHOW TABLES', (error, results) => {
      if (error) {
        console.error('❌ Could not list tables:', error.message);
      } else {
        console.log('\n📊 Tables in database:');
        if (results.length === 0) {
          console.log('  (No tables found - database is empty)');
        } else {
          results.forEach((row) => {
            console.log('  -', Object.values(row)[0]);
          });
        }
      }
      
      connection.end();
      console.log('\n✅ Connection test completed successfully!');
      console.log('🎉 Your NEW Railway database is working fine!');
      console.log('\n💡 The backend server should now work correctly.');
    });
  });
});

connection.on('error', (err) => {
  console.error('\n❌ Connection Error Event:', err.code, err.message);
});
