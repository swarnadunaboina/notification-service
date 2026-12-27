import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery, ApiResponse } from '@nestjs/swagger';
import { TemplatesService } from './templates.service';
import { CreateTemplateDto, UpdateTemplateDto } from './dto/create-template.dto';

@ApiTags('Templates')
@ApiBearerAuth()
@Controller({ path: 'notifications/templates', version: '1' })
export class TemplatesController {
  constructor(private readonly templatesService: TemplatesService) {}

  // POST /api/v1/notifications/templates
  @Post()
  @ApiOperation({ summary: 'Create a new notification template' })
  @ApiResponse({ status: 201, description: 'Template created' })
  create(@Body() dto: CreateTemplateDto) {
    return this.templatesService.create(dto);
  }

  // GET /api/v1/notifications/templates
  @Get()
  @ApiOperation({ summary: 'List all active templates' })
  @ApiQuery({ name: 'channel', required: false })
  @ApiQuery({ name: 'category', required: false })
  findAll(@Query('channel') channel?: string, @Query('category') category?: string) {
    return this.templatesService.findAll(channel, category);
  }

  // GET /api/v1/notifications/templates/:id
  @Get(':id')
  @ApiOperation({ summary: 'Get a template by ID' })
  findOne(@Param('id') id: string) {
    return this.templatesService.findById(id);
  }

  // GET /api/v1/notifications/templates/slug/:slug
  @Get('slug/:slug')
  @ApiOperation({ summary: 'Get a template by slug' })
  @ApiQuery({ name: 'locale', required: false })
  findBySlug(@Param('slug') slug: string, @Query('locale') locale?: string) {
    return this.templatesService.findBySlug(slug, locale);
  }

  // PUT /api/v1/notifications/templates/:id
  @Put(':id')
  @ApiOperation({ summary: 'Update a template' })
  update(@Param('id') id: string, @Body() dto: UpdateTemplateDto) {
    return this.templatesService.update(id, dto);
  }

  // DELETE /api/v1/notifications/templates/:id
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a template' })
  remove(@Param('id') id: string) {
    return this.templatesService.remove(id);
  }
}
