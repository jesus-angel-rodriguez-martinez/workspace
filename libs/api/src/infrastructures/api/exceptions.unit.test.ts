import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { ConflictError } from '@domains/api';
import { ApiExceptionFilter } from '@infrastructures/api';
import { ApiMapper } from '@infrastructures/mapper';
import { KernelError } from '@libs/kernel';
import { AbstractLoggerService } from '@libs/logger';
import { type ArgumentsHost, HttpException, NotFoundException } from '@nestjs/common';

class MockHttpError extends Error {
  public constructor(
    public readonly statusCode: number,
    public readonly expose: boolean
  ) {
    super('fake http error');
  }
}

class MockKernelError extends KernelError {
  public readonly title = 'Fake title';

  public constructor(public readonly code: string) {
    super('Fake detail.');
  }
}

class MockLoggerService extends AbstractLoggerService {
  public constructor() {
    super();
  }

  public readonly trace = jest.fn<AbstractLoggerService['trace']>();
  public readonly debug = jest.fn<AbstractLoggerService['debug']>();
  public readonly info = jest.fn<AbstractLoggerService['info']>();
  public readonly warn = jest.fn<AbstractLoggerService['warn']>();
  public readonly error = jest.fn<AbstractLoggerService['error']>();
  public readonly fatal = jest.fn<AbstractLoggerService['fatal']>();
  protected readonly log = jest.fn();
}

describe('ApiExceptionFilter', () => {
  const endMock = jest.fn();
  const jsonMock = jest.fn();
  const statusMock = jest.fn(() => ({ json: jsonMock }));
  const response = { end: endMock, headersSent: false, status: statusMock };

  const host: ArgumentsHost = {
    getArgByIndex: jest.fn<() => any>(),
    getArgs: jest.fn<() => any>(),
    getType: jest.fn<() => any>(),
    switchToHttp: () => ({
      getNext: jest.fn<() => any>(),
      getRequest: jest.fn<() => any>(),
      getResponse: jest.fn<() => any>(() => response)
    }),
    switchToRpc: jest.fn<() => any>(),
    switchToWs: jest.fn<() => any>()
  };

  const apiMapper = new ApiMapper({
    errorMappings: { 'FAKE.HIDDEN': null, 'FAKE.MAPPED': { status: '409' } }
  });
  const loggerService = new MockLoggerService();

  let apiExceptionFilter: ApiExceptionFilter;

  beforeEach(() => {
    apiExceptionFilter = new ApiExceptionFilter({ apiMapper, loggerService });
    response.headersSent = false;
    jest.clearAllMocks();
  });

  describe('catch', () => {
    const expectResponse = (statusCode: number, code: string) => {
      expect(statusMock).toHaveBeenCalledWith(statusCode);
      expect(jsonMock).toHaveBeenCalledWith({
        errors: [{ code, detail: expect.any(String), status: `${statusCode}`, title: expect.any(String) }]
      });
    };

    it('answers an API error as-is', () => {
      const error = new ConflictError();

      apiExceptionFilter.catch(error, host);

      expectResponse(409, 'CONFLICT_ERROR');
      expect(loggerService.debug).toHaveBeenCalledWith('Client-side failure.', { error });
    });

    it('answers a mapped kernel error with its mapping', () => {
      apiExceptionFilter.catch(new MockKernelError('FAKE.MAPPED'), host);

      expectResponse(409, 'FAKE.MAPPED');
    });

    it.each(['FAKE.HIDDEN', 'FAKE.UNMAPPED'])('hides the "%s" kernel error', (code) => {
      apiExceptionFilter.catch(new MockKernelError(code), host);

      expectResponse(500, 'INTERNAL_SERVER_ERROR');
    });

    it('keeps the status code of a framework error', () => {
      apiExceptionFilter.catch(new NotFoundException(), host);

      expectResponse(404, 'NOT_FOUND_ERROR');
    });

    it('keeps the status code of a body parser error', () => {
      apiExceptionFilter.catch(new MockHttpError(413, true), host);

      expectResponse(413, 'PAYLOAD_TOO_LARGE_ERROR');
    });

    it('neither logs nor exposes the message of a client-side framework error', () => {
      const secret = 'fake-password';

      apiExceptionFilter.catch(new HttpException(secret, 400), host);

      expect(loggerService.debug).toHaveBeenCalledWith('Client-side failure.', {
        error: expect.objectContaining({ cause: undefined, message: expect.not.stringContaining(secret) })
      });
      expect(JSON.stringify(jsonMock.mock.calls)).not.toContain(secret);
    });

    it.each([
      [418, 400, 'BAD_REQUEST_ERROR'],
      [507, 500, 'INTERNAL_SERVER_ERROR']
    ])('answers the unsupported status code %i with %i', (statusCode, expectedStatusCode, code) => {
      apiExceptionFilter.catch(new HttpException('fake message', statusCode), host);

      expectResponse(expectedStatusCode, code);
    });

    it('hides an unexposed http error, such as a failed upstream call', () => {
      apiExceptionFilter.catch(new MockHttpError(404, false), host);

      expectResponse(500, 'INTERNAL_SERVER_ERROR');
    });

    it.each([new Error('fake failure'), 'fake failure', undefined])(
      'answers the unexpected value "%s" with an internal server error that keeps the cause',
      (cause) => {
        apiExceptionFilter.catch(cause, host);

        expectResponse(500, 'INTERNAL_SERVER_ERROR');
        expect(loggerService.error).toHaveBeenCalledWith('Server-side failure.', {
          error: expect.objectContaining({ cause })
        });
      }
    );

    it('ends the response without a body when the headers were already sent', () => {
      response.headersSent = true;

      apiExceptionFilter.catch(new Error('fake failure'), host);

      expect(loggerService.error).toHaveBeenCalledTimes(1);
      expect(endMock).toHaveBeenCalledTimes(1);
      expect(statusMock).not.toHaveBeenCalled();
    });
  });
});
