import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { App } from './app';

describe('App', () => {
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('renders the title', async () => {
    const fixture = TestBed.createComponent(App);
    http.expectOne('/api/v1/status').flush({ service: 'loopready-backend', status: 'UP', time: '' });
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('h1')?.textContent).toContain('LoopReady');
  });

  it('shows UP when the backend answers', async () => {
    const fixture = TestBed.createComponent(App);
    http.expectOne('/api/v1/status').flush({ service: 'loopready-backend', status: 'UP', time: '' });
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).querySelector('.status strong')?.textContent).toBe('UP');
  });

  it('shows DOWN when the backend fails', async () => {
    const fixture = TestBed.createComponent(App);
    http.expectOne('/api/v1/status').flush('boom', { status: 500, statusText: 'Server Error' });
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).querySelector('.status strong')?.textContent).toBe('DOWN');
  });
});
