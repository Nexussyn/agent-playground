# Fix for Issue #1: Add JSDoc to userService

/**
 * User Service
 * Handles all user-related business logic and data operations.
 * @module services/userService
 */

/**
 * @typedef {Object} User
 * @property {string} id - Unique identifier for the user
 * @property {string} email - User's email address
 * @property {string} name - User's display name
 * @property {Date} createdAt - Timestamp when user was created
 * @property {Date} updatedAt - Timestamp when user was last updated
 */

/**
 * Creates a new user in the system.
 * @async
 * @param {Object} userData - The user data for creation
 * @param {string} userData.email - User's email address (must be unique)
 * @param {string} userData.name - User's display name
 * @param {string} [userData.password] - User's password (will be hashed)
 * @returns {Promise<User>} The newly created user object
 * @throws {Error} If email already exists or validation fails
 */
async function createUser(userData) {
  const { email, name, password } = userData;
  
  const existingUser = await findUserByEmail(email);
  if (existingUser) {
    throw new Error('User with this email already exists');
  }
  
  const hashedPassword = password ? await hashPassword(password) : null;
  
  const user = {
    id: generateId(),
    email,
    name,
    password: hashedPassword,
    createdAt: new Date(),
    updatedAt: new Date()
  };
  
  await saveUser(user);
  return sanitizeUser(user);
}

/**
 * Retrieves a user by their unique identifier.
 * @async
 * @param {string} id - The unique user identifier
 * @returns {Promise<User|null>} The user object if found, null otherwise
 */
async function getUserById(id) {
  const user = await findUserById(id);
  return user ? sanitizeUser(user) : null;
}

/**
 * Retrieves a user by their email address.
 * @async
 * @param {string} email - The user's email address
 * @returns {Promise<User|null>} The user object if found, null otherwise
 */
async function getUserByEmail(email) {
  const user = await findUserByEmail(email);
  return user ? sanitizeUser(user) : null;
}

/**
 * Updates an existing user's information.
 * @async
 * @param {string} id - The unique user identifier
 * @param {Object} updates - The fields to update
 * @param {string} [updates.name] - Updated display name
 * @param {string} [updates.email] - Updated email address
 * @returns {Promise<User>} The updated user object
 * @throws {Error} If user not found or email already taken by another user
 */
async function updateUser(id, updates) {
  const user = await findUserById(id);
  if (!user) {
    throw new Error('User not found');
  }
  
  if (updates.email && updates.email !== user.email) {
    const existingUser = await findUserByEmail(updates.email);
    if (existingUser) {
      throw new Error('Email already in use');
    }
  }
  
  const updatedUser = {
    ...user,
    ...updates,
    updatedAt: new Date()
  };
  
  await saveUser(updatedUser);
  return sanitizeUser(updatedUser);
}

/**
 * Deletes a user from the system.
 * @async
 * @param {string} id - The unique user identifier
 * @returns {Promise<boolean>} True if user was deleted successfully
 * @throws {Error} If user not found
 */
async function deleteUser(id) {
  const user = await findUserById(id);
  if (!user) {
    throw new Error('User not found');
  }
  
  await removeUser(id);
  return true;
}

/**
 * Retrieves all users with optional pagination.
 * @async
 * @param {Object} [options={}] - Pagination options
 * @param {number} [options.limit=10] - Maximum number of users to return
 * @param {number} [options.offset=0] - Number of users to skip
 * @returns {Promise<{users: User[], total: number}>} Paginated user list and total count
 */
async function getAllUsers(options = {}) {
  const { limit = 10, offset = 0 } = options;
  const { users, total } = await findAllUsers({ limit, offset });
  return {
    users: users.map(sanitizeUser),
    total
  };
}

/**
 * Removes sensitive fields from user object before returning.
 * @param {Object} user - The raw user object
 * @returns {User} User object without sensitive data (e.g., password)
 * @private
 */
function sanitizeUser(user) {
  const { password, ...safeUser } = user;
  return safeUser;
}

module.exports = {
  createUser,
  getUserById,
  getUserByEmail,
  updateUser,
  deleteUser,
  getAllUsers
};