import { IsArray, IsString, IsNumber, IsOptional, IsObject, IsIn, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

class SectionDto {
  @ApiProperty({
    description: 'Section ID (optional for new sections)',
    example: '64f5a1b2c3d4e5f6g7h8i9j0',
    required: false
  })
  @IsOptional()
  @IsString()
  id?: string;

  @ApiProperty({
    description: 'Section title',
    example: 'Welcome to Our Bakery'
  })
  @IsString()
  title: string;

  @ApiProperty({
    description: 'Section content (HTML)',
    example: '<h1>Welcome to Our Bakery</h1><p>Fresh bread daily...</p>'
  })
  @IsString()
  content: string;

  @ApiProperty({
    description: 'Section type',
    enum: ['HERO', 'ABOUT', 'CONTACT', 'FEATURES', 'TESTIMONIALS', 'GALLERY', 'PRICING', 'CTA'],
    example: 'HERO'
  })
  @IsString()
  @IsIn(['HERO', 'ABOUT', 'CONTACT', 'FEATURES', 'TESTIMONIALS', 'GALLERY', 'PRICING', 'CTA'])
  type: string;

  @ApiProperty({
    description: 'Section order/position',
    example: 1
  })
  @IsNumber()
  order: number;

  @ApiProperty({
    description: 'Section version (auto-incremented)',
    example: 2,
    required: false
  })
  @IsOptional()
  @IsNumber()
  version?: number;

  @ApiProperty({
    description: 'Optional metadata for the section',
    example: { aiGenerated: true, model: 'claude-sonnet-4' },
    required: false
  })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}

export class UpdateSectionsDto {
  @ApiProperty({
    description: 'Array of sections to update',
    type: [SectionDto]
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SectionDto)
  sections: SectionDto[];
}

export { SectionDto };