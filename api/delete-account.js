module.exports = async function deleteAccountHandler(request, response) {
  response.setHeader("Cache-Control", "no-store");
  if (request.method !== "POST") return response.status(405).json({ error: "Use POST to delete an account." });
  const supabaseUrl = process.env.SUPABASE_URL;
  const anonKey = process.env.SUPABASE_ANON_KEY;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !anonKey || !serviceRoleKey) return response.status(503).json({ error: "Account deletion is not configured yet." });
  const authorization = request.headers.authorization || "";
  const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  if (!token) return response.status(401).json({ error: "Sign in to delete your account." });
  try {
    const authResponse = await fetch(`${supabaseUrl}/auth/v1/user`, { headers: { apikey: anonKey, Authorization: `Bearer ${token}` } });
    if (!authResponse.ok) return response.status(401).json({ error: "Your session has expired. Sign in again." });
    const user = await authResponse.json();
    const deleteResponse = await fetch(`${supabaseUrl}/auth/v1/admin/users/${encodeURIComponent(user.id)}`, {
      method: "DELETE",
      headers: { apikey: serviceRoleKey, Authorization: `Bearer ${serviceRoleKey}` }
    });
    if (!deleteResponse.ok) {
      console.error("Supabase account deletion failed:", deleteResponse.status);
      return response.status(502).json({ error: "The account could not be deleted just now. Please try again." });
    }
    return response.status(200).json({ deleted: true });
  } catch (error) {
    console.error("Account deletion failed:", error.message);
    return response.status(500).json({ error: "Something went wrong while deleting the account." });
  }
};
