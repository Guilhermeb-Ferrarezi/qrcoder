export function normalizeHttpUrl(rawValue: string) {
  const trimmedValue = rawValue.trim();

  if (!trimmedValue) {
    return {
      normalizedValue: "",
      errorMessage: "",
    };
  }

  const withProtocol = /^[a-z]+:\/\//i.test(trimmedValue)
    ? trimmedValue
    : `https://${trimmedValue}`;

  try {
    const parsedUrl = new URL(withProtocol);

    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
      return {
        normalizedValue: "",
        errorMessage: "Use um link HTTP ou HTTPS para continuar.",
      };
    }

    return {
      normalizedValue: parsedUrl.toString(),
      errorMessage: "",
    };
  } catch {
    return {
      normalizedValue: "",
      errorMessage: "Digite um link valido para criar a rota curta.",
    };
  }
}
