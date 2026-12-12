import { BorrowStatus } from '@prisma/client';
import { IsIn, IsOptional, IsRFC3339 } from 'class-validator';

export class UpdateBorrowRequestDto {
  @IsIn([BorrowStatus.APPROVED, BorrowStatus.REJECTED, BorrowStatus.RETURNED])
  status!: BorrowStatus;

  /** Only used when approving. Defaults to LOAN_DAYS from now. */
  @IsOptional()
  @IsRFC3339()
  dueDate?: string;

  /** Only used when returning. Defaults to now. */
  @IsOptional()
  @IsRFC3339()
  returnDate?: string;
}
