import { TestBed } from '@angular/core/testing';
import { NotificationService } from '../services/notification.service';
import { GlobalErrorHandler } from './global-error-handler';

describe('GlobalErrorHandler', () => {
  it('logs the error to the console and shows a notification', () => {
    TestBed.configureTestingModule({ providers: [GlobalErrorHandler] });
    const handler = TestBed.inject(GlobalErrorHandler);
    const errorSpy = jest.spyOn(TestBed.inject(NotificationService), 'error');
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    handler.handleError(new Error('boom'));

    expect(consoleSpy).toHaveBeenCalledWith(expect.any(Error));
    expect(errorSpy).toHaveBeenCalledWith(expect.stringContaining('inesperado'));

    consoleSpy.mockRestore();
  });
});
