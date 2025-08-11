import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Patch,
  UseGuards,
} from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { WebsitesService } from './websites.service';
import { CreateWebsiteDto } from './dto/create-website.dto';
import { CreateChatMessageDto } from './dto/chat-message.dto';
import { UpdateSectionsDto } from './dto/update-sections.dto';

@ApiTags('websites')
@Controller('websites')
@UseGuards(ThrottlerGuard)
export class WebsitesController {
  constructor(private readonly websitesService: WebsitesService) {}

  @Post()
  @ApiOperation({ 
    summary: 'Create a new website',
    description: 'Generate a website with 3 sections based on the provided idea'
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Website created successfully',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        idea: { type: 'string' },
        status: { type: 'string', enum: ['GENERATING', 'COMPLETE', 'ERROR'] },
        sections: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              title: { type: 'string' },
              content: { type: 'string' },
              type: { type: 'string' },
              order: { type: 'number' },
            },
          },
        },
        createdAt: { type: 'string', format: 'date-time' },
        updatedAt: { type: 'string', format: 'date-time' },
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  @ApiResponse({ status: 429, description: 'Too many requests' })
  create(@Body() createWebsiteDto: CreateWebsiteDto) {
    return this.websitesService.create(createWebsiteDto);
  }

  @Get()
  @ApiOperation({ 
    summary: 'Get all websites',
    description: 'Retrieve all generated websites with their sections'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'List of websites retrieved successfully' 
  })
  findAll() {
    return this.websitesService.findAll();
  }

  @Get(':id')
  @ApiOperation({ 
    summary: 'Get a specific website',
    description: 'Retrieve a website by its ID with all sections'
  })
  @ApiParam({ 
    name: 'id', 
    description: 'Website ID',
    type: 'string'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Website retrieved successfully' 
  })
  @ApiResponse({ 
    status: 404, 
    description: 'Website not found' 
  })
  findOne(@Param('id') id: string) {
    return this.websitesService.findOne(id);
  }

  @Delete(':id')
  @ApiOperation({ 
    summary: 'Delete a website',
    description: 'Remove a website and all its sections'
  })
  @ApiParam({ 
    name: 'id', 
    description: 'Website ID',
    type: 'string'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Website deleted successfully' 
  })
  @ApiResponse({ 
    status: 404, 
    description: 'Website not found' 
  })
  remove(@Param('id') id: string) {
    return this.websitesService.remove(id);
  }

  // Chat endpoints
  @Post(':id/chat')
  @ApiOperation({
    summary: 'Add chat message',
    description: 'Add a new chat message to a website conversation'
  })
  @ApiParam({
    name: 'id',
    description: 'Website ID',
    type: 'string'
  })
  @ApiResponse({
    status: 201,
    description: 'Chat message added successfully'
  })
  @ApiResponse({
    status: 404,
    description: 'Website not found'
  })
  addChatMessage(
    @Param('id') id: string,
    @Body() chatMessageDto: CreateChatMessageDto,
  ) {
    return this.websitesService.addChatMessage(id, chatMessageDto);
  }

  @Get(':id/chat')
  @ApiOperation({
    summary: 'Get chat history',
    description: 'Retrieve all chat messages for a website'
  })
  @ApiParam({
    name: 'id',
    description: 'Website ID',
    type: 'string'
  })
  @ApiResponse({
    status: 200,
    description: 'Chat history retrieved successfully'
  })
  @ApiResponse({
    status: 404,
    description: 'Website not found'
  })
  getChatHistory(@Param('id') id: string) {
    return this.websitesService.getChatHistory(id);
  }

  @Delete(':id/chat')
  @ApiOperation({
    summary: 'Clear chat history',
    description: 'Remove all chat messages for a website'
  })
  @ApiParam({
    name: 'id',
    description: 'Website ID',
    type: 'string'
  })
  @ApiResponse({
    status: 200,
    description: 'Chat history cleared successfully'
  })
  @ApiResponse({
    status: 404,
    description: 'Website not found'
  })
  clearChatHistory(@Param('id') id: string) {
    return this.websitesService.clearChatHistory(id);
  }

  // Section versioning endpoints
  @Patch(':id/sections')
  @ApiOperation({
    summary: 'Update website sections',
    description: 'Update website sections with version tracking'
  })
  @ApiParam({
    name: 'id',
    description: 'Website ID',
    type: 'string'
  })
  @ApiResponse({
    status: 200,
    description: 'Sections updated successfully'
  })
  @ApiResponse({
    status: 404,
    description: 'Website not found'
  })
  updateSections(
    @Param('id') id: string,
    @Body() updateSectionsDto: UpdateSectionsDto,
  ) {
    return this.websitesService.updateSections(id, updateSectionsDto);
  }

  @Get(':id/sections')
  @ApiOperation({
    summary: 'Get website sections',
    description: 'Retrieve all sections for a website'
  })
  @ApiParam({
    name: 'id',
    description: 'Website ID',
    type: 'string'
  })
  @ApiResponse({
    status: 200,
    description: 'Sections retrieved successfully'
  })
  @ApiResponse({
    status: 404,
    description: 'Website not found'
  })
  getSections(@Param('id') id: string) {
    return this.websitesService.getSections(id);
  }

  @Post(':id/export')
  @ApiOperation({
    summary: 'Export website',
    description: 'Export website in HTML, Markdown, or JSON format'
  })
  @ApiParam({
    name: 'id',
    description: 'Website ID',
    type: 'string'
  })
  @ApiResponse({
    status: 200,
    description: 'Website exported successfully'
  })
  @ApiResponse({
    status: 404,
    description: 'Website not found'
  })
  exportWebsite(
    @Param('id') id: string,
    @Body() exportDto: { format: 'html' | 'json' },
  ) {
    return this.websitesService.exportWebsite(id, exportDto.format);
  }
}