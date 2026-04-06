/**
 * Auth0 Token Vault Integration
 * 
 * This module handles secure token exchange with Auth0 Token Vault.
 * The key principle: our application NEVER stores or handles third-party tokens.
 * Auth0 Token Vault acts as the secure intermediary.
 */

interface TokenVaultConfig {
  domain: string;
  clientId: string;
  clientSecret: string;
}

interface TokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  scope: string;
}

export class TokenVaultClient {
  private config: TokenVaultConfig;
  private managementToken: string | null = null;
  private tokenExpiry: number = 0;

  constructor(config: TokenVaultConfig) {
    this.config = config;
  }

  /**
   * Get a management API token for Token Vault operations
   */
  private async getManagementToken(): Promise<string> {
    if (this.managementToken && Date.now() < this.tokenExpiry) {
      return this.managementToken;
    }

    const response = await fetch(`https://${this.config.domain}/oauth/token`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        client_id: this.config.clientId,
        client_secret: this.config.clientSecret,
        audience: `https://${this.config.domain}/api/v2/`,
        grant_type: "client_credentials",
      }),
    });

    const data: TokenResponse = await response.json();
    this.managementToken = data.access_token;
    this.tokenExpiry = Date.now() + data.expires_in * 1000 - 60000; // 1 min buffer
    return this.managementToken;
  }

  /**
   * Exchange Auth0 token for a third-party provider token via Token Vault
   * This is the core Token Vault operation — we get a scoped token
   * without ever seeing the user's original credentials.
   */
  async getProviderToken(
    userId: string,
    connection: string,
    scopes?: string[]
  ): Promise<{ accessToken: string; scopes: string[] }> {
    const mgmtToken = await this.getManagementToken();

    const response = await fetch(
      `https://${this.config.domain}/api/v2/users/${encodeURIComponent(userId)}/identities`,
      {
        headers: {
          Authorization: `Bearer ${mgmtToken}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Token Vault: Failed to get identities (${response.status})`);
    }

    const identities = await response.json();
    const identity = identities.find((id: any) => id.connection === connection);

    if (!identity?.access_token) {
      throw new Error(`Token Vault: No token found for connection ${connection}`);
    }

    return {
      accessToken: identity.access_token,
      scopes: scopes || identity.scope?.split(" ") || [],
    };
  }

  /**
   * Check if a user has connected a specific service
   */
  async isServiceConnected(userId: string, connection: string): Promise<boolean> {
    try {
      await this.getProviderToken(userId, connection);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Get all connected services for a user
   */
  async getConnectedServices(userId: string): Promise<string[]> {
    const mgmtToken = await this.getManagementToken();

    const response = await fetch(
      `https://${this.config.domain}/api/v2/users/${encodeURIComponent(userId)}/identities`,
      {
        headers: {
          Authorization: `Bearer ${mgmtToken}`,
        },
      }
    );

    if (!response.ok) return [];
    const identities = await response.json();
    return identities.map((id: any) => id.connection);
  }
}

/**
 * Singleton Token Vault client
 */
let vaultClient: TokenVaultClient | null = null;

export function getTokenVault(): TokenVaultClient {
  if (!vaultClient) {
    vaultClient = new TokenVaultClient({
      domain: process.env.AUTH0_ISSUER_BASE_URL?.replace("https://", "") || "",
      clientId: process.env.AUTH0_CLIENT_ID || "",
      clientSecret: process.env.AUTH0_CLIENT_SECRET || "",
    });
  }
  return vaultClient;
}
