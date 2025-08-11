// MongoDB initialization script
// This script runs when MongoDB container starts for the first time

db = db.getSiblingDB('website-generator');

// Create a user for the website-generator database
db.createUser({
  user: 'app_user',
  pwd: 'app_password123',
  roles: [
    {
      role: 'readWrite',
      db: 'website-generator'
    }
  ]
});

// Create indexes for better performance
db.websites.createIndex({ "createdAt": -1 });
db.websites.createIndex({ "status": 1 });
db.sections.createIndex({ "websiteId": 1, "order": 1 });
db.sections.createIndex({ "type": 1 });

print('✅ MongoDB initialized successfully for website-generator database');