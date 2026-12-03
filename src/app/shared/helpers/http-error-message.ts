export function getHttpErrorMessage(error: unknown): string {
  const httpError = (error as any)?.cause ?? error;

  // Priorizar el mensaje enviado por el backend
  const backendMessage = httpError?.error?.message;

  if (typeof backendMessage === 'string' && backendMessage.trim()) {
    return backendMessage;
  }

  // Mensajes genéricos según el código HTTP
  const status = httpError?.status;

  switch (status) {
    // Errores del cliente (4xx)
    case 400:
      return 'The request is invalid. Please check the information provided.';
    case 401:
      return 'Your session is invalid or has expired. Please sign in again.';
    case 403:
      return 'You do not have permission to perform this action.';
    case 404:
      return 'The requested resource could not be found.';
    case 405:
      return 'This operation is not allowed.';
    case 406:
      return 'The requested format is not supported.';
    case 407:
      return 'Proxy authentication is required.';
    case 408:
      return 'The request timed out. Please try again.';
    case 409:
      return 'A conflict occurred with the information provided.';
    case 410:
      return 'The requested resource is no longer available.';
    case 411:
      return 'The request is missing required information.';
    case 412:
      return 'The request could not be completed because a condition was not met.';
    case 413:
      return 'The file or content exceeds the allowed size.';
    case 414:
      return 'The request URL is too long.';
    case 415:
      return 'The submitted format is not supported.';
    case 416:
      return 'The requested range is not available.';
    case 417:
      return 'The request could not be completed due to an expectation error.';
    case 418:
      return 'The server cannot process this request.';
    case 421:
      return 'The request was directed to an incorrect server.';
    case 422:
      return 'The submitted information could not be processed.';
    case 423:
      return 'The requested resource is locked.';
    case 424:
      return 'A related operation failed.';
    case 425:
      return 'The request cannot be processed yet.';
    case 426:
      return 'A protocol upgrade is required.';
    case 428:
      return 'The request requires additional conditions.';
    case 429:
      return 'Too many requests. Please wait before trying again.';
    case 431:
      return 'The request headers are too large.';
    case 451:
      return 'The requested resource is unavailable for legal reasons.';

    // Errores del servidor (5xx)
    case 500:
      return 'An internal server error occurred. Please try again later.';
    case 501:
      return 'This functionality is not supported by the server.';
    case 502:
      return 'The server received an invalid response.';
    case 503:
      return 'The service is temporarily unavailable. Please try again later.';
    case 504:
      return 'The server took too long to respond.';
    case 505:
      return 'The HTTP protocol version is not supported.';
    case 506:
      return 'The server encountered a configuration error.';
    case 507:
      return 'The server does not have enough storage to complete the request.';
    case 508:
      return 'The server encountered an infinite loop.';
    case 510:
      return 'Additional extensions are required to process the request.';
    case 511:
      return 'Network authentication is required.';

    // Errores de conexión
    case 0:
    case undefined:
    case null:
      return 'Unable to connect to the server. Check your internet connection and try again.';

    default:
      return 'An unexpected error occurred. Please try again.';
  }
}
