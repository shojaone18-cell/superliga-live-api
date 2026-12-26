import { BadRequestException, NotFoundException } from '@nestjs/common';
import { MatchesService } from '../matches/matches.service';
import { StandingsController } from './standings.controller';
import { StandingsService } from './standings.service';

describe('StandingsController', () => {
  let controller: StandingsController;

  beforeEach(() => {
    const matches = new MatchesService();
    const service = new StandingsService(matches);
    controller = new StandingsController(service);
  });

  it('competition parametri yo‘q bo‘lsa 400 qaytaradi', () => {
    expect(() => controller.get(undefined)).toThrow(BadRequestException);
    expect(() => controller.get('')).toThrow(BadRequestException);
  });

  it('faqat probeldan iborat competition uchun 400 qaytaradi', () => {
    expect(() => controller.get('     ')).toThrow(BadRequestException);
  });

  it('parameter pollution (massiv) yuborilganda 400 qaytaradi', () => {
    expect(() => controller.get(['Superliga', 'Pro Liga'])).toThrow(
      BadRequestException,
    );
  });

  it('80 belgidan uzun competition uchun aniq xato xabari bilan 400 qaytaradi', () => {
    const longName = 'A'.repeat(81);
    expect(() => controller.get(longName)).toThrow('80 belgidan oshmasligi');
  });

  it('probellar bilan yuborilgan to‘g‘ri turnir nomini trim qilib qaytaradi', () => {
    const rows = controller.get('  Superliga  ');
    expect(rows.length).toBe(2);
  });

  it('noto‘g‘ri season yoki includeLive parametri uchun 400 qaytaradi', () => {
    expect(() => controller.get('Superliga', 'invalid-season')).toThrow(
      BadRequestException,
    );
    expect(() => controller.get('Superliga', '2026', 'maybe')).toThrow(
      BadRequestException,
    );
  });

  it('mavjud bo‘lmagan turnir uchun NotFoundException uzatadi', () => {
    expect(() => controller.get('Mavjud emas')).toThrow(NotFoundException);
  });
});
