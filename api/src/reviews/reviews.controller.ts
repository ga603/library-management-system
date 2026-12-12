import { Body, Controller, Delete, Get, Param, ParseIntPipe, Put, UseGuards } from '@nestjs/common';
import { AuthUser, CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { SaveReviewDto } from './dto/save-review.dto';
import { ReviewsService } from './reviews.service';

@Controller('books/:bookId/reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Get()
  findForBook(@Param('bookId', ParseIntPipe) bookId: number) {
    return this.reviewsService.findForBook(bookId);
  }

  @Get('mine')
  @UseGuards(JwtAuthGuard)
  findMine(@CurrentUser() user: AuthUser, @Param('bookId', ParseIntPipe) bookId: number) {
    return this.reviewsService.findMine(user.id, bookId);
  }

  @Put('mine')
  @UseGuards(JwtAuthGuard)
  save(
    @CurrentUser() user: AuthUser,
    @Param('bookId', ParseIntPipe) bookId: number,
    @Body() dto: SaveReviewDto,
  ) {
    return this.reviewsService.save(user.id, bookId, dto);
  }

  @Delete('mine')
  @UseGuards(JwtAuthGuard)
  remove(@CurrentUser() user: AuthUser, @Param('bookId', ParseIntPipe) bookId: number) {
    return this.reviewsService.remove(user.id, bookId);
  }
}
