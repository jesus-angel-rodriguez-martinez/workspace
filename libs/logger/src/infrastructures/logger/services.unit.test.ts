import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import {
  type AbstractLoggerService,
  type CriticalLoggerLevel,
  type DiagnosticLoggerLevel,
  type ILoggerServiceInitConfiguration,
  LoggerAlreadyInitializedError,
  LoggerInitializationError,
  LoggerNotInitializedError
} from '@domains/logger';
import { type LoggerOptions } from 'pino';

const traceMock = jest.fn();
const debugMock = jest.fn();
const infoMock = jest.fn();
const warnMock = jest.fn();
const errorMock = jest.fn();
const fatalMock = jest.fn();

const defaultMock = jest.fn<(options: LoggerOptions) => unknown>(() => ({
  debug: debugMock,
  error: errorMock,
  fatal: fatalMock,
  info: infoMock,
  trace: traceMock,
  warn: warnMock
}));

const diagnosticLoggerLevels = ['trace', 'debug', 'info'] satisfies DiagnosticLoggerLevel[];
const diagnosticLevelMocks = {
  debug: debugMock,
  info: infoMock,
  trace: traceMock
} satisfies Record<DiagnosticLoggerLevel, jest.Mock>;

const criticalLoggerLevels = ['warn', 'error', 'fatal'] satisfies CriticalLoggerLevel[];
const criticalLevelMocks = {
  error: errorMock,
  fatal: fatalMock,
  warn: warnMock
} satisfies Record<CriticalLoggerLevel, jest.Mock>;

const isoTimeMock = jest.fn();
jest.unstable_mockModule('pino', () => ({
  default: defaultMock,
  stdTimeFunctions: { isoTime: isoTimeMock }
}));

const configuration: ILoggerServiceInitConfiguration = {
  level: 'trace',
  name: '@libs/logger',
  prettify: false
};

const { LoggerService } = await import('@infrastructures/logger');

describe('LoggerService', () => {
  let loggerService: AbstractLoggerService;

  beforeEach(() => {
    LoggerService.close();
    LoggerService.init(configuration);

    loggerService = new LoggerService();

    jest.clearAllMocks();
  });

  describe('constructor', () => {
    it('throws a LoggerNotInitializedError when the logger is not initialized', () => {
      LoggerService.close();

      expect(() => new LoggerService()).toThrow(LoggerNotInitializedError);
    });
  });

  describe('close', () => {
    it('throws a LoggerNotInitializedError when logging after the logger is closed', () => {
      LoggerService.close();

      expect(() => loggerService.info('message')).toThrow(LoggerNotInitializedError);
    });

    it('allows the logger to be initialized again', () => {
      LoggerService.close();

      expect(() => LoggerService.init(configuration)).not.toThrow();
    });
  });

  describe('init', () => {
    it('throws a LoggerAlreadyInitializedError when the logger is already initialized', () => {
      expect(() => LoggerService.init(configuration)).toThrow(LoggerAlreadyInitializedError);
    });

    it('throws a LoggerInitializationError with the original cause when the logger cannot be created', () => {
      const cause = new Error('fake failure');
      defaultMock.mockImplementationOnce(() => {
        throw cause;
      });

      LoggerService.close();

      expect(() => LoggerService.init(configuration)).toThrow(
        expect.objectContaining({ cause, name: LoggerInitializationError.name })
      );
    });

    it('can be retried after a failed initialization', () => {
      defaultMock.mockImplementationOnce(() => {
        throw new Error();
      });

      LoggerService.close();

      expect(() => LoggerService.init(configuration)).toThrow(LoggerInitializationError);
      expect(() => LoggerService.init(configuration)).not.toThrow();
    });

    describe('prettify', () => {
      const loggerOptions = {
        base: {},
        errorKey: 'error',
        level: configuration.level,
        name: configuration.name,
        timestamp: isoTimeMock
      };

      it('creates the logger without a transport when disabled', () => {
        LoggerService.close();
        LoggerService.init({ ...configuration, prettify: false });

        expect(defaultMock).toHaveBeenCalledTimes(1);
        expect(defaultMock).toHaveBeenCalledWith(loggerOptions);
      });

      it('creates the logger with the pretty transport when enabled', () => {
        LoggerService.close();
        LoggerService.init({ ...configuration, prettify: true });

        expect(defaultMock).toHaveBeenCalledTimes(1);
        expect(defaultMock).toHaveBeenCalledWith({
          ...loggerOptions,
          transport: {
            options: {
              translateTime: 'yyyy-mm-dd HH:MM:ss'
            },
            target: 'pino-pretty'
          }
        });
      });
    });
  });

  describe('diagnostic levels', () => {
    diagnosticLoggerLevels.forEach((level) => {
      const message = `logging ${level}`;
      const mock = diagnosticLevelMocks[level];

      it(`logs a "${level}" message with an empty context when none is provided`, () => {
        loggerService[level](message);

        expect(mock).toHaveBeenCalledTimes(1);
        expect(mock).toHaveBeenCalledWith({}, `logging ${level}`);
      });

      it(`logs a "${level}" message with the provided data context`, () => {
        const context = { id: 1 };

        loggerService[level](message, context);

        expect(mock).toHaveBeenCalledTimes(1);
        expect(mock).toHaveBeenCalledWith({ id: 1 }, `logging ${level}`);
      });

      it(`logs a "${level}" message with the provided error context`, () => {
        const error = new Error(message);

        loggerService[level](message, { error });

        expect(mock).toHaveBeenCalledTimes(1);
        expect(mock).toHaveBeenCalledWith({ error }, `logging ${level}`);
      });
    });
  });

  describe('critical levels', () => {
    criticalLoggerLevels.forEach((level) => {
      const message = `logging ${level}`;
      const mock = criticalLevelMocks[level];

      it(`logs a "${level}" message with an empty context when none is provided`, () => {
        loggerService[level](message);

        expect(mock).toHaveBeenCalledTimes(1);
        expect(mock).toHaveBeenCalledWith({}, `logging ${level}`);
      });

      it(`logs a "${level}" message with the provided data context`, () => {
        const context = { id: 1 };

        loggerService[level](message, context);

        expect(mock).toHaveBeenCalledTimes(1);
        expect(mock).toHaveBeenCalledWith({ id: 1 }, `logging ${level}`);
      });

      it(`logs a "${level}" message with the provided error context`, () => {
        const error = new Error(message);

        loggerService[level](message, { error });

        expect(mock).toHaveBeenCalledTimes(1);
        expect(mock).toHaveBeenCalledWith({ error }, `logging ${level}`);
      });
    });
  });
});
