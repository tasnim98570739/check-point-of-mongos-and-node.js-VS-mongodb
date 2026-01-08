// 1. LOAD REQUIRED PACKAGES
const mongoose = require('mongoose');
require('dotenv').config(); // This loads the .env file

// 2. CONNECT TO DATABASE
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

// Check if connection is successful
mongoose.connection.on('connected', () => {
  console.log('✅ Connected to MongoDB!');
});
mongoose.connection.on('error', (err) => {
  console.log('❌ Connection error:', err);
});

// 3. CREATE PERSON SCHEMA (like a blueprint)
const personSchema = new mongoose.Schema({
  name: { type: String, required: true }, // Must have a name
  age: { type: Number },
  favoriteFoods: { type: [String] } // Array of strings
});

// 4. CREATE PERSON MODEL (like a factory)
const Person = mongoose.model('Person', personSchema);

// ============================================
// 5. ALL THE FUNCTIONS WE NEED TO CREATE
// ============================================
// FUNCTION 1: Create and save one person
async function createAndSavePerson() {
  try {
    // Create a new person
    const person = new Person({
      name: "Alice",
      age: 25,
      favoriteFoods: ["pizza", "ice cream"]
    });
    
    // Save to database
    const savedPerson = await person.save();
    console.log('✅ Person saved:', savedPerson);
    return savedPerson;
  } catch (error) {
    console.log('❌ Error:', error);
  }
  }

// FUNCTION 2: Create many people at once
async function createManyPeople() {
  try {
    const peopleArray = [
      { name: "Bob", age: 30, favoriteFoods: ["burger", "fries"] },
      { name: "Charlie", age: 35, favoriteFoods: ["sushi", "pasta"] },
      { name: "Mary", age: 28, favoriteFoods: ["salad", "burrito"] },
      { name: "Mary", age: 32, favoriteFoods: ["tacos", "burrito"] }
    ];
    
    const createdPeople = await Person.create(peopleArray);
    console.log('✅ Created', createdPeople.length, 'people');
    return createdPeople;
  } catch (error) {
    console.log('❌ Error:', error);
    }
}

// FUNCTION 3: Find people by name
async function findPeopleByName(nameToFind) {
  try {
    const people = await Person.find({ name: nameToFind });
    console.log(`✅ Found ${people.length} people named ${nameToFind}`);
    return people;
  } catch (error) {
    console.log('❌ Error:', error);
  }
}

// FUNCTION 4: Find one person who likes certain food
async function findOneByFood(foodToFind) {
  try {
    const person = await Person.findOne({ favoriteFoods: foodToFind });
     console.log(`✅ Found person who likes ${foodToFind}:`, person.name);
    return person;
  } catch (error) {
    console.log('❌ Error:', error);
  }
}

// FUNCTION 5: Find person by ID
async function findPersonById(idToFind) {
  try {
    const person = await Person.findById(idToFind);
    console.log(`✅ Found person with ID ${idToFind}:`, person.name);
    return person;
  } catch (error) {
    console.log('❌ Error:', error);
  }
  }

// FUNCTION 6: Find, edit, then save
async function findEditThenSave(personId) {
  try {
    // Step 1: Find the person
    const person = await Person.findById(personId);
    
    // Step 2: Add hamburger to their favorite foods
    person.favoriteFoods.push("hamburger");
    
    // Step 3: Save the changes
    const updatedPerson = await person.save();
    console.log('✅ Updated person:', updatedPerson.name);
    console.log('   New favorite foods:', updatedPerson.favoriteFoods);
    return updatedPerson;
  } catch (error) {
    console.log('❌ Error:', error);
  }
}

// FUNCTION 7: Find and update in one step
async function findAndUpdate(personName) {
  try {
    const updatedPerson = await Person.findOneAndUpdate(
      { name: personName }, // Find by name
      { age: 20 }, // Set age to 20
      { new: true } // Return the updated document
    );
    console.log(`✅ Updated ${personName}'s age to 20`);
    return updatedPerson;
  } catch (error) {
    console.log('❌ Error:', error);
  }
}

// FUNCTION 8: Remove by ID
async function removeById(personId) {
  try {
    const removedPerson = await Person.findByIdAndRemove(personId);
    console.log('✅ Removed person:', removedPerson.name);
    return removedPerson;
  } catch (error) {
    console.log('❌ Error:', error);
  }
}

// FUNCTION 9: Remove all people named Mary
async function removeManyPeople() {
  try {
    const result = await Person.deleteMany({ name: "Mary" });
    console.log(`✅ Removed ${result.deletedCount} people named Mary`);
    return result;
  } catch (error) {
    console.log('❌ Error:', error);
  }
}

// FUNCTION 10: Chain query - find burrito lovers
async function queryChain() {
  try {
    const results = await Person.find({ favoriteFoods: "burrito" })
      .sort({ name: 1 }) // Sort A-Z
      .limit(2) // Only get 2 results
      .select('-age') // Don't show age field
      .exec(); // Execute the query
    
    console.log('✅ Found burrito lovers:');
    results.forEach(person => {
      console.log(`   - ${person.name}`);
    });
    return results;
  } catch (error) {
    console.log('❌ Error:', error);
  }
}

// ============================================
// 6. TEST ALL FUNCTIONS
// ============================================

async function runAllTests() {
  console.log('\n🚀 STARTING TESTS\n');
  
  // Test 1: Create and save one person
  console.log('1. Creating one person...');
  const alice = await createAndSavePerson();
  
  // Test 2: Create many people
  console.log('\n2. Creating many people...');
  const manyPeople = await createManyPeople();
  
  // Test 3: Find people by name
  console.log('\n3. Finding people named Mary...');
  const marys = await findPeopleByName("Mary");
  
  // Test 4: Find person who likes certain food
  console.log('\n4. Finding person who likes burrito...');
  const burritoLover = await findOneByFood("burrito");
  
  if (marys && marys.length > 0) {
    // Test 5: Find by ID (using first Mary's ID)
    console.log('\n5. Finding person by ID...');
    await findPersonById(marys[0]._id);
    
    // Test 6: Find, edit, then save
    console.log('\n6. Find, edit, then save...');
    await findEditThenSave(marys[0]._id);
  }
  
  // Test 7: Find and update
  console.log('\n7. Find and update (set age to 20)...');
  await findAndUpdate("Bob");
  
  // Test 8: Remove by ID (if we have someone to remove)
  if (manyPeople && manyPeople.length > 0) {
    console.log('\n8. Removing person by ID...');
    await removeById(manyPeople[0]._id);
  }
  
  // Test 9: Remove many people
  console.log('\n9. Removing all people named Mary...');
  await removeManyPeople();
  
  // Test 10: Chain query
  console.log('\n10. Chain query - find burrito lovers...');
  await queryChain();
  
  console.log('\n🎉 ALL TESTS COMPLETE!');
  
  // Close database connection
  mongoose.disconnect();
  console.log('🔌 Database connection closed');
}
runAllTests();
