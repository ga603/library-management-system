import { PartialType } from '@nestjs/mapped-types';
import { CreateGenreDto } from './create-genre.dto';

// skipNullProperties: false means fields can be left out, but not set to null.
export class UpdateGenreDto extends PartialType(CreateGenreDto, {
  skipNullProperties: false,
}) {}
