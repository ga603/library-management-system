import { IsInt, IsRFC3339, Min } from 'class-validator';

// Times need a time zone, for example 2026-03-10T14:00:00Z, so that the
// server and the browser agree on the moment they mean.
export class CreateBookingDto {
  @IsInt()
  @Min(1)
  spaceId!: number;

  @IsRFC3339()
  startTime!: string;

  @IsRFC3339()
  endTime!: string;
}
