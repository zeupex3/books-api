import { Controller, Get, Query } from '@nestjs/common';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';
import {
  QueryRestaurantsSchema,
  type QueryRestaurantsDto,
} from './restaurants.schema.js';
import { RestaurantsService } from './restaurants.service.js';

@Controller('v1/restaurants')
export class RestaurantsController {
  constructor(private readonly restaurantsService: RestaurantsService) {}

  @Get()
  findAll(
    @Query(new ZodValidationPipe(QueryRestaurantsSchema))
    query: QueryRestaurantsDto,
  ) {
    return this.restaurantsService.findAll(query);
  }
}
