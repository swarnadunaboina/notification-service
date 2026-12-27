import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { MongodbApiClient } from '../common/clients/mongodb-api.client';
import { CreateTemplateDto, UpdateTemplateDto } from './dto/create-template.dto';
import { TemplateEngineService } from './template-engine.service';

@Injectable()
export class TemplatesService {
  private readonly logger = new Logger(TemplatesService.name);

  constructor(
    private readonly db: MongodbApiClient,
    private readonly engine: TemplateEngineService,
  ) {}

  async create(dto: CreateTemplateDto) {
    return this.db.createTemplate(dto as any);
  }

  async findAll(channel?: string, category?: string) {
    return this.db.getTemplates(channel, category);
  }

  async findById(id: string) {
    return this.db.getTemplateById(id);
  }

  async findBySlug(slug: string, locale = 'en') {
    return this.db.getTemplateBySlug(slug, locale);
  }

  async update(id: string, dto: UpdateTemplateDto) {
    return this.db.updateTemplate(id, dto as any);
  }

  async remove(id: string): Promise<void> {
    return this.db.deleteTemplate(id);
  }

  async render(
    slug: string,
    data: Record<string, any> = {},
    locale = 'en',
  ): Promise<{ subject?: string; text: string; html?: string }> {
    const template = await this.findBySlug(slug, locale);
    if (!template) throw new NotFoundException(`Template "${slug}" not found`);

    const { text, html } = this.engine.render(template.body, data, template.htmlBody);
    const subject = template.subject ? this.engine.compile(template.subject, data) : undefined;

    return { subject, text, html };
  }
}
