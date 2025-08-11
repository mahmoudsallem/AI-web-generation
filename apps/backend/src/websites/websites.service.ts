import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { CreateWebsiteDto } from './dto/create-website.dto';
import { CreateChatMessageDto } from './dto/chat-message.dto';
import { UpdateSectionsDto } from './dto/update-sections.dto';

@Injectable()
export class WebsitesService {
  constructor(private prisma: PrismaService) {}

  async create(createWebsiteDto: CreateWebsiteDto) {
    // Create the website with initial status
    const website = await this.prisma.website.create({
      data: {
        idea: createWebsiteDto.idea,
        title: this.generateWebsiteTitle(createWebsiteDto.idea),
        status: 'GENERATING',
      },
    });

    // Generate sections based on the idea
    const sectionData = this.generateSmartSections(createWebsiteDto.idea);
    const sections = [];

    for (let i = 0; i < sectionData.length; i++) {
      const section = await this.prisma.section.create({
        data: {
          title: sectionData[i].title,
          content: sectionData[i].content,
          type: sectionData[i].type,
          order: i + 1,
          websiteId: website.id,
          metadata: JSON.stringify({ 
            generated: true, 
            idea: createWebsiteDto.idea,
            businessType: this.detectBusinessType(createWebsiteDto.idea) 
          }),
        },
      });
      sections.push(section);
    }

    // Update website status to complete
    const updatedWebsite = await this.prisma.website.update({
      where: { id: website.id },
      data: { status: 'COMPLETE' },
      include: {
        sections: { orderBy: { order: 'asc' } },
        chats: true,
      },
    });

    return updatedWebsite;
  }

  async findAll() {
    return this.prisma.website.findMany({
      include: {
        sections: { orderBy: { order: 'asc' } },
        chats: true,
      },
    });
  }

  async findOne(id: string) {
    const website = await this.prisma.website.findUnique({
      where: { id },
      include: {
        sections: { orderBy: { order: 'asc' } },
        chats: { orderBy: { createdAt: 'asc' } },
      },
    });

    if (!website) {
      throw new NotFoundException('Website not found');
    }

    return website;
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.website.delete({ where: { id } });
  }

  // Smart content generation methods
  private generateWebsiteTitle(idea: string): string {
    const businessName = this.extractBusinessName(idea);
    const businessType = this.detectBusinessType(idea);
    
    if (businessName !== idea) {
      return businessName;
    }
    
    // Generate title based on business type
    const titleTemplates = {
      restaurant: ['Gourmet Kitchen', 'The Food House', 'Culinary Delights', 'Fresh Bistro'],
      cafe: ['Coffee Corner', 'The Brew House', 'Urban Café', 'Bean & Co.'],
      shop: ['Premium Store', 'The Boutique', 'Modern Shop', 'Style Hub'],
      business: ['Professional Solutions', 'Business Hub', 'Corporate Services', 'Enterprise Group'],
      personal: ['Personal Portfolio', 'Creative Studio', 'Professional Profile', 'My Website'],
      portfolio: ['Creative Portfolio', 'Design Studio', 'Professional Showcase', 'My Work'],
      default: ['Welcome', 'Home', 'Main Site', 'Website']
    };

    const templates = titleTemplates[businessType] || titleTemplates.default;
    return templates[Math.floor(Math.random() * templates.length)];
  }

  private generateSmartSections(idea: string) {
    const businessType = this.detectBusinessType(idea);
    const businessName = this.extractBusinessName(idea);
    
    switch (businessType) {
      case 'restaurant':
      case 'cafe':
        return [
          {
            type: 'HERO',
            title: `Welcome to ${businessName}`,
            content: `Experience exceptional dining at ${businessName}. We serve fresh, locally-sourced ingredients crafted into delicious meals that bring people together. Our warm atmosphere and friendly staff create the perfect setting for any occasion.`
          },
          {
            type: 'ABOUT',
            title: 'Our Story',
            content: `${businessName} was founded with a passion for great food and excellent service. Our experienced chefs use traditional techniques combined with modern flair to create memorable dining experiences. We believe food brings people together and strive to make every meal special.`
          },
          {
            type: 'CONTACT',
            title: 'Visit Us Today',
            content: `Ready to enjoy an amazing meal? Visit us at our location or make a reservation online. We're open daily and offer both dine-in and takeout options. Follow us on social media for daily specials and updates.`
          }
        ];
        
      case 'shop':
      case 'store':
        return [
          {
            type: 'HERO',
            title: `Shop at ${businessName}`,
            content: `Discover quality products at ${businessName}. We curate the finest selection of items to meet your needs and exceed your expectations. From everyday essentials to special finds, we have something for everyone.`
          },
          {
            type: 'FEATURES',
            title: 'Why Choose Us',
            content: `At ${businessName}, we pride ourselves on quality products, competitive prices, and exceptional customer service. Our knowledgeable staff is here to help you find exactly what you're looking for. We offer fast shipping and easy returns.`
          },
          {
            type: 'CONTACT',
            title: 'Shop Now',
            content: `Browse our collection online or visit our store location. We offer secure online ordering, multiple payment options, and fast delivery. Have questions? Our customer service team is ready to help you.`
          }
        ];
        
      case 'business':
      case 'company':
        return [
          {
            type: 'HERO',
            title: `${businessName} Solutions`,
            content: `Partner with ${businessName} for professional services that drive results. Our experienced team delivers innovative solutions tailored to your business needs. We combine expertise with personalized service to help you achieve your goals.`
          },
          {
            type: 'ABOUT',
            title: 'Our Expertise',
            content: `With years of industry experience, ${businessName} has built a reputation for excellence and reliability. Our team of professionals stays current with industry trends and best practices to deliver cutting-edge solutions that give you a competitive advantage.`
          },
          {
            type: 'CONTACT',
            title: 'Get Started',
            content: `Ready to take your business to the next level? Contact us for a free consultation. We'll discuss your needs and create a customized solution that fits your budget and timeline. Let's work together to achieve your business objectives.`
          }
        ];
        
      case 'portfolio':
      case 'personal':
        return [
          {
            type: 'HERO',
            title: `Hello, I'm ${businessName}`,
            content: `Welcome to my portfolio. I'm a creative professional passionate about delivering exceptional work that makes an impact. Explore my projects and discover how I can help bring your vision to life with skill, creativity, and attention to detail.`
          },
          {
            type: 'ABOUT',
            title: 'About Me',
            content: `I'm a dedicated professional with a passion for creative excellence. My experience spans various projects and industries, always focusing on quality and client satisfaction. I believe in collaborative partnerships that produce outstanding results.`
          },
          {
            type: 'CONTACT',
            title: "Let's Work Together",
            content: `Interested in collaborating? I'd love to hear about your project and discuss how I can help. Get in touch to schedule a consultation and let's create something amazing together.`
          }
        ];
        
      default:
        return [
          {
            type: 'HERO',
            title: `Welcome to ${businessName}`,
            content: `Discover what makes ${businessName} special. We're dedicated to providing exceptional value and service to our community. Whether you're a first-time visitor or returning customer, we're here to serve you with excellence.`
          },
          {
            type: 'ABOUT',
            title: `About ${businessName}`,
            content: `${businessName} is committed to excellence in everything we do. Our team brings passion, expertise, and dedication to every interaction. We believe in building lasting relationships based on trust, quality, and outstanding service.`
          },
          {
            type: 'CONTACT',
            title: 'Get In Touch',
            content: `Ready to learn more? Contact us today to discover how we can help you. We're here to answer your questions and provide the information you need to make informed decisions.`
          }
        ];
    }
  }

  private detectBusinessType(idea: string): string {
    const lowerIdea = idea.toLowerCase();
    
    if (lowerIdea.includes('restaurant') || lowerIdea.includes('food') || lowerIdea.includes('dining') || lowerIdea.includes('kitchen') || lowerIdea.includes('bistro')) {
      return 'restaurant';
    }
    if (lowerIdea.includes('cafe') || lowerIdea.includes('coffee') || lowerIdea.includes('brew') || lowerIdea.includes('bean')) {
      return 'cafe';
    }
    if (lowerIdea.includes('shop') || lowerIdea.includes('store') || lowerIdea.includes('boutique') || lowerIdea.includes('retail')) {
      return 'shop';
    }
    if (lowerIdea.includes('business') || lowerIdea.includes('company') || lowerIdea.includes('corporate') || lowerIdea.includes('service')) {
      return 'business';
    }
    if (lowerIdea.includes('portfolio') || lowerIdea.includes('showcase') || lowerIdea.includes('work')) {
      return 'portfolio';
    }
    if (lowerIdea.includes('personal') || lowerIdea.includes('profile') || lowerIdea.includes('about me')) {
      return 'personal';
    }
    
    return 'default';
  }

  private extractBusinessName(idea: string): string {
    // Extract potential business name from the beginning of the idea
    const words = idea.trim().split(' ');
    
    // If idea starts with "A " or "An ", skip those words
    let startIndex = 0;
    if (words[0]?.toLowerCase() === 'a' || words[0]?.toLowerCase() === 'an') {
      startIndex = 1;
    }
    
    // Take first 2-3 meaningful words
    const nameWords = words.slice(startIndex, startIndex + 2);
    const extractedName = nameWords.join(' ');
    
    // If extracted name is too generic, generate a creative name
    const genericTerms = ['website', 'site', 'page', 'business', 'company', 'service'];
    if (genericTerms.some(term => extractedName.toLowerCase().includes(term))) {
      return this.generateWebsiteTitle(idea);
    }
    
    // Capitalize properly
    return extractedName.replace(/\b\w/g, l => l.toUpperCase());
  }

  // Chat methods
  async addChatMessage(websiteId: string, chatMessageDto: CreateChatMessageDto) {
    await this.findOne(websiteId);
    return this.prisma.chat.create({
      data: {
        websiteId,
        role: chatMessageDto.role,
        content: chatMessageDto.content,
        metadata: JSON.stringify(chatMessageDto.metadata || {}),
      },
    });
  }

  async getChatHistory(websiteId: string) {
    await this.findOne(websiteId);
    return this.prisma.chat.findMany({
      where: { websiteId },
      orderBy: { createdAt: 'asc' },
    });
  }

  async clearChatHistory(websiteId: string) {
    await this.findOne(websiteId);
    return this.prisma.chat.deleteMany({ where: { websiteId } });
  }

  // Section methods
  async updateSections(websiteId: string, updateSectionsDto: UpdateSectionsDto) {
    const { sections: sectionsData } = updateSectionsDto;
    await this.findOne(websiteId);

    const updatedSections = [];
    for (const sectionDto of sectionsData) {
      const section = await this.prisma.section.create({
        data: {
          title: sectionDto.title,
          content: sectionDto.content,
          type: sectionDto.type,
          order: sectionDto.order,
          websiteId,
          version: 1,
          metadata: JSON.stringify(sectionDto.metadata || {}),
        },
      });
      updatedSections.push(section);
    }

    return updatedSections;
  }

  async getSections(websiteId: string) {
    await this.findOne(websiteId);
    return this.prisma.section.findMany({
      where: { websiteId },
      orderBy: { order: 'asc' },
    });
  }

  // Export method
  async exportWebsite(websiteId: string, format: 'html' | 'json' = 'html') {
    const website = await this.findOne(websiteId);
    
    if (format === 'json') {
      return {
        content: JSON.stringify(website, null, 2),
        mimeType: 'application/json',
        filename: `${websiteId}.json`,
      };
    }

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${website.title}</title>
    <style>
        body { 
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            line-height: 1.6; 
            margin: 0; 
            padding: 0; 
            color: #333;
        }
        .container { 
            max-width: 1200px; 
            margin: 0 auto; 
            padding: 0 20px; 
        }
        .section { 
            padding: 60px 0; 
            border-bottom: 1px solid #eee;
        }
        .section:last-child { 
            border-bottom: none; 
        }
        .section h1, .section h2 { 
            margin-bottom: 20px; 
            color: #2c3e50;
        }
        .section p { 
            font-size: 16px;
            line-height: 1.7;
            color: #555;
            max-width: 800px;
        }
        .hero { 
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            text-align: center;
        }
        .hero h1 { 
            font-size: 3em; 
            margin-bottom: 20px;
            color: white;
        }
        .hero p { 
            font-size: 1.2em;
            margin: 0 auto;
            color: rgba(255, 255, 255, 0.9);
        }
        .about { 
            background: #f8f9fa; 
        }
        .contact { 
            background: #343a40;
            color: white;
            text-align: center;
        }
        .contact h2, .contact p {
            color: white;
        }
        .features {
            background: #e9ecef;
        }
    </style>
</head>
<body>
    ${website.sections.map(section => `
        <section class="section ${section.type.toLowerCase()}">
            <div class="container">
                <h${section.type === 'HERO' ? '1' : '2'}>${section.title}</h${section.type === 'HERO' ? '1' : '2'}>
                <p>${section.content}</p>
            </div>
        </section>
    `).join('')}
</body>
</html>`;

    return {
      content: html,
      mimeType: 'text/html',
      filename: `${website.title.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase()}.html`,
    };
  }
}