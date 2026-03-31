const SERVER_ENV_ALIASES = {
  databaseUrl: ["DATABASE_URL", "POSTGRES_URL"],
  cloudflareAccountId: ["CLOUDFLARE_ACCOUNT_ID", "R2_ACCOUNT_ID"],
  cloudflareAccessKeyId: ["CLOUDFLARE_ACCESS_KEY_ID", "R2_ACCESS_KEY_ID"],
  cloudflareSecretAccessKey: [
    "CLOUDFLARE_SECRET_ACCESS_KEY",
    "R2_SECRET_ACCESS_KEY",
  ],
  cloudflareBucketName: ["CLOUDFLARE_BUCKET_NAME", "R2_BUCKET_NAME"],
} as const;

export type ServerEnv = {
  databaseUrl: string;
  cloudflareAccountId: string;
  cloudflareAccessKeyId: string;
  cloudflareSecretAccessKey: string;
  cloudflareBucketName: string;
};

export class EnvConfigError extends Error {
  missingKeys: string[];

  constructor(missingKeys: string[]) {
    super(
      `Faltam variaveis de ambiente obrigatorias: ${missingKeys.join(", ")}.`,
    );
    this.name = "EnvConfigError";
    this.missingKeys = missingKeys;
  }
}

function readFirstEnvValue(keys: readonly string[]) {
  for (const key of keys) {
    const value = process.env[key]?.trim();

    if (value) {
      return value;
    }
  }

  return "";
}

export function getServerEnv(): ServerEnv {
  const env: ServerEnv = {
    databaseUrl: readFirstEnvValue(SERVER_ENV_ALIASES.databaseUrl),
    cloudflareAccountId: readFirstEnvValue(
      SERVER_ENV_ALIASES.cloudflareAccountId,
    ),
    cloudflareAccessKeyId: readFirstEnvValue(
      SERVER_ENV_ALIASES.cloudflareAccessKeyId,
    ),
    cloudflareSecretAccessKey: readFirstEnvValue(
      SERVER_ENV_ALIASES.cloudflareSecretAccessKey,
    ),
    cloudflareBucketName: readFirstEnvValue(
      SERVER_ENV_ALIASES.cloudflareBucketName,
    ),
  };

  const missingKeys = Object.entries(SERVER_ENV_ALIASES)
    .filter(([fieldName]) => !env[fieldName as keyof ServerEnv])
    .flatMap(([, keys]) => keys);

  if (missingKeys.length > 0) {
    throw new EnvConfigError(missingKeys);
  }

  return env;
}
