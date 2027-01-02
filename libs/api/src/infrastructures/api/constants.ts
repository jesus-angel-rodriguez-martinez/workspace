import {
  type ApiErrorConstructor,
  BadGatewayError,
  BadRequestError,
  ConflictError,
  ForbiddenError,
  GatewayTimeoutError,
  GoneError,
  InternalServerError,
  MethodNotAllowedError,
  NotAcceptableError,
  NotFoundError,
  NotImplementedError,
  PayloadTooLargeError,
  RequestTimeoutError,
  ServiceUnavailableError,
  TooManyRequestsError,
  UnauthorizedError,
  UnprocessableEntityError,
  UnsupportedMediaTypeError
} from '@domains/api';
import { STATUS_CODE } from '@domains/status-code';

/**
 * API error that answers each HTTP status code raised by the framework.
 */
export const API_ERRORS_BY_STATUS_CODE: Readonly<Partial<Record<number, ApiErrorConstructor>>> = {
  [STATUS_CODE.BAD_REQUEST]: BadRequestError,
  [STATUS_CODE.UNAUTHORIZED]: UnauthorizedError,
  [STATUS_CODE.FORBIDDEN]: ForbiddenError,
  [STATUS_CODE.NOT_FOUND]: NotFoundError,
  [STATUS_CODE.METHOD_NOT_ALLOWED]: MethodNotAllowedError,
  [STATUS_CODE.NOT_ACCEPTABLE]: NotAcceptableError,
  [STATUS_CODE.REQUEST_TIMEOUT]: RequestTimeoutError,
  [STATUS_CODE.CONFLICT]: ConflictError,
  [STATUS_CODE.GONE]: GoneError,
  [STATUS_CODE.PAYLOAD_TOO_LARGE]: PayloadTooLargeError,
  [STATUS_CODE.UNSUPPORTED_MEDIA_TYPE]: UnsupportedMediaTypeError,
  [STATUS_CODE.UNPROCESSABLE_ENTITY]: UnprocessableEntityError,
  [STATUS_CODE.TOO_MANY_REQUESTS]: TooManyRequestsError,
  [STATUS_CODE.INTERNAL_SERVER_ERROR]: InternalServerError,
  [STATUS_CODE.NOT_IMPLEMENTED]: NotImplementedError,
  [STATUS_CODE.BAD_GATEWAY]: BadGatewayError,
  [STATUS_CODE.SERVICE_UNAVAILABLE]: ServiceUnavailableError,
  [STATUS_CODE.GATEWAY_TIMEOUT]: GatewayTimeoutError
};
