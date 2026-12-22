

import { Args, Query, Resolver } from '@nestjs/graphql';
import { UserService } from './user.service.js';
import { UserType } from './user.types.js';

@Resolver(() => UserType)
export class UserResolver {
  constructor(private readonly userService: UserService) {}

  @Query(() => UserType, { name: 'user', nullable: true })
  user(@Args('name') name: string): Promise<UserType | null> {
    return this.userService.getUser(name);
  }
}
