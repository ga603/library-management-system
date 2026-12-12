import { PartialType } from '@nestjs/mapped-types';
import { CreateBookDto } from './create-book.dto';

// skipNullProperties: false means fields can be left out, but not set to null.
export class UpdateBookDto extends PartialType(CreateBookDto, {
  skipNullProperties: false,
}) {}
