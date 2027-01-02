import { ApiError, BadRequestError, InternalServerError } from '@domains/api';
import { type AbstractApiMapper } from '@domains/mapper';
import { type IApiErrorsResponse, type IApiSafeErrorResponse } from '@domains/response';
import { STATUS_CODE } from '@domains/status-code';
import { API_ERRORS_BY_STATUS_CODE, type IApiExceptionFilterOptions } from '@infrastructures/api';
import { KernelError } from '@libs/kernel';
import { type AbstractLoggerService } from '@libs/logger';
import { type ArgumentsHost, Catch, type ExceptionFilter, HttpException } from '@nestjs/common';
import { type Response } from 'express';

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  private readonly apiMapper: AbstractApiMapper;
  private readonly loggerService: AbstractLoggerService;

  public constructor({ apiMapper, loggerService }: IApiExceptionFilterOptions) {
    this.apiMapper = apiMapper;
    this.loggerService = loggerService;
  }

  public catch(unknownError: unknown, host: ArgumentsHost): void {
    const error = this.toApiError(unknownError);

    const statusCode = parseInt(error.status, 10);
    if (statusCode >= STATUS_CODE.INTERNAL_SERVER_ERROR) {
      this.loggerService.error('Server-side failure.', { error });
    } else {
      this.loggerService.debug('Client-side failure.', { error });
    }

    const context = host.switchToHttp();
    const response = context.getResponse<Response>();
    if (response.headersSent) {
      response.end();
      return;
    }

    const apiSafeErrorResponse: IApiSafeErrorResponse = {
      code: error.code,
      detail: error.detail,
      status: error.status,
      title: error.title
    };
    const apiErrorsResponse: IApiErrorsResponse = { errors: [apiSafeErrorResponse] };

    response.status(statusCode).json(apiErrorsResponse);
  }

  private getHttpStatusCode(unknownError: unknown): number | undefined {
    if (unknownError instanceof HttpException) {
      return unknownError.getStatus();
    }

    if (
      unknownError instanceof Error &&
      'expose' in unknownError &&
      unknownError.expose === true &&
      'statusCode' in unknownError &&
      typeof unknownError.statusCode === 'number'
    ) {
      return unknownError.statusCode;
    }
    return undefined;
  }

  private toApiError(unknownError: unknown): ApiError {
    if (unknownError instanceof ApiError) {
      return unknownError;
    }

    if (unknownError instanceof KernelError) {
      const mappedError = this.apiMapper.toApiError(unknownError);
      return mappedError ?? new InternalServerError({ cause: unknownError });
    }

    const statusCode = this.getHttpStatusCode(unknownError);
    if (statusCode === undefined) {
      return new InternalServerError({ cause: unknownError });
    }
    return this.toHttpApiError(statusCode, unknownError);
  }

  private toHttpApiError(statusCode: number, cause: unknown): ApiError {
    if (statusCode >= STATUS_CODE.INTERNAL_SERVER_ERROR) {
      const ServerError = API_ERRORS_BY_STATUS_CODE[statusCode] ?? InternalServerError;
      return new ServerError({ cause });
    }

    const ClientError = API_ERRORS_BY_STATUS_CODE[statusCode] ?? BadRequestError;
    return new ClientError();
  }
}
