const mongoose = require('mongoose');
const Restaurant = require('./models/restaurantModel');

async function checkRestaurantStatus() {
  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/wheels_on_meals');
    console.log('Connected to MongoDB');
    
    // Find Doc Pizza Corner restaurant
    const docPizza = await Restaurant.findOne({ restaurantName: /doc pizza/i });
    if (docPizza) {
      console.log('Doc Pizza Corner found:');
      console.log('Name:', docPizza.restaurantName);
      console.log('Approval Status:', docPizza.approvalStatus);
      console.log('Created:', docPizza.createdAt);
      console.log('Approved By:', docPizza.approvedBy);
      console.log('Approved At:', docPizza.approvedAt);
    } else {
      console.log('Doc Pizza Corner not found');
    }
    
    // Check all restaurants and their status
    const allRestaurants = await Restaurant.find({});
    console.log('\nAll restaurants:');
    allRestaurants.forEach(r => {
      console.log(`- ${r.restaurantName}: ${r.approvalStatus}`);
    });
    
    // Test the getAllRestaurants query
    console.log('\nTesting getAllRestaurants query (approved only):');
    const approvedRestaurants = await Restaurant.find({approvalStatus: "approved"});
    approvedRestaurants.forEach(r => {
      console.log(`✓ ${r.restaurantName}: ${r.approvalStatus}`);
    });
    
    mongoose.connection.close();
  } catch (error) {
    console.error('Error:', error);
  }
}

checkRestaurantStatus();
