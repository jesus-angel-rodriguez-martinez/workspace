# Api

`@libs/api` contains the shared HTTP error classes and NestJS utilities used across the API, including an exception filter (`{ errors }`), response interceptor (`{ data }`), and logger service. Together, they help keep API responses consistent.

## 📦 Installation

This package is part of a monorepo managed with Rush. To add it to your project within the monorepo, run:

```bash
rush add -p @libs/api
```

## 🚀 Usage

### Initialization

Describe how each domain error is exposed with an `ApiErrorMappings` table. It is keyed by the error codes, so forgetting a code or adding an unknown one is a compile-time error. Map a code to `null` to keep that error internal, and override `detail` or `title` when the domain text must not reach the client:

```ts
import { type UserError } from '@domains/user';
import { type ApiErrorMappings, STATUS_CODE } from '@libs/api';

export const USER_API_ERROR_MAPPINGS: ApiErrorMappings<UserError> = {
  'USER.ALREADY_EXISTS': { status: `${STATUS_CODE.CONFLICT}` },
  'USER.NOT_FOUND': null,
  'USER.UNAUTHORIZED': { detail: 'You cannot perform this action.', status: `${STATUS_CODE.FORBIDDEN}` }
};
```

Merge the domain tables into a single `ApiMapper`, then register the `ApiExceptionFilter` (errors) and the `ApiInterceptor` (successful responses):

```ts
import { USER_API_ERROR_MAPPINGS } from '@infrastructures/user';
import { ApiExceptionFilter, ApiInterceptor, ApiMapper } from '@libs/api';

const apiMapper = new ApiMapper({ errorMappings: { ...USER_API_ERROR_MAPPINGS } });

const apiExceptionFilter = new ApiExceptionFilter({ apiMapper, loggerService });
const apiInterceptor = new ApiInterceptor();

app.useGlobalFilters(apiExceptionFilter);
app.useGlobalInterceptors(apiInterceptor);
```

The filter catches every error thrown while handling a request and serializes it as `{ errors: [...] }`:

- `ApiError`: Used as-is.
- `KernelError`: Mapped via the `ApiMapper`; unmapped and `null` mapped errors fall back to a generic `InternalServerError`.
- HTTP errors raised by Nest or the body parser: Answered with the API error for their status code and its default text, never the original message. Status codes without an API error fall back to `BadRequestError` or `InternalServerError`.
- Anything else: Answered with a generic `InternalServerError`, keeping the original as its cause.

Throw an `ApiError` instead of a Nest `HttpException` when the client must receive a custom message.

Successful responses are wrapped by the `ApiInterceptor` as `{ data: ... }`.

Route Nest's own logs through your application logger (and silence its bootstrap noise) with the `ApiLoggerService` when creating the app:

```ts
import { ApiLoggerService } from '@libs/api';

const apiLoggerService = new ApiLoggerService({ loggerService });

const app = await NestFactory.create(AppModule, {
  bufferLogs: true,
  logger: apiLoggerService
});
```

Errors that Nest reports directly, such as bootstrap failures, are logged under the `error` key so that their message and stack are preserved.

### Errors

- `BadGatewayError`: Thrown when the server receives an invalid response from an upstream server. [502]
- `BadRequestError`: Thrown when the server cannot process the request due to client-side issues such as validation errors or malformed input. [400]
- `ConflictError`: Thrown when a request could not be completed due to a conflict with the current state of the resource. [409]
- `ForbiddenError`: Thrown when the server understands the request but refuses to authorize it. [403]
- `GatewayTimeoutError`: Thrown when the server does not receive a timely response from an upstream server. [504]
- `GoneError`: Thrown when the requested resource is no longer available. [410]
- `InternalServerError`: Thrown when an unexpected failure occurs on the server that is not directly caused by the client's request. [500]
- `MethodNotAllowedError`: Thrown when the request method is not allowed for the requested resource. [405]
- `NotAcceptableError`: Thrown when the resource cannot produce a response matching the accepted content types. [406]
- `NotFoundError`: Thrown when the requested resource could not be found. [404]
- `NotImplementedError`: Thrown when the server does not support the functionality required to fulfill the request. [501]
- `PayloadTooLargeError`: Thrown when the request body exceeds the size the server is willing to process. [413]
- `RequestTimeoutError`: Thrown when the server times out waiting for the request. [408]
- `ServiceUnavailableError`: Thrown when the server is currently unable to handle the request. [503]
- `TooManyRequestsError`: Thrown when the client has sent too many requests in a given amount of time. [429]
- `UnauthorizedError`: Thrown when authentication is required and has failed or has not yet been provided. [401]
- `UnprocessableEntityError`: Thrown when the server understands the content type but the contained instructions are semantically invalid. [422]
- `UnsupportedMediaTypeError`: Thrown when a request contains a media type that the server does not support. [415]

## 🧪 Testing

Uses Jest with ESM support.

Run all tests:

```bash
rushx start:test
rushx start:test:coverage
rushx test
```

Run only unit tests:

```bash
rushx start:unit-test
rushx start:unit-test:coverage
```

Run only integration tests:

```bash
rushx start:integration-test
rushx start:integration-test:coverage
```
