import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { ApiLoggerService } from '@infrastructures/logger';
import { AbstractLoggerService } from '@libs/logger';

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

describe('ApiLoggerService', () => {
  const error = new Error('fake failure');
  const message = 'fake message';

  const loggerService = new MockLoggerService();

  let apiLoggerService: ApiLoggerService;

  beforeEach(() => {
    apiLoggerService = new ApiLoggerService({ loggerService });
    jest.clearAllMocks();
  });

  describe('debug', () => {
    it('logs the message at the debug level', () => {
      apiLoggerService.debug(message);

      expect(loggerService.debug).toHaveBeenCalledWith(message);
    });
  });

  describe('error', () => {
    it('logs the message at the error level', () => {
      apiLoggerService.error(message);

      expect(loggerService.error).toHaveBeenCalledTimes(1);
      expect(loggerService.error).toHaveBeenCalledWith(message);
    });

    it('logs an error as context to preserve its message and stack', () => {
      apiLoggerService.error(error);

      expect(loggerService.error).toHaveBeenCalledTimes(1);
      expect(loggerService.error).toHaveBeenCalledWith('Framework failure.', { error });
    });
  });

  describe('fatal', () => {
    it('logs the message at the fatal level', () => {
      apiLoggerService.fatal(message);

      expect(loggerService.fatal).toHaveBeenCalledTimes(1);
      expect(loggerService.fatal).toHaveBeenCalledWith(message);
    });

    it('logs an error as context to preserve its message and stack', () => {
      apiLoggerService.fatal(error);

      expect(loggerService.fatal).toHaveBeenCalledTimes(1);
      expect(loggerService.fatal).toHaveBeenCalledWith('Critical framework failure.', { error });
    });
  });

  describe('log', () => {
    it('logs the message at the info level', () => {
      apiLoggerService.log(message, 'FakeContext');

      expect(loggerService.info).toHaveBeenCalledWith(message);
    });

    it('ignores the messages from the framework bootstrap', () => {
      apiLoggerService.log(message, 'NestFactory');

      expect(loggerService.info).not.toHaveBeenCalled();
    });
  });

  describe('verbose', () => {
    it('logs the message at the trace level', () => {
      apiLoggerService.verbose(message);

      expect(loggerService.trace).toHaveBeenCalledWith(message);
    });
  });

  describe('warn', () => {
    it('logs the message at the warn level', () => {
      apiLoggerService.warn(message);

      expect(loggerService.warn).toHaveBeenCalledWith(message);
    });
  });
});
