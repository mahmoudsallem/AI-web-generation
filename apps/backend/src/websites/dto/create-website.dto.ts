import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, MinLength, MaxLength } from 'class-validator';

export class CreateWebsiteDto {
  @ApiProperty({
    description: 'The website idea provided by the user',
    example: 'A modern bakery website with online ordering',
    minLength: 5,
    maxLength: 500,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(5, { message: 'Website idea must be at least 5 characters long' })
  @MaxLength(500, { message: 'Website idea must not exceed 500 characters' })
  idea: string;
}