import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const req = ctx.getRequest();
    const res = ctx.getResponse();

    const isHttp = exception instanceof HttpException;

    // Default values
    let status = isHttp
      ? (exception as HttpException).getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;
    let message: any = isHttp
      ? (exception as HttpException).getResponse()
      : 'Internal Server error';

    // Prisma errors → map to 4xx with readable messages
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const { Prisma } = require('@prisma/client');
      if (exception instanceof Prisma.PrismaClientKnownRequestError) {
        const code = (exception as any).code as string;
        const meta = (exception as any).meta;
        switch (code) {
          case 'P2002': // unique constraint
            status = HttpStatus.CONFLICT;
            message = { code, message: 'Unique constraint violation', meta };
            break;
          case 'P2003': // foreign key
            status = HttpStatus.BAD_REQUEST;
            message = { code, message: 'Foreign key constraint failed', meta };
            break;
          case 'P2025': // record not found
            status = HttpStatus.NOT_FOUND;
            message = { code, message: 'Record not found', meta };
            break;
          default:
            status = HttpStatus.BAD_REQUEST;
            message = { code, message: (exception as any).message, meta };
        }
      } else if (exception instanceof Prisma.PrismaClientValidationError) {
        status = HttpStatus.BAD_REQUEST;
        message = { code: 'VALIDATION', message: (exception as any).message };
      }
    } catch (_) {
      // Prisma not available in this context — ignore
    }

    res.status(status).json({
      ok: false,
      status,
      path: req.url,
      timestamp: new Date().toISOString(),
      error: message,
    });
  }
}
