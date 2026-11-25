import { PipeTransform, Injectable, BadRequestException } from '@nestjs/common';
import { ZodSchema, ZodError } from 'zod';

@Injectable()
export class ZodValidationPipe implements PipeTransform {
  constructor(private schema: ZodSchema<any>) {}

  transform(value: unknown) {
    try {
      return this.schema.parse(value);
    } catch (error) {
      if (error instanceof ZodError) {
        throw new BadRequestException({
          message: error.errors.map((e) => `${e.path.join('.')}: ${e.message}`),
          error: 'Validation Error',
          code: 'VALIDATION_FAILED',
        });
      }
      throw new BadRequestException('Validation failed');
    }
  }
}
