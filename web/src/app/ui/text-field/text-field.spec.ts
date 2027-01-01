import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { email, form, FormField, required } from '@angular/forms/signals';
import { TextField } from './text-field';

@Component({
  imports: [FormField, TextField],
  template: `
    <shelfy-text-field label="Email" type="email" [formField]="form.email" />
    <shelfy-text-field label="Password" type="password" [formField]="form.password" />
  `,
})
class HostComponent {
  readonly form = form(signal({ email: '', password: '' }), (path) => {
    required(path.email);
    email(path.email);
  });
}

describe('TextField', () => {
  async function setup() {
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    const [emailInput, passwordInput] = [...element.querySelectorAll('input')];
    return { fixture, element, emailInput: emailInput!, passwordInput: passwordInput! };
  }

  it('is named by its label and updates the form', async () => {
    const { fixture, emailInput } = await setup();
    expect(emailInput.labels?.[0]?.textContent).toBe('Email');
    emailInput.value = 'a@b.c';
    emailInput.dispatchEvent(new Event('input'));
    expect(fixture.componentInstance.form.email().value()).toBe('a@b.c');
  });

  it('shows its error once the field has been left', async () => {
    const { fixture, element, emailInput } = await setup();
    expect(emailInput.hasAttribute('aria-invalid')).toBe(false);

    emailInput.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    const message = element.querySelector(`#${emailInput.getAttribute('aria-describedby')}`);
    expect(message?.textContent).toBe('This field is required.');

    emailInput.value = 'nope';
    emailInput.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(message?.textContent).toBe('Invalid email address.');
  });

  it('shows and hides the password', async () => {
    const { fixture, element, passwordInput } = await setup();
    const toggle = element.querySelector('button')!;
    toggle.click();
    await fixture.whenStable();
    expect(passwordInput.type).toBe('text');
    expect(toggle.getAttribute('aria-pressed')).toBe('true');
    toggle.click();
    await fixture.whenStable();
    expect(passwordInput.type).toBe('password');
  });
});
