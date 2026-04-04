import { supabase } from '../supabaseClient';

/**
 * Request a password reset email for the given email address.
 * @param email The email address to send the reset link to.
 * @returns {Promise<{ error: Error | null }>} 
 */
export const requestPasswordReset = async (email) => {
  const { error } = await supabase.auth.api.resetPasswordForEmail(email);
  if (error) {
    throw new Error(`Error requesting password reset: ${error.message}`);
  }
  return { error: null };
};

/**
 * Confirm the password reset with the new password.
 * @param accessToken The access token from the reset email.
 * @param newPassword The new password for the user.
 * @returns {Promise<{ error: Error | null }>} 
 */
export const confirmPasswordReset = async (accessToken, newPassword) => {
  const { error } = await supabase.auth.api.updateUser(accessToken, { password: newPassword });
  if (error) {
    throw new Error(`Error confirming password reset: ${error.message}`);
  }
  return { error: null };
};

// Export the functions to use in your components.
export const PasswordResetService = {
  requestPasswordReset,
  confirmPasswordReset,
};
