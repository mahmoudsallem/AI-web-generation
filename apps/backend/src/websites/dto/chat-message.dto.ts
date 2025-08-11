import { IsString, IsOptional, IsObject, IsIn } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateChatMessageDto {
  @ApiProperty({
    description: 'The role of the message sender',
    enum: ['user', 'assistant', 'system'],
    example: 'user'
  })
  @IsString()
  @IsIn(['user', 'assistant', 'system'])
  role: string;

  @ApiProperty({
    description: 'The content of the chat message',
    example: 'Please make the hero section more compelling'
  })
  @IsString()
  content: string;

  @ApiProperty({
    description: 'Optional metadata for the message',
    example: { model: 'gpt-4.1-nano', tokens: 150 },
    required: false
  })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}