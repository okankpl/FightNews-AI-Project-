import { ComponentFixture, TestBed } from '@angular/core/testing';
import { News } from '../../models/news.model';
import { NewsItemComponent } from './news-item.component';

const mockNews: News = {
  id: 'test',
  title: 'Test News',
  description: 'Short description',
  content: 'Longer detail copy',
  category: 'UFC',
  fighters: ['Test Fighter'],
  imageUrl: 'test.jpg',
  imageAlt: 'Test image',
  imageCredit: 'Test credit',
  imageFit: 'cover',
  imagePosition: 'center center',
  source: 'Test source',
  publishedAt: new Date('2026-05-20'),
  readingTime: '2 min',
  location: 'Test City',
  highlights: ['First highlight'],
  stats: [{ label: 'Status', value: 'Test' }],
  url: 'https://example.com'
};

describe('NewsItemComponent', () => {
  let component: NewsItemComponent;
  let fixture: ComponentFixture<NewsItemComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NewsItemComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NewsItemComponent);
    component = fixture.componentInstance;
    component.news = mockNews;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
