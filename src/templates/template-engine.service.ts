import { Injectable, Logger } from '@nestjs/common';
import * as Handlebars from 'handlebars';

@Injectable()
export class TemplateEngineService {
  private readonly logger = new Logger(TemplateEngineService.name);
  private readonly cache = new Map<string, HandlebarsTemplateDelegate>();

  constructor() {
    this.registerHelpers();
  }

  private registerHelpers() {
    Handlebars.registerHelper('upper', (str: string) => str?.toUpperCase());
    Handlebars.registerHelper('lower', (str: string) => str?.toLowerCase());
    Handlebars.registerHelper('capitalize', (str: string) =>
      str ? str.charAt(0).toUpperCase() + str.slice(1) : '',
    );
    Handlebars.registerHelper('eq', (a: any, b: any) => a === b);
    Handlebars.registerHelper('ne', (a: any, b: any) => a !== b);
    Handlebars.registerHelper('and', (a: any, b: any) => a && b);
    Handlebars.registerHelper('or', (a: any, b: any) => a || b);
    Handlebars.registerHelper('formatDate', (date: string) =>
      date ? new Date(date).toLocaleDateString('en-US', { dateStyle: 'long' }) : '',
    );
    Handlebars.registerHelper('year', () => new Date().getFullYear());
  }

  compile(templateString: string, data: Record<string, any> = {}): string {
    try {
      let compiled = this.cache.get(templateString);
      if (!compiled) {
        compiled = Handlebars.compile(templateString);
        this.cache.set(templateString, compiled);
      }
      return compiled(data);
    } catch (error: any) {
      this.logger.error('Template compile error', error.message);
      return templateString; // return raw if compile fails
    }
  }

  /** Render both text and HTML versions */
  render(
    bodyTemplate: string,
    data: Record<string, any>,
    htmlTemplate?: string,
  ): { text: string; html?: string } {
    return {
      text: this.compile(bodyTemplate, data),
      html: htmlTemplate ? this.compile(htmlTemplate, data) : undefined,
    };
  }
}
