import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  it('should render the router outlet', () => {
    const fixture = TestBed.createComponent(App);
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('router-outlet')).not.toBeNull();
  });
});
